"""Group comparison, done the way the original paper did it:
a two-sided Mann-Whitney U test with a rank-biserial effect size.
"""
from scipy.stats import mannwhitneyu


def median(values):
    v = sorted(values)
    mid = len(v) // 2
    return v[mid] if len(v) % 2 else (v[mid - 1] + v[mid]) / 2


def compare_groups(reaction, scroll):
    """Compare the reaction group with the scroll group.

    Sign convention follows the paper: U is computed for the control
    (scroll) group, so a positive r means the reaction group scored higher.
    Returns None when a group has fewer than two participants.
    """
    if len(reaction) < 2 or len(scroll) < 2:
        return None
    u, p = mannwhitneyu(scroll, reaction, alternative="two-sided")
    r = 1 - (2 * u) / (len(scroll) * len(reaction))
    return dict(u=u, p=p, r=r,
                median_reaction=median(reaction), median_scroll=median(scroll))
