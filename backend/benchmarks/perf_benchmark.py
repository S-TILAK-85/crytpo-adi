import os
import sys
import time

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from crypto_engine import CryptoEngine


def run_benchmark(entries: int = 200):
    engine = CryptoEngine("benchmark-key", crypto_suite="CHACHA20-POLY1305")
    start = time.perf_counter()
    for i in range(entries):
        engine.add_log_entry("ECU_001", "FAULT", f"Benchmark message {i}")
    duration = time.perf_counter() - start
    per_entry = duration / entries
    return {
        "entries": entries,
        "total_seconds": duration,
        "seconds_per_entry": per_entry,
        "merkle_root": engine.merkle_root
    }


if __name__ == "__main__":
    results = run_benchmark()
    print(results)
