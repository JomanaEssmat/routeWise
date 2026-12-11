"""Train the P10/P50/P90 ETA models and write an honest model card.

Target: ratio = actual / free-flow travel time. Predicting a ratio lets one model serve
5-minute and 40-minute legs alike; the ETA in minutes is free-flow x predicted ratio.

Split by time, like production: the first 39 days train, the next 7 validate (early
stopping), the last 14 days are a held-out test set no model decision ever looks at.
"""

from __future__ import annotations

import json
import logging
import time
from datetime import UTC, datetime, timedelta
from pathlib import Path

import lightgbm as lgb
import numpy as np

from routewise.data.trips import N_DAYS, START_DATE, TripSet
from routewise.ml.features import FEATURES, GROUPS

log = logging.getLogger(__name__)

QUANTILES = (0.1, 0.5, 0.9)
TEST_DAYS = 14
VALID_DAYS = 7
PARAMS = {
    "learning_rate": 0.05,
    "num_leaves": 63,
    "min_data_in_leaf": 60,
    "feature_fraction": 0.9,
    "bagging_fraction": 0.8,
    "bagging_freq": 1,
    "lambda_l2": 1.0,
    "verbosity": -1,
    "seed": 7,
    "num_threads": 4,
}
ETA_BINS = [(0, 10), (10, 15), (15, 20), (20, 25), (25, 30), (30, 40), (40, 1_000)]


def model_path(artifacts: Path, q: float) -> Path:
    return artifacts / f"eta_q{int(q * 100):02d}.txt"


def _bin_label(lo: int, hi: int) -> str:
    return f"{lo}+" if hi >= 1_000 else f"{lo}–{hi}"


def train(trips: TripSet, artifacts: Path) -> dict:
    X = trips.features()
    ratio = trips.actual_s / trips.freeflow_s
    ff_min = trips.freeflow_s / 60
    actual_min = trips.actual_s / 60

    test_start = N_DAYS - TEST_DAYS
    valid_start = test_start - VALID_DAYS
    tr = trips.day < valid_start
    va = (trips.day >= valid_start) & (trips.day < test_start)
    te = trips.day >= test_start

    preds: dict[float, np.ndarray] = {}
    boosters: dict[float, lgb.Booster] = {}
    timings: dict[str, float] = {}
    for q in QUANTILES:
        t0 = time.perf_counter()
        booster = lgb.train(
            {**PARAMS, "objective": "quantile", "alpha": q, "metric": "quantile"},
            lgb.Dataset(X[tr], ratio[tr], feature_name=FEATURES),
            num_boost_round=3_000,
            valid_sets=[lgb.Dataset(X[va], ratio[va], feature_name=FEATURES)],
            callbacks=[lgb.early_stopping(100, verbose=False)],
        )
        timings[f"q{int(q * 100)}"] = round(time.perf_counter() - t0, 1)
        booster.save_model(model_path(artifacts, q), num_iteration=booster.best_iteration)
        boosters[q] = booster
        preds[q] = booster.predict(X[te], num_iteration=booster.best_iteration)
        log.info("q%.2f: %d trees in %.1f s", q, booster.best_iteration, timings[f"q{int(q * 100)}"])

    # Quantile models are trained separately and can cross; sort per row.
    stacked = np.sort(np.column_stack([preds[q] for q in QUANTILES]), axis=1)
    p10, p50, p90 = (stacked[:, i] * ff_min[te] for i in range(3))
    y = actual_min[te]

    # Baselines a dispatcher could use without this model.
    freeflow_eta = ff_min[te]
    hours_tr = np.floor(trips.hour[tr]).astype(int)
    hourly = {h: float(np.median(ratio[tr][hours_tr == h])) for h in np.unique(hours_tr)}
    hourly_eta = ff_min[te] * np.array([hourly.get(int(h), 1.5) for h in np.floor(trips.hour[te])])

    def mae(pred):
        return float(np.mean(np.abs(pred - y)))

    def mape(pred):
        return float(np.mean(np.abs(pred - y) / y))

    test_days = trips.day[te]
    daily = []
    for d in range(test_start, N_DAYS):
        m = test_days == d
        daily.append(
            {
                "date": (START_DATE + timedelta(days=d)).isoformat(),
                "trips": int(m.sum()),
                "mae_model": round(float(np.mean(np.abs(p50[m] - y[m]))), 3),
                "mae_hourly": round(float(np.mean(np.abs(hourly_eta[m] - y[m]))), 3),
            }
        )

    calibration = []
    for lo, hi in ETA_BINS:
        m = (p50 >= lo) & (p50 < hi)
        if m.sum() < 50:
            continue
        calibration.append(
            {
                "bin": _bin_label(lo, hi),
                "trips": int(m.sum()),
                "p50": round(float(np.mean(y[m] <= p50[m])), 3),
                "p90": round(float(np.mean(y[m] <= p90[m])), 3),
            }
        )

    gain = boosters[0.5].feature_importance(importance_type="gain")
    importance = sorted(
        (
            {"group": g, "share": round(float(sum(gain[FEATURES.index(f)] for f in fs) / gain.sum()), 4)}
            for g, fs in GROUPS.items()
        ),
        key=lambda r: -r["share"],
    )

    card = {
        "version": datetime.now(UTC).strftime("%Y%m%d"),
        "trained_at": datetime.now(UTC).isoformat(timespec="seconds"),
        "model": "LightGBM quantile regression (P10, P50, P90) on actual / free-flow ratio",
        "data": {
            "source": "synthetic trips on the real Alexandria road graph (OpenStreetMap)",
            "trips": int(len(trips.day)),
            "train": int(tr.sum()),
            "validation": int(va.sum()),
            "test": int(te.sum()),
            "days": N_DAYS,
            "test_days": TEST_DAYS,
            "start_date": START_DATE.isoformat(),
        },
        "features": FEATURES,
        "trees": {f"q{int(q * 100)}": int(b.best_iteration) for q, b in boosters.items()},
        "train_seconds": timings,
        "test": {
            "mae_min": round(mae(p50), 3),
            "mape": round(mape(p50), 4),
            "coverage_p10": round(float(np.mean(y <= p10)), 4),
            "coverage_p50": round(float(np.mean(y <= p50)), 4),
            "coverage_p90": round(float(np.mean(y <= p90)), 4),
            "interval_width_min": round(float(np.median(p90 - p10)), 3),
            "median_actual_min": round(float(np.median(y)), 2),
        },
        "baselines": {
            "freeflow": {"label": "Free-flow drive time", "mae_min": round(mae(freeflow_eta), 3)},
            "hourly": {
                "label": "Free-flow x typical slowdown for the hour",
                "mae_min": round(mae(hourly_eta), 3),
            },
        },
        "daily": daily,
        "calibration": calibration,
        "importance": importance,
    }
    (artifacts / "model_card.json").write_text(json.dumps(card, indent=2), encoding="utf-8")
    log.info(
        "test MAE %.2f min (free-flow %.2f, hourly %.2f) · P90 coverage %.1f%%",
        card["test"]["mae_min"],
        card["baselines"]["freeflow"]["mae_min"],
        card["baselines"]["hourly"]["mae_min"],
        card["test"]["coverage_p90"] * 100,
    )
    return card
