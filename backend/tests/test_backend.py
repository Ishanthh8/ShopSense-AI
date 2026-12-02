import os
import sys
from pathlib import Path

# Add backend to sys.path
backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

from services.data_loader import get_raw_data, get_cleaned_data, get_deduped_data
from services.cleaning import run_data_cleaning_pipeline
from services.data_quality import run_data_quality_audit
from services.feature_engineering import get_feature_dictionary
from services.analytics import get_analytics_summary, get_distributions, get_correlations
from services.bandit import get_bandit
from services.federated_learning import run_federated_simulation
from services.experiments import run_experimental_benchmarks
from services.insights import get_business_insights
from services.cart_service import add_to_cart, get_cart_contents, remove_from_cart, clear_cart, simulate_checkout

def test_raw_dataset():
    raw_df = get_raw_data()
    assert len(raw_df) == 1465, f"Expected 1465 rows, got {len(raw_df)}"
    assert raw_df['product_id'].nunique() == 1351, f"Expected 1351 unique IDs, got {raw_df['product_id'].nunique()}"
    assert raw_df['rating_count'].isnull().sum() == 2, "Expected exactly 2 missing rating_count values"

def test_cleaning_and_features():
    df, deduped_df = run_data_cleaning_pipeline()
    assert len(df) == 1465
    assert len(deduped_df) == 1351
    assert df['rating_count'].isnull().sum() == 0, "Missing rating_count must be imputed"
    assert df['rating'].isnull().sum() == 0, "Corrupted ratings must be imputed"
    assert 'reward_score' in df.columns
    assert 'savings_amount' in df.columns
    assert 'confidence_score' in df.columns
    assert df['reward_score'].between(0.0, 1.0).all(), "Reward score must be in [0, 1]"

def test_data_quality_audit():
    audit = run_data_quality_audit()
    assert audit['raw_record_count'] == 1465
    assert len(audit['issues']) == 14
    assert audit['unique_product_ids_raw'] == 1351

def test_bandit_recommender():
    bandit = get_bandit()
    rec = bandit.recommend("Electronics", "Medium")
    assert rec['selected_tier'] in [10, 20, 30, 40, 50, 60, 70]
    assert 0.0 <= rec['estimated_reward'] <= 1.0
    assert len(rec['arm_evaluations']) == 7

    # Test step simulation
    step_res = bandit.step_simulation("Electronics", "Medium")
    assert step_res['total_simulation_steps'] >= 1

def test_federated_learning():
    fed_res = run_federated_simulation(rounds=3, local_epochs=3, learning_rate=0.05)
    assert fed_res['total_rounds'] == 3
    assert len(fed_res['clients']) == 4
    assert len(fed_res['round_history']) == 3
    # Check that global loss is positive and finite
    assert fed_res['round_history'][-1]['global_loss'] > 0

def test_experiments():
    exp = run_experimental_benchmarks()
    assert len(exp['results_table']) == 5
    assert "detailed_metrics" in exp

def test_cart_operations():
    clear_cart()
    cart_empty = get_cart_contents()
    assert cart_empty['total_items'] == 0

    # Add item
    add_to_cart("B07JW9H4J1", 2)
    cart = get_cart_contents()
    assert cart['total_items'] == 2
    assert cart['subtotal'] > 0
    assert cart['total_savings'] >= 0

    # Checkout
    order = simulate_checkout("Prof. Examiner")
    assert order['success'] is True
    assert order['total_items'] == 2

    # Cart should be empty after checkout
    assert get_cart_contents()['total_items'] == 0


if __name__ == "__main__":
    print("Running test_raw_dataset()...")
    test_raw_dataset()
    print("PASS: Raw dataset verified.")

    print("Running test_cleaning_and_features()...")
    test_cleaning_and_features()
    print("PASS: Cleaning & Feature Engineering verified.")

    print("Running test_data_quality_audit()...")
    test_data_quality_audit()
    print("PASS: Data Quality Audit verified.")

    print("Running test_bandit_recommender()...")
    test_bandit_recommender()
    print("PASS: Contextual Bandit Recommender verified.")

    print("Running test_federated_learning()...")
    test_federated_learning()
    print("PASS: Federated Learning simulation verified.")

    print("Running test_experiments()...")
    test_experiments()
    print("PASS: Experimental Benchmarks verified.")

    print("Running test_cart_operations()...")
    test_cart_operations()
    print("PASS: Shopping Cart operations verified.")

    print("\nALL BACKEND UNIT TESTS PASSED SUCCESSFULLY!")
