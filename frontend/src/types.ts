export interface Product {
  product_id: string;
  product_name: string;
  category: string;
  main_category: string;
  sub_category?: string;
  discounted_price: number;
  actual_price: number;
  discount_percentage: number;
  calculated_discount_percentage: number;
  savings_amount: number;
  rating: number;
  rating_count: number;
  log_rating_count: number;
  price_segment: string;
  discount_level: string;
  popularity_level: string;
  rating_category: string;
  reward_score: number;
  confidence_score: number;
  product_name_length: number;
  about_product: string;
  img_link: string;
  product_link: string;
  rating_imputed?: boolean;
  rating_count_imputed?: boolean;
}

export interface ProductListResponse {
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
  products: Product[];
}

export interface CategoryCount {
  category: string;
  count: number;
}

export interface DataQualityIssue {
  id: number;
  issue: string;
  affected_records: number;
  detection_rule: string;
  severity: 'Critical' | 'Moderate' | 'Informational';
  treatment: string;
  records_remaining: number;
}

export interface BeforeAfterComparison {
  metric: string;
  before: any;
  after: any;
  delta: any;
  explanation: string;
}

export interface DataQualityReport {
  raw_record_count: number;
  cleaned_record_count: number;
  unique_product_ids_raw: number;
  unique_product_ids_cleaned: number;
  issues: DataQualityIssue[];
  before_after: BeforeAfterComparison[];
  duplicate_investigation: {
    total_records: number;
    unique_product_ids: number;
    repeated_product_id_rows: number;
    unique_repeated_ids: number;
    reasons: { cause: string; affected_ids: number }[];
    treatment_decision: string;
  };
}

export interface FeatureMeta {
  feature_name: string;
  formula: string;
  purpose: string;
  data_type: string;
  usage: string;
  limitations: string;
}

export interface BanditArmDetail {
  arm_tier: number;
  alpha: number;
  beta_param: number;
  historical_count: number;
  has_historical_support: boolean;
  empirical_mean: number;
  thompson_sample: number;
  credible_interval_lower: number;
  credible_interval_upper: number;
  uncertainty: number;
}

export interface BanditRecommendationResponse {
  context: {
    category: string;
    price_segment: string;
    rating_weight: number;
  };
  selected_tier: number;
  estimated_reward: number;
  uncertainty_score: number;
  evidence_count: number;
  has_historical_support: boolean;
  observed_historical_tier?: number;
  observed_historical_reward?: number;
  arm_evaluations: BanditArmDetail[];
  recommendation_rationale: string;
  limitations_note: string;
}

export interface ClientRoundMetric {
  client_id: string;
  client_name: string;
  sample_count: number;
  local_loss_pre_agg: number;
  local_loss_post_agg: number;
}

export interface FederatedRoundHistory {
  round_idx: number;
  global_loss: number;
  global_mae: number;
  weight_norm: number;
  client_metrics: ClientRoundMetric[];
}

export interface FederatedComparisonModel {
  model_type: string;
  description: string;
  test_mse: number;
  test_mae: number;
  training_sample_count: number;
  privacy_property: string;
}

export interface FederatedTrainResponse {
  total_rounds: number;
  clients: { client_id: string; client_name: string; category: string; training_samples: number }[];
  round_history: FederatedRoundHistory[];
  model_comparisons: FederatedComparisonModel[];
  scientific_disclaimer: string;
}

export interface ExperimentComparisonRow {
  method: string;
  objective: string;
  inputs: string;
  evaluation_metric: string;
  measured_result: string;
  limitations: string;
  supports_hypothesis: boolean;
}

export interface ExperimentResultsResponse {
  summary: string;
  results_table: ExperimentComparisonRow[];
  detailed_metrics: Record<string, any>;
  discussion: string;
}

export interface InsightItem {
  id: number;
  category: string;
  finding: string;
  supporting_metric: string;
  relevant_view: string;
  evidence_limitation: string;
  business_action: string;
}

export interface CartItem {
  product_id: string;
  product_name: string;
  discounted_price: number;
  actual_price: number;
  discount_percentage: number;
  quantity: number;
  savings: number;
  total_price: number;
  img_link: string;
}

export interface CartData {
  items: CartItem[];
  total_items: number;
  subtotal: number;
  original_total: number;
  total_savings: number;
}
