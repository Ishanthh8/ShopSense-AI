import os
import sys
from pathlib import Path
import json

# Ensure backend root is in sys.path
backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

# Set writable MPLCONFIGDIR to avoid permission warnings
os.environ['MPLCONFIGDIR'] = '/tmp/matplotlib'

import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import seaborn as sns
import pandas as pd
import numpy as np

from config import (
    PLOTS_DIR, EXPERIMENT_RESULTS_DIR, REPORTS_DIR,
    RAW_CSV_PATH, CLEANED_CSV_PATH, DEDUPED_CSV_PATH
)
from services.data_loader import get_raw_data, get_cleaned_data
from services.data_quality import run_data_quality_audit
from services.analytics import get_analytics_summary, get_correlations
from services.bandit import get_bandit
from services.federated_learning import run_federated_simulation
from services.experiments import run_experimental_benchmarks
from services.insights import get_business_insights

def generate_all_artifacts():
    print("Generating comprehensive Review-3 evaluation artifacts...")
    df = get_cleaned_data()
    raw_df = get_raw_data()

    # 1. Plots: Univariate & Bivariate distributions
    fig, axes = plt.subplots(2, 2, figsize=(14, 10))
    sns.histplot(df['discounted_price'], bins=25, kde=True, ax=axes[0, 0], color='#ff9900')
    axes[0, 0].set_title("Discounted Selling Price Distribution (INR)", fontsize=11, fontweight='bold')
    axes[0, 0].set_xlabel("Discounted Price (₹)")

    sns.histplot(df['discount_percentage'], bins=20, kde=True, ax=axes[0, 1], color='#146eb4')
    axes[0, 1].set_title("Catalog Discount Percentage Distribution (%)", fontsize=11, fontweight='bold')
    axes[0, 1].set_xlabel("Discount (%)")

    sns.histplot(df['rating'], bins=15, kde=True, ax=axes[1, 0], color='#febd69')
    axes[1, 0].set_title("Customer Star Rating Distribution (1-5)", fontsize=11, fontweight='bold')
    axes[1, 0].set_xlabel("Rating (Stars)")

    sns.histplot(df['log_rating_count'], bins=20, kde=True, ax=axes[1, 1], color='#6366f1')
    axes[1, 1].set_title("Log1p Rating Count Engagement Distribution", fontsize=11, fontweight='bold')
    axes[1, 1].set_xlabel("ln(1 + rating_count)")

    plt.tight_layout()
    plots_path = PLOTS_DIR / "distributions.png"
    plt.savefig(plots_path, dpi=200)
    plt.close()
    print(f"Saved: {plots_path}")

    # 2. Plot: Correlation Heatmap
    corr_features = [
        'discounted_price', 'actual_price', 'discount_percentage',
        'rating', 'rating_count', 'log_rating_count', 'savings_amount', 'reward_score'
    ]
    plt.figure(figsize=(10, 8))
    corr_mat = df[corr_features].corr()
    sns.heatmap(corr_mat, annot=True, fmt=".2f", cmap="coolwarm", cbar=True, square=True)
    plt.title("Pearson Correlation Heatmap (Kaggle Amazon Dataset)", fontsize=12, fontweight='bold')
    plt.tight_layout()
    corr_path = PLOTS_DIR / "correlation_heatmap.png"
    plt.savefig(corr_path, dpi=200)
    plt.close()
    print(f"Saved: {corr_path}")

    # 3. Plot: Federated Learning Convergence
    fed_res = run_federated_simulation(rounds=8, local_epochs=5, learning_rate=0.05)
    rounds_x = [h['round_idx'] for h in fed_res['round_history']]
    mse_y = [h['global_loss'] for h in fed_res['round_history']]
    mae_y = [h['global_mae'] for h in fed_res['round_history']]

    plt.figure(figsize=(8, 5))
    plt.plot(rounds_x, mse_y, marker='o', color='#10b981', linewidth=2, label="Global Test MSE")
    plt.plot(rounds_x, mae_y, marker='s', color='#6366f1', linewidth=2, label="Global Test MAE")
    plt.title("FedAvg Round-by-Round Global Convergence (4 Simulated Clients)", fontsize=11, fontweight='bold')
    plt.xlabel("Federated Round (t)")
    plt.ylabel("Test Error")
    plt.grid(True, linestyle="--", alpha=0.6)
    plt.legend()
    plt.tight_layout()
    fed_plot_path = PLOTS_DIR / "federated_convergence.png"
    plt.savefig(fed_plot_path, dpi=200)
    plt.close()
    print(f"Saved: {fed_plot_path}")

    # 4. Save JSON Results
    audit_data = run_data_quality_audit()
    with open(EXPERIMENT_RESULTS_DIR / "data_quality_audit.json", "w") as f:
        json.dump(audit_data, f, indent=2)

    exp_data = run_experimental_benchmarks()
    with open(EXPERIMENT_RESULTS_DIR / "benchmark_results.json", "w") as f:
        json.dump(exp_data, f, indent=2)

    insights_data = get_business_insights()
    with open(EXPERIMENT_RESULTS_DIR / "business_insights.json", "w") as f:
        json.dump(insights_data, f, indent=2)

    # Build markdown table manually to avoid tabulate dependency
    md_table_header = "| Method | Objective | Inputs | Evaluation Metric | Measured Result | Limitations | Supports Hypothesis? |\n| :--- | :--- | :--- | :--- | :--- | :--- | :---: |\n"
    md_table_rows = "\n".join([
        f"| **{r['method']}** | {r['objective']} | {r['inputs']} | {r['evaluation_metric']} | **{r['measured_result']}** | {r['limitations']} | {'Yes' if r['supports_hypothesis'] else 'No'} |"
        for r in exp_data['results_table']
    ])
    full_table_md = md_table_header + md_table_rows

    # 5. Formal Markdown Report
    report_content = f"""# B.Tech Review-3 Formal Evaluation Report: ShopSense AI

**Project Title:** EDA-Driven Adaptive Product Analytics Using Contextual Multi-Armed Bandits and Federated Learning  
**Dataset:** Amazon Product Dataset (Kaggle)  
**Total Records:** {len(raw_df)}  
**Unique Product IDs:** {raw_df['product_id'].nunique()}  

---

## 1. Data Quality & Cleaning Summary
* **Missing Values Detected:** Exactly 2 missing values in `rating_count`. Imputed via category median ({int(df['rating_count'].median())}).
* **Data Inconsistencies:** Exactly 1 corrupted non-numeric rating ('|' in row 1279, product B08L12N5H1). Imputed via Home & Kitchen category median (4.0).
* **Repeated Product IDs:** 114 repeated rows across 92 unique product IDs investigated and confirmed to be distinct review scrapes and tracking queries.
* **Outputs Generated:** Full clean multi-record dataset ({len(df)} rows) and deduplicated unique catalog ({df['product_id'].nunique()} rows).

---

## 2. Experimental Benchmark Evaluation (Review-3 Rubric)

### Official Results Comparison Table
{full_table_md}

### Detailed Quantitative Metrics
* **Baseline 1 (EDA Historical Mean) Test MAE:** {exp_data['detailed_metrics']['b1_mae']}
* **Baseline 2 (Non-Contextual 50% Arm) Arm Coverage:** {exp_data['detailed_metrics']['b2_coverage_pct']}%
* **Baseline 3 (Supervised Ridge Regression) Test MAE:** {exp_data['detailed_metrics']['b3_mae']}
* **Proposed Contextual Thompson Sampling Mean Reward:** {exp_data['detailed_metrics']['proposed_mean_reward']}
* **Proposed Contextual Thompson Sampling Pseudo-Regret:** {exp_data['detailed_metrics']['proposed_mean_regret']}
* **Federated Learning (FedAvg Global) Test MAE:** {exp_data['detailed_metrics']['fedavg_test_mae']} (vs Isolated Local Client Avg MAE: {exp_data['detailed_metrics']['local_avg_mae']})

---

## 3. Academic Defense Discussion

{exp_data['discussion']}

---

## 4. Key Business Recommendations Summary
{chr(10).join([f"* **{i['category']}:** {i['finding']} (Action: {i['business_action']})" for i in insights_data[:5]])}
"""

    report_path = REPORTS_DIR / "Review3_Evaluation_Report.md"
    with open(report_path, "w") as f:
        f.write(report_content)
    print(f"Saved formal report: {report_path}")
    print("All Review-3 evaluation artifacts successfully generated!")

if __name__ == "__main__":
    generate_all_artifacts()
