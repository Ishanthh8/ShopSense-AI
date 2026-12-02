from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any

# Product schemas
class ProductSchema(BaseModel):
    product_id: str
    product_name: str
    category: str
    main_category: str
    sub_category: Optional[str] = None
    discounted_price: float
    actual_price: float
    discount_percentage: float
    calculated_discount_percentage: float
    savings_amount: float
    rating: float
    rating_count: int
    log_rating_count: float
    price_segment: str
    discount_level: str
    popularity_level: str
    rating_category: str
    reward_score: float
    confidence_score: float
    product_name_length: int
    about_product: str
    img_link: str
    product_link: str
    rating_imputed: bool = False
    rating_count_imputed: bool = False

class ProductListResponse(BaseModel):
    total: int
    page: int
    page_size: int
    total_pages: int
    products: List[ProductSchema]

class CategoryCount(BaseModel):
    category: str
    count: int

# Data Quality schemas
class DataQualityIssue(BaseModel):
    id: int
    issue: str
    affected_records: int
    detection_rule: str
    severity: str  # "Critical", "Moderate", "Informational"
    treatment: str
    records_remaining: int

class BeforeAfterComparison(BaseModel):
    metric: str
    before: Any
    after: Any
    delta: Any
    explanation: str

class DataQualityReport(BaseModel):
    raw_record_count: int
    cleaned_record_count: int
    unique_product_ids_raw: int
    unique_product_ids_cleaned: int
    issues: List[DataQualityIssue]
    before_after: List[BeforeAfterComparison]
    duplicate_investigation: Dict[str, Any]

# Feature Dictionary schema
class FeatureMeta(BaseModel):
    feature_name: str
    formula: str
    purpose: str
    data_type: str
    usage: str
    limitations: str

# Analytics schemas
class DistributionBin(BaseModel):
    bin_label: str
    count: int
    min_val: float
    max_val: float

class CategoryMetric(BaseModel):
    category: str
    count: int
    avg_price: float
    avg_discount: float
    avg_rating: float
    avg_reviews: float

class CorrelationMatrix(BaseModel):
    features: List[str]
    matrix: List[List[float]]

# Bandit schemas
class BanditArmDetail(BaseModel):
    arm_tier: int  # e.g. 10, 20, 30, 40, 50, 60, 70
    alpha: float
    beta_param: float
    historical_count: int
    has_historical_support: bool
    empirical_mean: float
    thompson_sample: float
    credible_interval_lower: float
    credible_interval_upper: float

class BanditRecommendationResponse(BaseModel):
    context: Dict[str, Any]
    selected_tier: int
    estimated_reward: float
    uncertainty_score: float
    evidence_count: int
    has_historical_support: bool
    observed_historical_tier: Optional[int] = None
    observed_historical_reward: Optional[float] = None
    arm_evaluations: List[BanditArmDetail]
    recommendation_rationale: str
    limitations_note: str

# Federated Learning schemas
class ClientRoundMetric(BaseModel):
    client_id: str
    client_name: str
    sample_count: int
    local_loss_pre_agg: float
    local_loss_post_agg: float

class FederatedRoundHistory(BaseModel):
    round_idx: int
    global_loss: float
    global_mae: float
    weight_norm: float
    client_metrics: List[ClientRoundMetric]

class FederatedComparisonModel(BaseModel):
    model_type: str
    description: str
    test_mse: float
    test_mae: float
    training_sample_count: int
    privacy_property: str

class FederatedTrainResponse(BaseModel):
    total_rounds: int
    clients: List[Dict[str, Any]]
    round_history: List[FederatedRoundHistory]
    model_comparisons: List[FederatedComparisonModel]
    scientific_disclaimer: str

# Experiment schemas
class ExperimentComparisonRow(BaseModel):
    method: str
    objective: str
    inputs: str
    evaluation_metric: str
    measured_result: str
    limitations: str
    supports_hypothesis: bool

class ExperimentResultsResponse(BaseModel):
    summary: str
    results_table: List[ExperimentComparisonRow]
    detailed_metrics: Dict[str, Any]
    discussion: str

# Cart schemas
class CartItemSchema(BaseModel):
    product_id: str
    product_name: str
    discounted_price: float
    actual_price: float
    discount_percentage: float
    quantity: int
    savings: float
    total_price: float
    img_link: str

class CartResponse(BaseModel):
    items: List[CartItemSchema]
    total_items: int
    subtotal: float
    original_total: float
    total_savings: float

class CartAddRequest(BaseModel):
    product_id: str
    quantity: int = 1

class CartUpdateRequest(BaseModel):
    quantity: int
