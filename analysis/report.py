"""Printing the results. This module only formats text; every number it
prints is computed in measures.py or group_comparison.py.
"""
import collections
import unicodedata

from descriptives import mean_ci95, normality
from group_comparison import compare_groups

# Values reported by Ruiz, Molina León & Heuer (2024), for comparison.
PAPER = {"reaction": dict(d=2.89, mins=8.67), "scroll": dict(d=1.20, mins=3.33)}

ITEM_LABELS = {
    "g1": "spend more time than intended",   "g2": "lose track of time",
    "g3": "important to recall content",     "g4": "remember most content",
    "g5": "use without paying attention",
    "e1": "motivated to react",              "e2": "frustrating to advance",
    "e3": "demotivated to continue",         "e4": "friction increased attention",
    "e5": "would want this elsewhere",       "e6": "interface easy",
    "e7": "layout well organised",           "e9": "paid close attention",
}

CONDITIONS = ("reaction", "scroll")


def by_condition(rows, key, cond):
    return [x[key] for x in rows if x["cond"] == cond]


def print_participants(rows, problems):
    print(f"\n{'':5}{'condition':11}{'hits':9}{'false al.':11}{'d-prime':10}"
          f"{'feed':9}{'skipped'}")
    for x in rows:
        skipped = f"{x['skipped']}/{x['n_reac']}" if x["n_reac"] else "—"
        print(f"{x['pid']:5}{x['cond']:11}{x['hits']:>3}/{x['n_old']:<5}"
              f"{x['fa']:>4}/{x['n_new']:<6}{x['d']:>7.2f}   "
              f"{x['secs']//60}m{x['secs']%60:02d}s{'':3}{skipped}")
    if problems:
        print("\nCHECK THESE:")
        for p in problems:
            print("  " + p)


def print_comparison(name, reaction, scroll):
    result = compare_groups(reaction, scroll)
    if result is None:
        print(f"  {name}: not enough participants yet")
        return
    direction = "reaction higher" if result["r"] > 0 else "scroll higher"
    print(f"  {name}: U = {result['u']:.0f}, p = {result['p']:.3f}, "
          f"rank-biserial r = {result['r']:+.2f}  ({direction})")
    print(f"      reaction median {result['median_reaction']:.2f}   "
          f"scroll median {result['median_scroll']:.2f}")


def print_memory(rows):
    print("\n--- memory sensitivity ---")
    for c in CONDITIONS:
        v = by_condition(rows, "d", c)
        if v:
            print(f"  {c:9} n={len(v):<3} mean d' {sum(v)/len(v):5.2f}   "
                  f"range {min(v):.2f} to {max(v):.2f}   (original {PAPER[c]['d']:.2f})")
    print_comparison("d'", by_condition(rows, "d", "reaction"),
                     by_condition(rows, "d", "scroll"))


def print_time(rows):
    print("\n--- time in the feed ---")
    for c in CONDITIONS:
        v = by_condition(rows, "secs", c)
        if v:
            print(f"  {c:9} mean {sum(v)/len(v)/60:4.1f} min   "
                  f"(original {PAPER[c]['mins']} min)")
    minutes = {c: [s / 60 for s in by_condition(rows, "secs", c)] for c in CONDITIONS}
    print_comparison("time", minutes["reaction"], minutes["scroll"])


def print_descriptives(rows):
    """95% CI of each group's mean, compared with the paper, and normality."""
    print("\n--- 95% confidence intervals and normality ---")
    measures = [("d'", "d", 1, "d"), ("minutes in feed", "secs", 60, "mins")]
    for name, key, scale, paper_key in measures:
        print(f"  {name}")
        for c in CONDITIONS:
            v = [x / scale for x in by_condition(rows, key, c)]
            if len(v) < 3:
                continue
            mean, low, high = mean_ci95(v)
            paper = PAPER[c][paper_key]
            where = "inside" if low <= paper <= high else "OUTSIDE"
            w, p = normality(v)
            print(f"    {c:9} mean {mean:5.2f}  95% CI [{low:5.2f}, {high:5.2f}]  "
                  f"original {paper:.2f} is {where}   Shapiro-Wilk W = {w:.2f}, p = {p:.3f}")


def print_difficulty(rows):
    none = sum(1 for x in rows if x["fa"] == 0)
    print("\n--- recognition difficulty ---")
    print(f"  participants with no false alarms: {none} of {len(rows)}")
    print(f"  mean false alarms: {sum(x['fa'] for x in rows)/len(rows):.1f} of 10")
    print("  (a floor here compresses d' and hides any difference between groups)")


def print_questionnaire(tables):
    survey = tables.get("survey.csv", [])
    condition = {s["participant"]: s["condition"] for s in tables.get("sessions.csv", [])}
    scores = {(x["participant"], x["item"]): int(x["response"])
              for x in survey if x["response"] and x["item"] != "e8_text"}
    print("\n--- questionnaire, mean by condition ---")
    print(f"  {'item':34}{'reaction':>10}{'scroll':>9}")
    for code, label in ITEM_LABELS.items():
        groups = {c: [v for (p, i), v in scores.items() if i == code and condition.get(p) == c]
                  for c in CONDITIONS}
        if not groups["reaction"] and not groups["scroll"]:
            continue
        mean = lambda v: f"{sum(v)/len(v):.1f}" if v else "—"
        print(f"  {label:34}{mean(groups['reaction']):>10}{mean(groups['scroll']):>9}")


# Countries were typed freely, so the same country can appear in several
# spellings. These are merged for counting only; the raw data is unchanged.
COUNTRY_ALIASES = {"usa": "United States", "us": "United States", "uk": "United Kingdom"}


def country_name(raw):
    """Same country, same name: drop accents, fix capitals, merge aliases."""
    plain = unicodedata.normalize("NFKD", raw.strip())
    plain = "".join(ch for ch in plain if not unicodedata.combining(ch))
    return COUNTRY_ALIASES.get(plain.lower(), plain.title())


def print_sample(tables):
    demo = tables.get("demographics.csv", [])
    print("\n--- sample ---")
    ages = [int(d["age"]) for d in demo if d["age"]]
    if ages:
        print(f"  age {min(ages)}-{max(ages)}, mean {sum(ages)/len(ages):.1f}")
    print("  gender:", dict(collections.Counter(d["gender"] or "not said" for d in demo)))
    print("  grew up in:", dict(collections.Counter(country_name(d["country_grew_up"]) or "not said" for d in demo)))


def print_comments(tables):
    comments = [x for x in tables.get("survey.csv", [])
                if x["item"] == "e8_text" and x["response"].strip()]
    if comments:
        print("\n--- open comments ---")
        for x in comments:
            print(f"  [{x['participant']} {x['condition']}] {x['response']}")
    print()
