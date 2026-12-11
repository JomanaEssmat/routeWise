"""RouteWise: real-time delivery optimization and fleet intelligence."""

import os

# NumPy/SciPy only do small vector work here; one OpenBLAS pool per core wastes memory
# (and fails outright on small containers). Must run before numpy is first imported.
for _var in ("OPENBLAS_NUM_THREADS", "OMP_THREAD_LIMIT"):
    os.environ.setdefault(_var, "4")

__version__ = "0.1.0"
