"""Serve the trained quantile models: batch ETAs and per-leg explanations."""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path

import lightgbm as lgb
import numpy as np

from routewise.ml.features import FEATURES, GROUPS
from routewise.ml.train import QUANTILES, model_path


@dataclass
class Quantiles:
    """ETAs in minutes, one entry per leg."""

    p10: np.ndarray
    p50: np.ndarray
    p90: np.ndarray


class EtaModel:
    def __init__(self, artifacts: Path) -> None:
        self.boosters = {q: lgb.Booster(model_file=str(model_path(artifacts, q))) for q in QUANTILES}

    def ratios(self, X: np.ndarray) -> np.ndarray:
        """(n, 3) predicted actual/free-flow ratios, sorted so quantiles never cross."""
        cols = [self.boosters[q].predict(X) for q in QUANTILES]
        return np.sort(np.column_stack(cols), axis=1)

    def predict(self, X: np.ndarray) -> Quantiles:
        ff_min = X[:, FEATURES.index("freeflow_min")].astype(np.float64)
        r = self.ratios(X)
        return Quantiles(p10=ff_min * r[:, 0], p50=ff_min * r[:, 1], p90=ff_min * r[:, 2])

    def explain(self, x: np.ndarray, quantile: float = 0.9) -> dict:
        """Break one leg's ETA into minutes per factor group (SHAP values from LightGBM).

        In ratio space: prediction = expected_ratio + sum(contributions). Multiplying by the
        free-flow time turns that into minutes, so the parts add up to the ETA exactly:
        free-flow drive + typical traffic + one term per factor group.
        """
        x = np.atleast_2d(x)
        contrib = self.boosters[quantile].predict(x, pred_contrib=True)[0]
        ff = float(x[0, FEATURES.index("freeflow_min")])
        expected = float(contrib[-1])
        factors = []
        for group, feats in GROUPS.items():
            minutes = ff * float(sum(contrib[FEATURES.index(f)] for f in feats))
            factors.append({"label": group, "minutes": round(minutes, 2)})
        factors.sort(key=lambda f: -abs(f["minutes"]))
        total = ff * (expected + float(np.sum(contrib[:-1])))
        return {
            "quantile": quantile,
            "freeflow_min": round(ff, 2),
            "typical_traffic_min": round(ff * (expected - 1.0), 2),
            "factors": factors,
            "eta_min": round(total, 2),
        }
