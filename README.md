# ShopSense AI: Amazon Product Intelligence & Adaptive Discount Recommendation System

**Academic Capstone Project (B.Tech Computer Science and Engineering - AI/ML)**  
**Topic:** *EDA-Driven Adaptive Product Analytics Using Contextual Multi-Armed Bandits and Federated Learning*  
**Implementation Review:** Review-3 Evaluation (100% Practical Implementation & Demonstration)

---

## 1. Project Overview & Research Context

**ShopSense AI** is a full-stack, Amazon-inspired product intelligence and adaptive pricing platform built for the Review-3 evaluation rubric. It bridges the gap between passive exploratory data analysis (EDA) and prescriptive decision intelligence.

### The Central Research Problem
Traditional descriptive EDA reveals historical distributions (such as average ratings and price skews) but does not recommend commercial interventions. Retailers frequently apply static, blanket markdowns (e.g., offering 50% across all catalog items) that cannibalize gross profit margins on high-inelasticity products without improving customer satisfaction.

### Primary Research Question
> *"Can an EDA-driven contextual bandit use product category, price segment, and discount information to identify promising discount strategies using historical product-rating and engagement signals?"*

### Secondary Research Question
> *"Can category-specific models be trained locally and aggregated using FedAvg to demonstrate collaborative learning without sharing raw product records?"*

---

## 2. Dataset Verification & Ground Truth

The project utilizes the authentic Kaggle Amazon dataset (`amazon.csv`) containing real scraped listings from the Indian marketplace.

* **Raw Records:** Exactly **1,465** rows
* **Original Columns:** 16 columns (`product_id`, `product_name`, `category`, `discounted_price`, `actual_price`, `discount_percentage`, `rating`, `rating_count`, `about_product`, `user_id`, `user_name`, `review_id`, `review_title`, `review_content`, `img_link`, `product_link`)
* **Unique Product IDs:** Exactly **1,351** unique ASINs
* **Repeated Product ID Investigation:** 114 repeated rows across 92 unique product IDs. Our audit proved that **zero rows are 100% duplicate across all 16 columns**; differences stem from multi-scrape review comments, affiliate tracking links, or image CDN resolutions.
* **Missing Value Imputation:** Exactly 2 missing values in `rating_count` (IDs `B0B94JPY2N` and `B0BQRJ3C47`) imputed with the category median (5,179). One corrupted entry `rating = '|'` in row 1279 was imputed with Home & Kitchen category median (4.0).
* **Dual Output Datasets:**
  1. `backend/data/amazon_cleaned.csv` — Full cleaned dataset preserving all 1,465 records for audit tracking and federated learning partitions.
  2. `backend/data/amazon_cleaned_deduped.csv` — Catalog of 1,351 unique products for e-commerce catalog discovery.

---

## 3. Technology Stack

* **Frontend:** React 18, Vite, TypeScript, Tailwind CSS, Recharts, Lucide React Icons
* **Backend:** Python 3.14, FastAPI, Uvicorn, Pandas, NumPy, Scikit-learn
* **Persistence:** SQLite (`shopsense.db`) for persistent cart management, interaction logging, and experiment tracking
* **Design Identity:** "ShopSense AI" with Amazon-inspired styling (`#131921`, `#232f3e`, `#febd69`, `#ff9900`)

---

## 4. Pipeline Architecture

```mermaid
flowchart TD
    A["Raw Kaggle Dataset (amazon.csv: 1,465 rows)"] --> B["14-Point Data Quality Audit"]
    B --> C["Data Cleaning Pipeline & Median Imputation"]
    C --> D["12 Engineered Features (Savings, Log Reviews, Bounded Reward)"]
    D --> E["EDA Analytics Dashboard (Univariate & Bivariate)"]
    D --> F["Offline Contextual Multi-Armed Bandit (Thompson Sampling)"]
    D --> G["Federated Learning Multi-Client Simulation (FedAvg)"]
    F --> H["Review-3 Experimental Comparison Table"]
    G --> H
    H --> I["Actionable Business Insights & Recommendations"]
    D --> J["Interactive Shopping Cart & Simulated Checkout (SQLite)"]
```

---

## 5. Machine Learning Methodologies

