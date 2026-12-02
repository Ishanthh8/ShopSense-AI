import numpy as np
import pandas as pd
from typing import Dict, Any, List, Optional
from config import CANDIDATE_DISCOUNT_TIERS, RANDOM_SEED, DEFAULT_RATING_WEIGHT
from services.data_loader import get_cleaned_data

class ContextualThompsonSamplingBandit:
    def __init__(self, rating_weight: float = DEFAULT_RATING_WEIGHT, seed: int = RANDOM_SEED):
        self.rating_weight = rating_weight
        self.rng = np.random.default_rng(seed)
        self.candidate_arms = CANDIDATE_DISCOUNT_TIERS
        # Dictionary structure: (category, price_segment) -> { arm: {'alpha': float, 'beta': float, 'history_rewards': []} }
        self.context_arm_stats: Dict[str, Dict[int, Dict[str, Any]]] = {}
        self.simulation_history: List[Dict[str, Any]] = []
        self._initialize_from_dataset()

    # Normalize price segment aliases
    _SEGMENT_ALIASES = {
        'low': 'Low', 'medium': 'Medium', 'mid': 'Medium', 'high': 'High',
        'Low': 'Low', 'Medium': 'Medium', 'Mid': 'Medium', 'High': 'High',
    }

    def _normalize_segment(self, price_segment: str) -> str:
        return self._SEGMENT_ALIASES.get(price_segment, 'Medium')

    def _context_key(self, category: str, price_segment: str) -> str:
        return f"{category}::{self._normalize_segment(price_segment)}"

    def _initialize_from_dataset(self):
        """Populates prior statistics using historical observations from the cleaned dataset."""
        df = get_cleaned_data()
        self.context_arm_stats = {}
        self.simulation_history = []

        # Find all categories and price segments
        categories = df['main_category'].unique()
        segments = ['Low', 'Medium', 'High']

        for cat in categories:
            for seg in segments:
                ckey = self._context_key(cat, seg)
                self.context_arm_stats[ckey] = {}
                for arm in self.candidate_arms:
                    # Uniform uninformative Beta prior: Beta(1.0, 1.0)
                    self.context_arm_stats[ckey][arm] = {
                        "alpha": 1.0,
                        "beta": 1.0,
                        "historical_rewards": [],
                        "historical_count": 0,
                        "simulated_pulls": 0
                    }

        # Map actual historical products into discrete discount tiers
        for _, row in df.iterrows():
            cat = row['main_category']
            seg = row['price_segment']
            ckey = self._context_key(cat, seg)
            if ckey not in self.context_arm_stats:
                continue

            # Map continuous discount to nearest candidate arm
            disc = row['discount_percentage']
            nearest_arm = min(self.candidate_arms, key=lambda a: abs(a - disc))

            # Continuous normalized reward
            r = row['reward_score']
            # Bound in [0.01, 0.99] for Beta updates
            r = float(np.clip(r, 0.01, 0.99))

            arm_dict = self.context_arm_stats[ckey][nearest_arm]
            arm_dict["historical_rewards"].append(r)
            arm_dict["historical_count"] += 1
            # Update Beta pseudo-counts (Agrawal & Goyal generalized continuous reward update)
            arm_dict["alpha"] += r
            arm_dict["beta"] += (1.0 - r)

    def reset_simulation(self):
        """Resets the bandit back to the empirical historical baseline."""
        self._initialize_from_dataset()
        return {"status": "success", "message": "Bandit simulation reset to historical state."}

    def recommend(self, category: str, price_segment: str, observed_product: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """Performs Thompson Sampling for the given context."""
        ckey = self._context_key(category, price_segment)
        if ckey not in self.context_arm_stats:
            # Fallback for unrecognized context: use most common category
            ckey = self._context_key("Electronics", "Medium")

        arm_details = []
        samples = {}

        for arm in self.candidate_arms:
            stats = self.context_arm_stats[ckey][arm]
            alpha = stats["alpha"]
            beta_val = stats["beta"]
            h_count = stats["historical_count"]
            h_rewards = stats["historical_rewards"]

            # Thompson sample from Beta posterior
            sample = float(self.rng.beta(alpha, beta_val))
            samples[arm] = sample

            # Posterior mean and variance
            mean_est = alpha / (alpha + beta_val)
            variance = (alpha * beta_val) / (((alpha + beta_val) ** 2) * (alpha + beta_val + 1.0))
            std_err = float(np.sqrt(variance))

            # 95% Bayesian Credible Interval
            ci_lower = max(0.0, mean_est - 1.96 * std_err)
            ci_upper = min(1.0, mean_est + 1.96 * std_err)

            emp_mean = float(np.mean(h_rewards)) if len(h_rewards) > 0 else mean_est
            has_support = h_count >= 1

            arm_details.append({
                "arm_tier": arm,
                "alpha": round(alpha, 3),
                "beta_param": round(beta_val, 3),
                "historical_count": h_count,
                "has_historical_support": has_support,
                "empirical_mean": round(emp_mean, 4),
                "thompson_sample": round(sample, 4),
                "credible_interval_lower": round(ci_lower, 4),
                "credible_interval_upper": round(ci_upper, 4),
                "uncertainty": round(std_err, 4)
            })

        # Arm with highest Thompson sample is recommended
        best_arm = max(samples, key=samples.get)
        best_stats = self.context_arm_stats[ckey][best_arm]
        chosen_detail = next(d for d in arm_details if d["arm_tier"] == best_arm)

        # Context evaluation
        observed_tier = None
        observed_reward = None
        if observed_product:
            observed_tier = int(min(self.candidate_arms, key=lambda a: abs(a - observed_product.get('discount_percentage', 0))))
            observed_reward = float(observed_product.get('reward_score', 0.5))

        # Scientific rationale
        rationale_parts = []
        if chosen_detail["has_historical_support"]:
            rationale_parts.append(
                f"Selected {best_arm}% discount tier based on Thompson posterior sample ({chosen_detail['thompson_sample']}) "
                f"with {chosen_detail['historical_count']} historical support records and estimated mean reward of {chosen_detail['empirical_mean']}."
            )
        else:
            rationale_parts.append(
                f"Selected {best_arm}% discount tier during exploratory sampling (Thompson sample: {chosen_detail['thompson_sample']}). "
                f"WARNING: This discount tier has 0 historical observations in the {category} ({price_segment} price) context."
            )

        if observed_tier is not None:
            if best_arm > observed_tier:
                rationale_parts.append(f"Model suggests testing a higher discount tier ({best_arm}% vs observed {observed_tier}%).")
            elif best_arm < observed_tier:
                rationale_parts.append(f"Model suggests current discount ({observed_tier}%) may be overly aggressive; testing {best_arm}% preserves margin.")
            else:
                rationale_parts.append(f"Model recommendation aligns with current catalog discount tier ({best_arm}%).")

        return {
            "context": {
                "category": category,
                "price_segment": price_segment,
                "rating_weight": self.rating_weight
            },
            "selected_tier": best_arm,
            "estimated_reward": chosen_detail["empirical_mean"],
            "uncertainty_score": chosen_detail["uncertainty"],
            "evidence_count": chosen_detail["historical_count"],
            "has_historical_support": chosen_detail["has_historical_support"],
            "observed_historical_tier": observed_tier,
            "observed_historical_reward": observed_reward,
            "arm_evaluations": arm_details,
            "recommendation_rationale": " ".join(rationale_parts),
            "limitations_note": (
                "OFFLINE HISTORICAL PROXY NOTICE: Recommendations are computed from an offline observational dataset. "
                "The system does not claim that altering a discount in production will causally guarantee this reward, "
                "as counterfactual user feedback is unobserved for non-executed actions."
            )
        }

    def step_simulation(self, category: str, price_segment: str) -> Dict[str, Any]:
        """Simulates an interaction round: recommends an arm, draws a proxy reward, and updates Bayesian posterior."""
        rec = self.recommend(category, price_segment)
        chosen_arm = rec["selected_tier"]
        # Use the resolved context key (handles aliases and fallbacks), matching what recommend() actually used
        resolved_cat = rec["context"]["category"]
        resolved_seg = rec["context"]["price_segment"]
        ckey = self._context_key(resolved_cat, resolved_seg)
        stats = self.context_arm_stats[ckey][chosen_arm]

        # Draw a synthetic proxy outcome from either empirical historical distribution or simulated Beta
        if len(stats["historical_rewards"]) > 0:
            base_reward = float(self.rng.choice(stats["historical_rewards"]))
            # Add small stochastic noise
            simulated_reward = float(np.clip(base_reward + self.rng.normal(0, 0.05), 0.05, 0.95))
        else:
            simulated_reward = float(self.rng.beta(stats["alpha"], stats["beta"]))

        # Bayesian update
        stats["alpha"] += simulated_reward
        stats["beta"] += (1.0 - simulated_reward)
        stats["simulated_pulls"] += 1

        step_record = {
            "step": len(self.simulation_history) + 1,
            "category": category,
            "price_segment": price_segment,
            "selected_arm": chosen_arm,
            "simulated_reward": round(simulated_reward, 4),
            "updated_alpha": round(stats["alpha"], 3),
            "updated_beta": round(stats["beta"], 3),
            "has_support": stats["historical_count"] > 0
        }
        self.simulation_history.append(step_record)

        return {
            "step_record": step_record,
            "recommendation": rec,
            "total_simulation_steps": len(self.simulation_history)
        }

# Global singleton bandit instance
_bandit_instance: Optional[ContextualThompsonSamplingBandit] = None

def get_bandit() -> ContextualThompsonSamplingBandit:
    global _bandit_instance
    if _bandit_instance is None:
        _bandit_instance = ContextualThompsonSamplingBandit()
    return _bandit_instance
