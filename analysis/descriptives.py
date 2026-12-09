"""Descriptive checks before and alongside the group test.

- 95% confidence interval of each group's mean, used to compare with the
  value the original paper reported.
- Shapiro-Wilk normality test, used to justify a non-parametric test
  (Mann-Whitney) instead of a t-test.
"""
import math

from scipy.stats import shapiro, t


def mean_ci95(values):
    """Mean and 95% confidence interval, using the t distribution
    (small samples, n < 30). Returns (mean, low, high)."""
    n = len(values)
    mean = sum(values) / n
    sd = math.sqrt(sum((v - mean) ** 2 for v in values) / (n - 1))
    margin = t.ppf(0.975, n - 1) * sd / math.sqrt(n)
    return mean, mean - margin, mean + margin


def normality(values):
    """Shapiro-Wilk test. p < .05 means the data are unlikely to be normal.
    With about 10 per group the test has little power, so it is support
    for the choice of test, not proof."""
    w, p = shapiro(values)
    return w, p