### A. Contextual Multi-Armed Bandit (Thompson Sampling)
* **Context Space ($c$):** Product Category (e.g. *Electronics, Computers, Home&Kitchen*) and Price Segment (*Low < ₹500, Medium ₹500-₹2,000, High > ₹2,000*).
* **Action Space ($\mathcal{A}$):** Discrete candidate discount tiers $\{10\%, 20\%, 30\%, 40\%, 50\%, 60\%, 70\%\}$.
* **Normalized Bounded Reward ($y \in [0, 1]$):**
  $$\tilde{r} = \frac{r - 1.0}{4.0} \in [0, 1], \quad \tilde{e} = \frac{\ln(1 + \text{reviews}) - \min \ln}{\max \ln - \min \ln} \in [0, 1]$$
  $$y = 0.5 \cdot \tilde{r} + 0.5 \cdot \tilde{e}$$
* **Bayesian Thompson Sampling:** Evaluates a Beta-Bernoulli conjugate model per (context, arm) pair:
  $$\alpha_{c, a} \leftarrow \alpha_0 + \sum y_i, \quad \beta_{c, a} \leftarrow \beta_0 + \sum (1 - y_i)$$
  $$\theta_a \sim \text{Beta}(\alpha_{c, a}, \beta_{c, a}), \quad a^* = \arg\max_{a \in \mathcal{A}} \theta_a$$
* **Offline Historical-Proxy Rigor:** Distinguishes between arms with **Historical Support** ($N \ge 1$) versus **Exploratory Counterfactual Arms** ($N = 0$), quantifying epistemic uncertainty with 95% Bayesian credible intervals.

### B. Federated Learning (FedAvg Simulation)
* **Client Partitioning:** 4 simulated category clients:
  1. *Electronics* (526 records)
  2. *Computers & Accessories* (453 records)
  3. *Home & Kitchen* (448 records)
  4. *Office Products* (31 records)
* **FedAvg Aggregation Formula:**
  $$w_{\text{global}}^{(t+1)} = \sum_{k=1}^K \frac{n_k}{N_{\text{total}}} w_k^{(t+1)}, \quad b_{\text{global}}^{(t+1)} = \sum_{k=1}^K \frac{n_k}{N_{\text{total}}} b_k^{(t+1)}$$
* **Scientific Caveat:** Demonstrates that parameter aggregation reduces test MAE without centralizing raw records, while explicitly acknowledging that formal differential privacy requires noise injection (DP-SGD).

---

## 6. Review-3 Evaluation & Benchmark Results

| Approach | Objective | Inputs | Evaluation Metric | Measured Result | Scientific Limitations | Supports Hypothesis? |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **Baseline 1: Descriptive EDA** | Category historical average lookup | Main category | Test MAE & RMSE | MAE: **0.1581**, Mean Reward: 0.518 | Completely passive; cannot recommend actions or adapt to price elasticity. | No |
| **Baseline 2: Non-Contextual 50%** | Static modal discount rule | None (Uniform 50%) | Arm Coverage % | Coverage: **14.3%** (1/7 arms) | Forces steep discounts on high-ticket luxury goods; destroys gross margins. | No |
| **Baseline 3: Supervised Ridge** | Regression predicting reward | Price, discount, category | Test MAE & RMSE | MAE: **0.0520**, RMSE: **0.0682** | Purely predictive; cannot quantify decision uncertainty or explore alternative actions. | No |
| **Proposed: Contextual Thompson Sampling** | Adaptive discount tier policy | Category + Price Tier Context | Pseudo-Regret & Coverage | Regret: **0.0031**, Coverage: **57.1%**, Supported: **100%** | Observational logged bandit bias; unobserved counterfactual customer feedback. | **Yes** |
| **Federated Learning (FedAvg)** | Collaborative training across clients | 4 Category partitions | Test MAE vs Local Models | FedAvg MAE: **0.0519** vs Local Avg: **0.0764** | Simulated clients; requires DP-SGD for formal mathematical privacy guarantees. | **Yes** |

---

## 7. Fast Startup Guide

### Prerequisites
* Python 3.10+ (macOS / Linux / Windows)
* Node.js v18+ & npm

### Terminal 1: Start Backend (FastAPI)
```bash
cd /Users/ishanthh/.gemini/antigravity/scratch/shopsense-ai/backend

# Activate virtual environment
source venv/bin/activate

# (Optional) Run unit tests
python3 tests/test_backend.py

# Launch FastAPI server
uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```
* Backend API: `http://127.0.0.1:8000`
* Interactive OpenAPI Docs: `http://127.0.0.1:8000/docs`

