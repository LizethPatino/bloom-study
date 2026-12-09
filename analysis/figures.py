"""Box plots for the presentation: one per measure, both groups side by
side, every participant shown as a dot, and the original paper's mean
marked for comparison. Saved as PNG with a transparent background.
"""
import random

import matplotlib
matplotlib.use("Agg")                      # draw to files, no window
import matplotlib.pyplot as plt

PURPLE = "#4A2A63"
LIGHT = "#C9B8DA"
ORANGE = "#D9822B"
GREY = "#6E6379"


def box_plot(reaction, scroll, paper, ylabel, path):
    """reaction, scroll: one value per participant.
    paper: (reaction mean, scroll mean) from the original study."""
    plt.rcParams["font.family"] = ["Inter", "DejaVu Sans"]
    fig, ax = plt.subplots(figsize=(5, 4.6), dpi=200)

    groups = [reaction, scroll]
    box = ax.boxplot(groups, positions=[1, 2], widths=0.5, patch_artist=True,
                     showfliers=False, medianprops=dict(color=PURPLE, linewidth=2))
    for patch in box["boxes"]:
        patch.set(facecolor=LIGHT, edgecolor=PURPLE, alpha=0.6)
    for part in ("whiskers", "caps"):
        for line in box[part]:
            line.set_color(PURPLE)

    rng = random.Random(1)                 # same jitter every run
    for x, values in zip([1, 2], groups):
        xs = [x + rng.uniform(-0.12, 0.12) for _ in values]
        ax.scatter(xs, values, s=28, color=PURPLE, zorder=3)

    ax.scatter([1, 2], paper, marker="D", s=70, color=ORANGE, zorder=4,
               label="original study (mean)")

    ax.set_xticks([1, 2], [f"Reaction\n(n={len(reaction)})", f"Scroll\n(n={len(scroll)})"])
    ax.set_ylabel(ylabel, color=GREY)
    ax.tick_params(colors=GREY)
    for side in ("top", "right"):
        ax.spines[side].set_visible(False)
    for side in ("left", "bottom"):
        ax.spines[side].set_color(GREY)
    ax.legend(frameon=False, loc="upper center", bbox_to_anchor=(0.5, -0.2),
              fontsize=9, labelcolor=GREY)

    fig.tight_layout()
    fig.savefig(path, transparent=True)
    plt.close(fig)
