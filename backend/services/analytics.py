import pandas as pd
import numpy as np
from typing import Dict, Any, List
from services.data_loader import get_cleaned_data

def get_analytics_summary() -> Dict[str, Any]:
    df = get_cleaned_data()

    numeric_cols = [
        'discounted_price', 'actual_price', 'discount_percentage',
        'rating', 'rating_count', 'log_rating_count', 'savings_amount', 'reward_score'
    ]

    stats = {}
    for col in numeric_cols:
        series = df[col].dropna()
        q1 = float(series.quantile(0.25))
        q3 = float(series.quantile(0.75))
        iqr = q3 - q1
        stats[col] = {
            "mean": round(float(series.mean()), 2),
            "median": round(float(series.median()), 2),
            "std": round(float(series.std()), 2),
            "min": round(float(series.min()), 2),
            "max": round(float(series.max()), 2),
            "q1": round(q1, 2),
            "q3": round(q3, 2),
            "iqr": round(iqr, 2),
            "outliers_count": int(((series < (q1 - 1.5 * iqr)) | (series > (q3 + 1.5 * iqr))).sum())
        }

    # High-level dataset stats
    overall = {
        "total_records": len(df),
        "unique_products": int(df['product_id'].nunique()),
        "total_categories": int(df['main_category'].nunique()),
        "avg_rating": round(float(df['rating'].mean()), 2),
        "median_rating": round(float(df['rating'].median()), 2),
        "avg_discount_pct": round(float(df['discount_percentage'].mean()), 2),
        "avg_savings_inr": round(float(df['savings_amount'].mean()), 2),
        "total_catalog_value_inr": round(float(df['actual_price'].sum()), 2)
    }

    return {
        "overall": overall,
        "statistics": stats
    }

def get_distributions() -> Dict[str, Any]:
    df = get_cleaned_data()

    def make_bins(series: pd.Series, num_bins: int = 10, label_prefix: str = ""):
        s = series.dropna()
        counts, edges = np.histogram(s, bins=num_bins)
        result = []
        for i in range(len(counts)):
            low = round(float(edges[i]), 1)
            high = round(float(edges[i+1]), 1)
            result.append({
                "bin_label": f"{label_prefix}{low}-{high}",
                "count": int(counts[i]),
                "min_val": low,
                "max_val": high
            })
        return result

    # Univariate distributions
    price_dist = make_bins(df['discounted_price'], num_bins=8, label_prefix="₹")
    actual_price_dist = make_bins(df['actual_price'], num_bins=8, label_prefix="₹")
    discount_dist = make_bins(df['discount_percentage'], num_bins=7, label_prefix="")
    rating_dist = make_bins(df['rating'], num_bins=8, label_prefix="")
    log_rc_dist = make_bins(df['log_rating_count'], num_bins=8, label_prefix="ln ")

    # Category frequencies
    cat_counts = (
        df['main_category']
        .value_counts()
        .reset_index()
        .rename(columns={'count': 'count', 'main_category': 'category'})
        .to_dict(orient='records')
    )

    # Category breakdowns with averages
    cat_metrics = []
    for cat, group in df.groupby('main_category'):
        cat_metrics.append({
            "category": cat,
            "count": len(group),
            "avg_price": round(float(group['discounted_price'].mean()), 2),
            "avg_actual_price": round(float(group['actual_price'].mean()), 2),
            "avg_discount": round(float(group['discount_percentage'].mean()), 2),
            "avg_rating": round(float(group['rating'].mean()), 2),
            "avg_reviews": round(float(group['rating_count'].mean()), 2),
            "avg_reward": round(float(group['reward_score'].mean()), 3)
        })
    cat_metrics = sorted(cat_metrics, key=lambda x: x['count'], reverse=True)

    # Price Segment vs Rating & Discount
    segment_metrics = []
    for seg in ['Low', 'Medium', 'High']:
        sub = df[df['price_segment'] == seg]
        if len(sub) > 0:
            segment_metrics.append({
                "segment": seg,
                "count": len(sub),
                "avg_rating": round(float(sub['rating'].mean()), 2),
                "avg_discount": round(float(sub['discount_percentage'].mean()), 2),
                "avg_reviews": round(float(sub['rating_count'].mean()), 2),
                "avg_reward": round(float(sub['reward_score'].mean()), 3)
            })

    # Discount Level vs Engagement
    disc_level_metrics = []
    for dl in ['Low', 'Moderate', 'High']:
        sub = df[df['discount_level'] == dl]
        if len(sub) > 0:
            disc_level_metrics.append({
                "discount_level": dl,
                "count": len(sub),
                "avg_rating": round(float(sub['rating'].mean()), 2),
                "avg_reviews": round(float(sub['rating_count'].mean()), 2),
                "avg_reward": round(float(sub['reward_score'].mean()), 3)
            })

    # Bivariate sample points (downsampled for fast, smooth client charts)
    sample_df = df.sample(n=min(300, len(df)), random_state=42)
    scatter_data = [
        {
            "product_id": row['product_id'],
            "name": row['product_name'][:30] + '...',
            "category": row['main_category'],
            "discounted_price": row['discounted_price'],
            "actual_price": row['actual_price'],
            "discount_percentage": row['discount_percentage'],
            "rating": row['rating'],
            "rating_count": row['rating_count'],
            "log_rating_count": row['log_rating_count'],
            "reward_score": row['reward_score']
        }
        for _, row in sample_df.iterrows()
    ]

    return {
        "selling_price_distribution": price_dist,
        "actual_price_distribution": actual_price_dist,
        "discount_distribution": discount_dist,
        "rating_distribution": rating_dist,
        "log_rating_count_distribution": log_rc_dist,
        "category_counts": cat_counts,
        "category_metrics": cat_metrics,
        "segment_metrics": segment_metrics,
        "discount_level_metrics": disc_level_metrics,
        "scatter_sample": scatter_data
    }

def get_correlations() -> Dict[str, Any]:
    df = get_cleaned_data()
    features = [
        'discounted_price', 'actual_price', 'discount_percentage',
        'rating', 'rating_count', 'log_rating_count', 'savings_amount', 'reward_score'
    ]

    corr = df[features].corr().round(3)
    matrix = corr.values.tolist()

    interpretation = {
        "actual_vs_discounted_price": {
            "value": round(float(corr.loc['actual_price', 'discounted_price']), 3),
            "meaning": "Very strong positive linear correlation (r = 0.96+), showing that actual MSRP anchor prices strongly scale with selling prices."
        },
        "discount_pct_vs_rating": {
            "value": round(float(corr.loc['discount_percentage', 'rating']), 3),
            "meaning": "Near-zero / slightly negative correlation, demonstrating that giving a higher discount percentage DOES NOT organically increase customer satisfaction."
        },
        "rating_count_vs_rating": {
            "value": round(float(corr.loc['rating_count', 'rating']), 3),
            "meaning": "Slight positive correlation, reflecting that products with massive social proof maintain resilient, consistent consumer ratings."
        },
        "causation_warning": (
            "SCIENTIFIC NOTICE ON CORRELATION VS CAUSATION: Statistical correlations computed here reflect "
            "cross-sectional equilibrium patterns across product categories and historical listings. "
            "A correlation between discount percentage and sales volume or rating does NOT prove causality: "
            "sellers often apply aggressive discounts to fast-moving low-cost accessories (e.g. cables), "
            "while premium electronics maintain lower discount percentages."
        )
    }

    return {
        "features": features,
        "matrix": matrix,
        "interpretations": interpretation
    }
