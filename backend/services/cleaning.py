import pandas as pd
import numpy as np
from typing import Tuple
from config import RAW_CSV_PATH, CLEANED_CSV_PATH, DEDUPED_CSV_PATH, PRICE_SEGMENT_LOW_MAX, PRICE_SEGMENT_MED_MAX, DISCOUNT_LEVEL_LOW_MAX, DISCOUNT_LEVEL_MOD_MAX
from services.feature_engineering import compute_engineered_features

def run_data_cleaning_pipeline() -> Tuple[pd.DataFrame, pd.DataFrame]:
    """
    Cleans raw Amazon dataset:
    - Cleans numeric formats (removes ₹, %, and commas)
    - Fixes corrupted rating '|'
    - Imputes missing rating_count via category median
    - Computes all engineered features
    - Produces both full multi-record cleaned CSV and deduped catalog CSV
    """
    if not RAW_CSV_PATH.exists():
        raise FileNotFoundError(f"Source file {RAW_CSV_PATH} not found.")

    raw_df = pd.read_csv(RAW_CSV_PATH)
    df = raw_df.copy()

    # Track imputation
    df['rating_imputed'] = False
    df['rating_count_imputed'] = False

    # Extract main category first for category-specific imputations
    df['main_category'] = df['category'].astype(str).apply(lambda x: x.split('|')[0] if '|' in x else x)
    df['sub_category'] = df['category'].astype(str).apply(lambda x: x.split('|')[1] if len(x.split('|')) > 1 else 'General')

    # 1. Clean discounted_price
    df['discounted_price'] = (
        df['discounted_price']
        .astype(str)
        .str.replace('₹', '', regex=False)
        .str.replace(',', '', regex=False)
        .str.strip()
    )
    df['discounted_price'] = pd.to_numeric(df['discounted_price'], errors='coerce')

    # 2. Clean actual_price
    df['actual_price'] = (
        df['actual_price']
        .astype(str)
        .str.replace('₹', '', regex=False)
        .str.replace(',', '', regex=False)
        .str.strip()
    )
    df['actual_price'] = pd.to_numeric(df['actual_price'], errors='coerce')

    # 3. Clean discount_percentage
    df['discount_percentage'] = (
        df['discount_percentage']
        .astype(str)
        .str.replace('%', '', regex=False)
        .str.strip()
    )
    df['discount_percentage'] = pd.to_numeric(df['discount_percentage'], errors='coerce')

    # 4. Clean rating (addressing corrupted non-numeric row with '|')
    pipe_mask = df['rating'].astype(str).str.contains(r'\|', regex=True)
    df.loc[pipe_mask, 'rating_imputed'] = True
    df.loc[pipe_mask, 'rating'] = np.nan
    df['rating'] = pd.to_numeric(df['rating'], errors='coerce')

    # Category median imputation for rating if NaN
    cat_median_rating = df.groupby('main_category')['rating'].transform('median')
    global_median_rating = df['rating'].median()
    df['rating'] = df['rating'].fillna(cat_median_rating).fillna(global_median_rating)

    # 5. Clean rating_count (addressing 2 missing values)
    clean_rc = (
        df['rating_count']
        .astype(str)
        .str.replace(',', '', regex=False)
        .str.strip()
    )
    numeric_rc = pd.to_numeric(clean_rc, errors='coerce')
    missing_rc_mask = numeric_rc.isna()
    df.loc[missing_rc_mask, 'rating_count_imputed'] = True

    # Impute missing rating_counts with category median
    df['rating_count'] = numeric_rc
    cat_median_rc = df.groupby('main_category')['rating_count'].transform('median')
    global_median_rc = df['rating_count'].median()
    df['rating_count'] = df['rating_count'].fillna(cat_median_rc).fillna(global_median_rc).astype(int)

    # Compute all 12 engineered features
    df = compute_engineered_features(df)

    # Build Deduplicated catalog dataframe for unique product browsing
    # Group by product_id and aggregate representative values
    deduped_df = df.sort_values(by=['product_id', 'rating_count'], ascending=[True, False]).drop_duplicates(subset=['product_id'], keep='first').copy()

    # Save to CSV files
    df.to_csv(CLEANED_CSV_PATH, index=False)
    deduped_df.to_csv(DEDUPED_CSV_PATH, index=False)

    return df, deduped_df
