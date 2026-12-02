import numpy as np
import pandas as pd
from typing import Dict, Any, List, Tuple
from config import RANDOM_SEED
from services.data_loader import get_cleaned_data

class FederatedClient:
    def __init__(self, client_id: str, client_name: str, X: np.ndarray, y: np.ndarray):
        self.client_id = client_id
        self.client_name = client_name
        self.X = X
        self.y = y
        self.sample_count = len(X)
        self.weights = np.zeros(X.shape[1])
        self.bias = 0.0

    def set_parameters(self, weights: np.ndarray, bias: float):
        self.weights = weights.copy()
        self.bias = bias

    def compute_loss(self, weights: np.ndarray, bias: float) -> float:
        if self.sample_count == 0:
            return 0.0
        preds = self.X @ weights + bias
        mse = np.mean((preds - self.y) ** 2)
        return float(mse)

    def train_local(self, epochs: int = 5, lr: float = 0.05) -> Tuple[np.ndarray, float, float]:
        """Runs local gradient descent for E epochs and returns updated weights, bias, and final local loss."""
        if self.sample_count == 0:
            return self.weights, self.bias, 0.0

        for _ in range(epochs):
            preds = self.X @ self.weights + self.bias
            errors = preds - self.y
            # Gradient of MSE
            grad_w = (2.0 / self.sample_count) * (self.X.T @ errors)
            grad_b = (2.0 / self.sample_count) * np.sum(errors)

            self.weights -= lr * grad_w
            self.bias -= lr * grad_b

        final_loss = self.compute_loss(self.weights, self.bias)
        return self.weights.copy(), self.bias, final_loss

class FederatedServer:
    def __init__(self, num_features: int = 3):
        self.num_features = num_features
        self.global_weights = np.zeros(num_features)
        self.global_bias = 0.0

    def aggregate(self, client_updates: List[Tuple[np.ndarray, float, int]]) -> Tuple[np.ndarray, float]:
        """FedAvg: Weighted average of client weights and biases proportional to local sample counts."""
        total_samples = sum(count for _, _, count in client_updates)
        if total_samples == 0:
            return self.global_weights, self.global_bias

        new_weights = np.zeros(self.num_features)
        new_bias = 0.0

        for w, b, count in client_updates:
            weight_factor = count / total_samples
            new_weights += weight_factor * w
            new_bias += weight_factor * b

        self.global_weights = new_weights
        self.global_bias = new_bias
        return self.global_weights, self.global_bias

