import os
from pathlib import Path

# Paths
BACKEND_DIR = Path(__file__).resolve().parent
PROJECT_DIR = BACKEND_DIR.parent
DATA_DIR = BACKEND_DIR / "data"
RAW_CSV_PATH = DATA_DIR / "amazon.csv"
CLEANED_CSV_PATH = DATA_DIR / "amazon_cleaned.csv"
DEDUPED_CSV_PATH = DATA_DIR / "amazon_cleaned_deduped.csv"
DB_PATH = BACKEND_DIR / "shopsense.db"
OUTPUTS_DIR = PROJECT_DIR / "outputs"
PLOTS_DIR = OUTPUTS_DIR / "plots"
EXPERIMENT_RESULTS_DIR = OUTPUTS_DIR / "experiment_results"
REPORTS_DIR = OUTPUTS_DIR / "reports"

# Ensure output directories exist
for p in [DATA_DIR, OUTPUTS_DIR, PLOTS_DIR, EXPERIMENT_RESULTS_DIR, REPORTS_DIR]:
    p.mkdir(parents=True, exist_ok=True)

# Candidate discount actions for Contextual Bandit
CANDIDATE_DISCOUNT_TIERS = [10, 20, 30, 40, 50, 60, 70]

# Price Segment Bins (in INR)
PRICE_SEGMENT_LOW_MAX = 500
PRICE_SEGMENT_MED_MAX = 2000

# Discount Level Bins (in %)
DISCOUNT_LEVEL_LOW_MAX = 30
DISCOUNT_LEVEL_MOD_MAX = 60

# Reward weights default
DEFAULT_RATING_WEIGHT = 0.5  # Convex weight for rating vs log_engagement

# Reproducibility seed
RANDOM_SEED = 42

# API Server settings
API_HOST = "127.0.0.1"
API_PORT = 8000