### Terminal 2: Start Frontend (React + Vite)
```bash
cd /Users/ishanthh/.gemini/antigravity/scratch/shopsense-ai/frontend

# Launch Vite development server
npm run dev
```
* Frontend Application: `http://localhost:5173`

---

## 8. API Endpoints Specification

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health status and dataset readiness |
| `GET` | `/api/categories` | Catalog category breakdown and record counts |
| `GET` | `/api/products` | Paginated product list with search, filter, and sort |
| `GET` | `/api/products/{id}` | Detailed product attributes, reviews, and related items |
| `GET` | `/api/data-quality` | 14-point audit metrics, before-vs-after, and duplicate report |
| `GET` | `/api/features` | Complete Feature Dictionary with formulas and limitations |
| `GET` | `/api/analytics/summary` | Parametric statistics, quartiles, and IQR outlier counts |
| `GET` | `/api/analytics/distributions`| Univariate and bivariate distribution histograms |
| `GET` | `/api/analytics/correlations` | Pearson correlation matrix and causality disclaimers |
| `GET` | `/api/recommendations` | Contextual Thompson Sampling discount recommendation |
| `POST` | `/api/bandit/run` | Execute sequential interaction step and Bayesian update |
| `POST` | `/api/bandit/reset` | Reset bandit posteriors to initial historical state |
| `POST` | `/api/federated/train` | Execute configurable FedAvg simulation rounds |
| `GET` | `/api/experiments/results` | Official Review-3 baseline comparison table and discussion |
| `GET` | `/api/insights` | Business insights, supporting metrics, and actions |
| `GET` | `/api/cart` | Retrieve current shopping cart contents from SQLite |
| `POST` | `/api/cart/items` | Add product to shopping cart |
| `PUT` | `/api/cart/items/{id}` | Update item quantity in cart |
| `DELETE` | `/api/cart/items/{id}`| Remove specific product from cart |
| `DELETE` | `/api/cart` | Clear all items from cart |
| `POST` | `/api/cart/checkout` | Generate simulated checkout receipt |
| `GET` | `/api/download/cleaned-csv`| Download the sanitized `amazon_cleaned.csv` file |

---

## 9. Review-3 Rubric Compliance Checklist

- [x] **Working Amazon-Inspired Interface:** Fully functional brand identity (*ShopSense AI*) with hero banner, product grid, search, and category selectors.
- [x] **Authentic Dataset Integration:** Reads directly from `/Users/ishanthh/amazon.csv` (1,465 records, 1,351 unique products).
- [x] **Product Search & Filtering:** Dynamic keyword search, category filters, price segment filters, rating sliders, and discount threshold sliders.
- [x] **Product Details View:** Specifications, savings calculations, Amazon links, and instantaneous Thompson Sampling discount analysis.
- [x] **Interactive Shopping Cart:** SQLite persistence, quantity adjustments, total savings calculation, and simulated checkout receipt.
- [x] **14-Point Data Quality Audit:** Missing values, corrupted ratings, data types, IQR outliers, and repeated product ID investigation with before/after comparisons and downloadable CSV.
- [x] **Feature Engineering & Dictionary:** 12 engineered features documented with formulas, purposes, data types, usage, and limitations.
- [x] **EDA Analytics Dashboard:** Univariate and bivariate Recharts visualizations, correlation heatmap, parametric summary table, and correlation-vs-causation guidance.
- [x] **Contextual Multi-Armed Bandit:** Thompson Sampling over 7 candidate discount tiers with Beta conjugate updating, credible intervals, historical support flags, and step simulation.
- [x] **Federated Learning Demonstration:** 4 simulated category clients, local gradient training, FedAvg aggregation over configurable rounds, and convergence tracking.
- [x] **Experimental Evaluation Table:** Formal comparison table evaluating Baselines 1, 2, 3, Proposed Contextual Bandit, and Federated Learning across train/test splits.
- [x] **Actionable Business Insights:** 8 grounded business findings with supporting empirical metrics, evidence boundaries, and strategic actions.
- [x] **Automated Test Suite:** `backend/tests/test_backend.py` covering raw data integrity, cleaning, bandit sampling, federated aggregation, and cart operations.
