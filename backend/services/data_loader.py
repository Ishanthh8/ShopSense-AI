import pandas as pd
from typing import Optional
from config import RAW_CSV_PATH, CLEANED_CSV_PATH, DEDUPED_CSV_PATH

_raw_df: Optional[pd.DataFrame] = None
_cleaned_df: Optional[pd.DataFrame] = None
_deduped_df: Optional[pd.DataFrame] = None

def get_raw_data() -> pd.DataFrame:
    """Returns the original, unmodified raw Kaggle dataset."""
    global _raw_df
    if _raw_df is None:
        if not RAW_CSV_PATH.exists():
            raise FileNotFoundError(f"Raw CSV not found at {RAW_CSV_PATH}")
        _raw_df = pd.read_csv(RAW_CSV_PATH)
    return _raw_df.copy()

def set_cleaned_data(df: pd.DataFrame, deduped_df: pd.DataFrame):
    """Saves and caches the cleaned datasets."""
    global _cleaned_df, _deduped_df
    _cleaned_df = df.copy()
    _deduped_df = deduped_df.copy()
    _cleaned_df.to_csv(CLEANED_CSV_PATH, index=False)
    _deduped_df.to_csv(DEDUPED_CSV_PATH, index=False)

def get_cleaned_data() -> pd.DataFrame:
    """Returns the cleaned full dataset (preserving all multi-record scrapes)."""
    global _cleaned_df
    if _cleaned_df is None:
        if CLEANED_CSV_PATH.exists():
            _cleaned_df = pd.read_csv(CLEANED_CSV_PATH)
        else:
            from services.cleaning import run_data_cleaning_pipeline
            _cleaned_df, _deduped_df = run_data_cleaning_pipeline()
    return _cleaned_df.copy()

def get_deduped_data() -> pd.DataFrame:
    """Returns the deduplicated unique-product dataset."""
    global _deduped_df
    if _deduped_df is None:
        if DEDUPED_CSV_PATH.exists():
            _deduped_df = pd.read_csv(DEDUPED_CSV_PATH)
        else:
            from services.cleaning import run_data_cleaning_pipeline
            _cleaned_df, _deduped_df = run_data_cleaning_pipeline()
    return _deduped_df.copy()
