import pandas as pd
import numpy as np
from typing import List, Dict, Any
from config import PRICE_SEGMENT_LOW_MAX, PRICE_SEGMENT_MED_MAX, DISCOUNT_LEVEL_LOW_MAX, DISCOUNT_LEVEL_MOD_MAX

def compute_engineered_features(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()

    # 1. savings_amount
    df['savings_amount'] = (df['actual_price'] - df['discounted_price']).round(2)

    # 2. calculated_discount_percentage
    df['calculated_discount_percentage'] = (
        ((df['actual_price'] - df['discounted_price']) / df['actual_price']) * 100
    ).round(2)

    # 3. price_segment
    def assign_price_segment(price):
        if price < PRICE_SEGMENT_LOW_MAX:
            return 'Low'
        elif price <= PRICE_SEGMENT_MED_MAX:
            return 'Medium'
        else:
            return 'High'
    df['price_segment'] = df['actual_price'].apply(assign_price_segment)

    # 4. discount_level
    def assign_discount_level(disc):
        if disc <= DISCOUNT_LEVEL_LOW_MAX:
            return 'Low'
        elif disc <= DISCOUNT_LEVEL_MOD_MAX:
            return 'Moderate'
        else:
            return 'High'
    df['discount_level'] = df['discount_percentage'].apply(assign_discount_level)

    # 5. log_rating_count
    df['log_rating_count'] = np.log1p(df['rating_count']).round(4)

    # 6. popularity_level based on tertiles of rating_count
    q33 = df['rating_count'].quantile(0.33)
    q66 = df['rating_count'].quantile(0.66)
    def assign_popularity(rc):
        if rc <= q33:
            return 'Low'
        elif rc <= q66:
            return 'Moderate'
        else:
            return 'High'
    df['popularity_level'] = df['rating_count'].apply(assign_popularity)

    # 7. rating_category
    def assign_rating_cat(r):
        if r < 3.8:
            return 'Below Average'
        elif r <= 4.2:
            return 'Good'
        else:
            return 'Excellent'
    df['rating_category'] = df['rating'].apply(assign_rating_cat)

    # 8. product_name_length
    df['product_name_length'] = df['product_name'].astype(str).str.len()

    # 9. Normalized reward_score:
    # Scale rating from [1.0, 5.0] to [0, 1]
    norm_rating = np.clip((df['rating'] - 1.0) / 4.0, 0.0, 1.0)

    # Scale log_rating_count from min to max in dataset
    min_log = df['log_rating_count'].min()
    max_log = df['log_rating_count'].max()
    norm_engagement = (df['log_rating_count'] - min_log) / (max_log - min_log) if max_log > min_log else 0.5
    norm_engagement = np.clip(norm_engagement, 0.0, 1.0)

    # Convex combination (50% rating quality, 50% social proof engagement)
    df['reward_score'] = (0.5 * norm_rating + 0.5 * norm_engagement).round(4)

    # 10. confidence_score (uncertainty indicator based on empirical evidence volume)
    # Using logarithmic evidence saturation at 10,000 reviews
    evidence_saturation = np.log1p(10000.0)
    df['confidence_score'] = np.clip(df['log_rating_count'] / evidence_saturation, 0.05, 1.0).round(4)

    # Round floats for clean output
    df['discounted_price'] = df['discounted_price'].round(2)
    df['actual_price'] = df['actual_price'].round(2)
    df['discount_percentage'] = df['discount_percentage'].round(2)
    df['rating'] = df['rating'].round(1)

    return df

def get_feature_dictionary() -> List[Dict[str, Any]]:
    return [
        {
            "feature_name": "savings_amount",
            "formula": "actual_price - discounted_price",
            "purpose": "Measures absolute monetary savings in INR.",
            "data_type": "Float (INR)",
            "usage": "Used in value-based sorting, shopping cart total savings calculations, and customer incentive analysis.",
            "limitations": "Heavily skewed by expensive products; does not indicate relative value without reference to actual price."
        },
        {
            "feature_name": "calculated_discount_percentage",
            "formula": "((actual_price - discounted_price) / actual_price) * 100",
            "purpose": "Validates the catalog discount percentage against true mathematical formula.",
            "data_type": "Float (%)",
            "usage": "Auditing data quality against the provided 'discount_percentage' and assessing rounding tolerances.",
            "limitations": "Susceptible to division by zero if actual_price is 0 (handled by price validation check)."
        },
        {
            "feature_name": "price_segment",
            "formula": "Low (< ₹500) | Medium (₹500 - ₹2000) | High (> ₹2000)",
            "purpose": "Discretizes continuous actual prices into defensible consumer pricing tiers.",
            "data_type": "Categorical (String)",
            "usage": "Contextual feature in Multi-Armed Bandit recommendation engine and subgroup EDA visualizations.",
            "limitations": "Arbitrary boundary effects at bin thresholds (e.g., ₹499 vs ₹501)."
        },
        {
            "feature_name": "discount_level",
            "formula": "Low (<= 30%) | Moderate (31% - 60%) | High (> 60%)",
            "purpose": "Categorizes promotional aggressiveness.",
            "data_type": "Categorical (String)",
            "usage": "Action-space discretization and bivariate discount-to-rating elasticity comparisons.",
            "limitations": "High discounts in certain categories (e.g. cables) reflect industry standard markup rather than true flash-sale discounts."
        },
        {
            "feature_name": "popularity_level",
            "formula": "Tertiles of empirical rating_count distribution: Low (<=33%) | Moderate (33%-66%) | High (>66%)",
            "purpose": "Partitions products into historical engagement cohorts based on peer review volume.",
            "data_type": "Categorical (String)",
            "usage": "Bandit contextual conditioning and user filtering.",
            "limitations": "Historical engagement may reflect listing age rather than present-day demand."
        },
        {
            "feature_name": "log_rating_count",
            "formula": "log1p(rating_count) = ln(1 + rating_count)",
            "purpose": "Compresses heavy-tailed, highly skewed review distributions into a symmetric scale.",
            "data_type": "Float",
            "usage": "Predictive regression baseline, federated model training, and normalized engagement reward calculation.",
            "limitations": "Treats review count growth logarithmically; incremental reviews beyond 20,000 have diminishing representation."
        },
        {
            "feature_name": "rating_category",
            "formula": "Below Average (< 3.8) | Good (3.8 - 4.2) | Excellent (> 4.2)",
            "purpose": "Groups customer ratings into customer sentiment tiers reflecting Amazon rating distribution skew.",
            "data_type": "Categorical (String)",
            "usage": "Filtering and product quality auditing.",
            "limitations": "Amazon ratings are heavily clustered around 4.0 - 4.3, making thresholds narrow."
        },
        {
            "feature_name": "main_category",
            "formula": "category.split('|')[0]",
            "purpose": "Extracts the top-level parent product classification.",
            "data_type": "Categorical (String)",
            "usage": "Simulated federated learning client partitioning and top-level faceted filtering.",
            "limitations": "Aggregates diverse sub-products (e.g. Cables and Smart TVs both under Electronics)."
        },
        {
            "feature_name": "sub_category",
            "formula": "category.split('|')[1] if depth > 1 else 'General'",
            "purpose": "Extracts specialized sub-domain taxonomy.",
            "data_type": "Categorical (String)",
            "usage": "Granular faceted browsing and category-specific median imputations.",
            "limitations": "Some sub-categories contain very few products (< 3 items)."
        },
        {
            "feature_name": "product_name_length",
            "formula": "len(product_name)",
            "purpose": "Measures title verbosity and keyword stuffing in listings.",
            "data_type": "Integer (character count)",
            "usage": "Exploratory regression and title optimization research.",
            "limitations": "Does not measure semantic relevance or grammatical quality of the title."
        },
        {
            "feature_name": "reward_score",
            "formula": "0.5 * ((rating - 1)/4) + 0.5 * ((log_rc - min_log)/(max_log - min_log))",
            "purpose": "Provides a normalized bounded [0, 1] proxy objective for Thompson Sampling optimization.",
            "data_type": "Float [0.0, 1.0]",
            "usage": "Target reward for Contextual Multi-Armed Bandit and baseline model evaluations.",
            "limitations": "Historical proxy reward; does not capture real-time profit margins, returns, or counterfactual conversion."
        },
        {
            "feature_name": "confidence_score",
            "formula": "clip(log1p(rating_count) / log1p(10000), 0.05, 1.0)",
            "purpose": "Statistical evidence reliability indicator representing sample size sufficiency.",
            "data_type": "Float [0.05, 1.0]",
            "usage": "Uncertainty quantification in discount recommendations and faculty demo credibility displays.",
            "limitations": "Heuristic calibration anchored at 10,000 reviews; not a parametric Bayesian posterior probability."
        }
    ]
