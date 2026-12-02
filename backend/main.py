from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from typing import Optional, List, Dict, Any
import pandas as pd
import numpy as np

from config import CLEANED_CSV_PATH
from services.data_loader import get_cleaned_data, get_deduped_data
from services.data_quality import run_data_quality_audit
from services.feature_engineering import get_feature_dictionary
from services.analytics import get_analytics_summary, get_distributions, get_correlations
from services.bandit import get_bandit
from services.federated_learning import run_federated_simulation
from services.experiments import run_experimental_benchmarks
from services.insights import get_business_insights
from services.cart_service import (
    get_cart_contents, add_to_cart, update_cart_item,
    remove_from_cart, clear_cart, simulate_checkout
)
from models.schemas import (
    ProductListResponse, ProductSchema, DataQualityReport,
    CartResponse, CartAddRequest, CartUpdateRequest
)

app = FastAPI(
    title="ShopSense AI API",
    description="Amazon Product Intelligence & Adaptive Discount Recommendation System Backend",
    version="1.0.0"
)

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "ShopSense AI Backend",
        "dataset_ready": CLEANED_CSV_PATH.exists()
    }

@app.get("/api/categories")
def get_categories():
    df = get_cleaned_data()
    cats = df['main_category'].value_counts().reset_index()
    cats.columns = ['category', 'count']
    return cats.to_dict(orient='records')

@app.get("/api/products")
def list_products(
    page: int = Query(1, ge=1),
    page_size: int = Query(12, ge=1, le=100),
    search: Optional[str] = None,
    category: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    min_rating: Optional[float] = None,
    min_discount: Optional[float] = None,
    price_segment: Optional[str] = None,
    sort_by: Optional[str] = Query("best_value"),  # price_asc, price_desc, rating, reviews, discount, best_value
    deduped: bool = Query(True)
):
    df = get_deduped_data() if deduped else get_cleaned_data()

    # Search filter
    if search:
        s = search.lower().strip()
        df = df[
            df['product_name'].str.lower().str.contains(s, na=False) |
            df['category'].str.lower().str.contains(s, na=False) |
            df['about_product'].str.lower().str.contains(s, na=False)
        ]

    # Category filter
    if category and category != "All":
        df = df[df['main_category'] == category]

    # Price range
    if min_price is not None:
        df = df[df['discounted_price'] >= min_price]
    if max_price is not None:
        df = df[df['discounted_price'] <= max_price]

    # Rating filter
    if min_rating is not None:
        df = df[df['rating'] >= min_rating]

    # Discount filter
    if min_discount is not None:
        df = df[df['discount_percentage'] >= min_discount]

    # Price segment
    if price_segment and price_segment != "All":
        df = df[df['price_segment'] == price_segment]

    # Sorting
    if sort_by == "price_asc":
        df = df.sort_values(by="discounted_price", ascending=True)
    elif sort_by == "price_desc":
        df = df.sort_values(by="discounted_price", ascending=False)
    elif sort_by == "rating":
        df = df.sort_values(by="rating", ascending=False)
    elif sort_by == "reviews":
        df = df.sort_values(by="rating_count", ascending=False)
    elif sort_by == "discount":
        df = df.sort_values(by="discount_percentage", ascending=False)
    elif sort_by == "best_value":
        # Documented formula: reward_score / sqrt(discounted_price + 10)
        # Combines high rating & review volume with affordable pricing
        df['temp_value_metric'] = df['reward_score'] * (df['discount_percentage'] / (np.sqrt(df['discounted_price']) + 1.0))
        df = df.sort_values(by="temp_value_metric", ascending=False)
    else:
        df = df.sort_values(by="rating_count", ascending=False)

    total_records = len(df)
    total_pages = max(1, int(np.ceil(total_records / page_size)))
    start_idx = (page - 1) * page_size
    end_idx = start_idx + page_size

    sliced_df = df.iloc[start_idx:end_idx].copy()
    # Replace NaN with default values
    sliced_df = sliced_df.fillna({
        'sub_category': 'General',
        'about_product': '',
        'img_link': '',
        'product_link': ''
    })

    return {
        "total": total_records,
        "page": page,
        "page_size": page_size,
        "total_pages": total_pages,
        "products": sliced_df.to_dict(orient="records")
    }

