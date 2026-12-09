"""Entry point: run the whole analysis on one export file.

    python analysis/run_analysis.py path/to/export.txt

Steps, one module each:
    load_export.py       read the file the app exports
    measures.py          hits, false alarms and d' for each participant
    group_comparison.py  Mann-Whitney U and rank-biserial r, as in the paper
    report.py            print the results

Replication of Ruiz, N., Molina León, G. & Heuer, H. (2024). Design frictions
on social media: Balancing reduced mindless scrolling and user satisfaction.
Mensch und Computer 2024, 442-447. https://doi.org/10.1145/3670653.3677495
"""
import sys

import report
from load_export import load_export
from measures import completeness_problems, participant_scores


def main(path):
    tables = load_export(path)
    rows = participant_scores(tables)

    report.print_participants(rows, completeness_problems(rows))
    report.print_memory(rows)
    report.print_time(rows)
    report.print_difficulty(rows)
    report.print_questionnaire(tables)
    report.print_sample(tables)
    report.print_comments(tables)


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("usage: python analysis/run_analysis.py export.txt")
    main(sys.argv[1])