def run_federated_simulation(
    rounds: int = 6,
    local_epochs: int = 5,
    learning_rate: float = 0.05
) -> Dict[str, Any]:
    df = get_cleaned_data()
    rng = np.random.default_rng(RANDOM_SEED)

    # Features: actual_price (scaled), discount_percentage (scaled), rating (scaled)
    # Target: reward_score (normalized proxy objective)
    feature_cols = ['actual_price', 'discount_percentage', 'rating']
    
    # Min-max normalization for numerical stability
    X_raw = df[feature_cols].values
    X_min = X_raw.min(axis=0)
    X_max = X_raw.max(axis=0)
    # Avoid div by zero
    X_scale = np.where((X_max - X_min) == 0, 1.0, X_max - X_min)
    X_norm = (X_raw - X_min) / X_scale
    y_norm = df['reward_score'].values

    # Train/Test split: 80% train, 20% holdout test set
    indices = np.arange(len(df))
    rng.shuffle(indices)
    split_idx = int(0.8 * len(df))
    train_idx = indices[:split_idx]
    test_idx = indices[split_idx:]

    train_df = df.iloc[train_idx].copy().reset_index(drop=True)
    X_train = X_norm[train_idx]
    y_train = y_norm[train_idx]

    X_test = X_norm[test_idx]
    y_test = y_norm[test_idx]

    # Clients based on top 4 categories
    client_defs = [
        ("client_electronics", "Electronics (Simulated Client 1)", "Electronics"),
        ("client_computers", "Computers & Accessories (Simulated Client 2)", "Computers&Accessories"),
        ("client_home", "Home & Kitchen (Simulated Client 3)", "Home&Kitchen"),
        ("client_office", "Office Products (Simulated Client 4)", "OfficeProducts"),
    ]

    clients: List[FederatedClient] = []
    client_info = []

    for cid, cname, cat_val in client_defs:
        mask = train_df['main_category'] == cat_val
        X_c = X_train[mask]
        y_c = y_train[mask]
        client = FederatedClient(cid, cname, X_c, y_c)
        clients.append(client)
        client_info.append({
            "client_id": cid,
            "client_name": cname,
            "category": cat_val,
            "training_samples": len(X_c)
        })

    server = FederatedServer(num_features=X_train.shape[1])
    # Initialize global weights
    server.global_weights = np.array([0.1, 0.2, 0.5])
    server.global_bias = 0.1

    round_history = []

    for r in range(1, rounds + 1):
        client_updates = []
        client_round_metrics = []

        for client in clients:
            # 1. Distribute current global model to client
            client.set_parameters(server.global_weights, server.global_bias)
            pre_loss = client.compute_loss(server.global_weights, server.global_bias)

            # 2. Local client training
            w_up, b_up, local_loss = client.train_local(epochs=local_epochs, lr=learning_rate)
            client_updates.append((w_up, b_up, client.sample_count))

            client_round_metrics.append({
                "client_id": client.client_id,
                "client_name": client.client_name,
                "sample_count": client.sample_count,
                "local_loss_pre_agg": round(pre_loss, 4),
                "local_loss_post_agg": round(local_loss, 4)
            })

        # 3. Server FedAvg Aggregation
        server.aggregate(client_updates)

        # 4. Global evaluation on held-out test set
        test_preds = X_test @ server.global_weights + server.global_bias
        test_mse = float(np.mean((test_preds - y_test) ** 2))
        test_mae = float(np.mean(np.abs(test_preds - y_test)))
        w_norm = float(np.linalg.norm(server.global_weights))

        round_history.append({
            "round_idx": r,
            "global_loss": round(test_mse, 4),
            "global_mae": round(test_mae, 4),
            "weight_norm": round(w_norm, 4),
            "client_metrics": client_round_metrics
        })

    # Benchmark Comparisons:
    # 1. Local-Only Models (evaluated on global test set)
    local_evals = []
    for client in clients:
        if client.sample_count > 0:
            preds = X_test @ client.weights + client.bias
            mse = float(np.mean((preds - y_test) ** 2))
            mae = float(np.mean(np.abs(preds - y_test)))
            local_evals.append({
                "model_type": f"Local-Only ({client.client_name.split(' (')[0]})",
                "description": f"Model trained purely on {client.client_name} without cross-category sharing.",
                "test_mse": round(mse, 4),
                "test_mae": round(mae, 4),
                "training_sample_count": client.sample_count,
                "privacy_property": "High data localization; poor generalization on unobserved product categories."
            })

    # 2. Centralized Model (Pooled all training data)
    from sklearn.linear_model import Ridge
    central_reg = Ridge(alpha=1.0)
    central_reg.fit(X_train, y_train)
    central_preds = central_reg.predict(X_test)
    central_mse = float(np.mean((central_preds - y_test) ** 2))
    central_mae = float(np.mean(np.abs(central_preds - y_test)))

    # 3. Federated Global Model final test metrics
    fed_preds = X_test @ server.global_weights + server.global_bias
    fed_mse = float(np.mean((fed_preds - y_test) ** 2))
    fed_mae = float(np.mean(np.abs(fed_preds - y_test)))

    model_comparisons = [
        {
            "model_type": "Federated Learning (FedAvg Global)",
            "description": f"Iteratively aggregated across {rounds} rounds from 4 simulated category clients.",
            "test_mse": round(fed_mse, 4),
            "test_mae": round(fed_mae, 4),
            "training_sample_count": len(X_train),
            "privacy_property": "Raw records remain localized at clients; only model weights/biases transmitted to server."
        },
        {
            "model_type": "Centralized Baseline (Pooled Data)",
            "description": "Standard supervised Ridge regression trained on centralized dataset.",
            "test_mse": round(central_mse, 4),
            "test_mae": round(central_mae, 4),
            "training_sample_count": len(X_train),
            "privacy_property": "Zero privacy; requires all clients to upload raw records into a single central database."
        }
    ] + local_evals

    return {
        "total_rounds": rounds,
        "clients": client_info,
        "round_history": round_history,
        "model_comparisons": model_comparisons,
        "scientific_disclaimer": (
            "METHODOLOGICAL NOTE ON FEDERATED SIMULATION: Clients in this demonstration represent category partitions "
            "of a single public Kaggle dataset, not genuine autonomous enterprises. While FedAvg avoids centralizing raw "
            "product listings, standard FedAvg DOES NOT guarantee formal differential privacy against gradient inversion "
            "or membership inference attacks without additional DP-SGD noise injection or secure multiparty computation."
        )
    }