@app.get("/api/products/{product_id}")
def get_product_details(product_id: str):
    df = get_cleaned_data()
    matching = df[df['product_id'] == product_id]
    if matching.empty:
        raise HTTPException(status_code=404, detail="Product not found")
    
    prod = matching.iloc[0].to_dict()
    # Also find related products in the same subcategory
    related = df[
        (df['main_category'] == prod['main_category']) & 
        (df['product_id'] != product_id)
    ].head(4).to_dict(orient="records")

    return {
        "product": prod,
        "related_products": related
    }

@app.get("/api/data-quality")
def get_data_quality():
    return run_data_quality_audit()

@app.get("/api/features")
def get_features():
    return {
        "features": get_feature_dictionary()
    }

@app.get("/api/analytics/summary")
def get_summary():
    return get_analytics_summary()

@app.get("/api/analytics/distributions")
def get_distributions_api():
    return get_distributions()

@app.get("/api/analytics/correlations")
def get_correlations_api():
    return get_correlations()

@app.get("/api/recommendations")
def get_recommendation(
    category: str = Query("Electronics"),
    price_segment: str = Query("Medium"),
    product_id: Optional[str] = None
):
    bandit = get_bandit()
    observed_product = None
    if product_id:
        df = get_cleaned_data()
        match = df[df['product_id'] == product_id]
        if not match.empty:
            observed_product = match.iloc[0].to_dict()
            category = observed_product.get('main_category', category)
            price_segment = observed_product.get('price_segment', price_segment)

    return bandit.recommend(category, price_segment, observed_product)

@app.post("/api/bandit/run")
def step_bandit_simulation(payload: Dict[str, Any]):
    category = payload.get("category", "Electronics")
    price_segment = payload.get("price_segment", "Medium")
    bandit = get_bandit()
    return bandit.step_simulation(category, price_segment)

@app.post("/api/bandit/reset")
def reset_bandit_simulation():
    bandit = get_bandit()
    return bandit.reset_simulation()

@app.post("/api/federated/train")
def train_federated(payload: Dict[str, Any]):
    rounds = payload.get("rounds", 6)
    local_epochs = payload.get("local_epochs", 5)
    learning_rate = payload.get("learning_rate", 0.05)
    return run_federated_simulation(
        rounds=int(rounds),
        local_epochs=int(local_epochs),
        learning_rate=float(learning_rate)
    )

@app.get("/api/experiments/results")
def get_experiment_results():
    return run_experimental_benchmarks()

@app.get("/api/insights")
def get_insights():
    return {
        "insights": get_business_insights()
    }

# Cart Endpoints
@app.get("/api/cart")
def view_cart():
    return get_cart_contents()

@app.post("/api/cart/items")
def add_item_to_cart(payload: CartAddRequest):
    return add_to_cart(payload.product_id, payload.quantity)

@app.put("/api/cart/items/{product_id}")
def update_item_quantity(product_id: str, payload: CartUpdateRequest):
    return update_cart_item(product_id, payload.quantity)

@app.delete("/api/cart/items/{product_id}")
def delete_cart_item(product_id: str):
    return remove_from_cart(product_id)

@app.delete("/api/cart")
def empty_cart():
    return clear_cart()

@app.post("/api/cart/checkout")
def checkout_cart(payload: Dict[str, Any]):
    name = payload.get("customer_name", "Faculty Reviewer")
    return simulate_checkout(name)

@app.get("/api/download/cleaned-csv")
def download_cleaned_csv():
    if not CLEANED_CSV_PATH.exists():
        raise HTTPException(status_code=404, detail="Cleaned CSV not found")
    return FileResponse(
        path=str(CLEANED_CSV_PATH),
        filename="amazon_cleaned.csv",
        media_type="text/csv"
    )
