"""Entry point: run the whole analysis on one export file.

    python analysis/run_analysis.py path/to/export.txt [figures folder]

Results are printed; the box plots are saved in the figures folder
(default: results/).

Steps, one module each:
    load_export.py       read the file the app exports
    measures.py          hits, false alarms and d' for each participant
    descriptives.py      95% confidence intervals, normality check
    group_comparison.py  Mann-Whitney U and rank-biserial r, as in the paper
    report.py            print the results
    figures.py           box plots and the false-alarm chart

Replication of Ruiz, N., Molina León, G. & Heuer, H. (2024). Design frictions
on social media: Balancing reduced mindless scrolling and user satisfaction.
Mensch und Computer 2024, 442-447. https://doi.org/10.1145/3670653.3677495
"""
import os
import sys

import report
from figures import box_plot, false_alarm_bars
from load_export import load_export
from measures import completeness_problems, participant_scores


def main(path, out_dir):
    tables = load_export(path)
    rows = participant_scores(tables)

    report.print_participants(rows, completeness_problems(rows))
    report.print_memory(rows)
    report.print_time(rows)
    report.print_descriptives(rows)
    report.print_difficulty(rows)
    report.print_questionnaire(tables)
    report.print_sample(tables)
    report.print_comments(tables)

    os.makedirs(out_dir, exist_ok=True)
    by = report.by_condition
    box_plot(by(rows, "d", "reaction"), by(rows, "d", "scroll"),
             (report.PAPER["reaction"]["d"], report.PAPER["scroll"]["d"]),
             "Memory sensitivity (d′)", os.path.join(out_dir, "boxplot_dprime.png"))
    box_plot([s / 60 for s in by(rows, "secs", "reaction")],
             [s / 60 for s in by(rows, "secs", "scroll")],
             (report.PAPER["reaction"]["mins"], report.PAPER["scroll"]["mins"]),
             "Time in the feed (minutes)", os.path.join(out_dir, "boxplot_time.png"))
    false_alarm_bars([x["fa"] for x in rows],
                     os.path.join(out_dir, "false_alarms.png"))
    print(f"Figures saved in {out_dir}/", file=sys.stderr)


if __name__ == "__main__":
    if len(sys.argv) not in (2, 3):
        sys.exit("usage: python analysis/run_analysis.py export.txt [figures folder]")
    main(sys.argv[1], sys.argv[2] if len(sys.argv) == 3 else "results")
