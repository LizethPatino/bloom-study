"""Read the app's export file.

The app exports one text file made of five CSV blocks, each starting with a
line such as "--- responses.csv ---". This module only turns that file into
Python data; it does no analysis.
"""
import csv
import io


def load_export(path):
    """Return a dict: block name -> list of rows (each row a dict)."""
    blocks = {}
    current = None
    with open(path, encoding="utf8") as f:
        for line in f:
            line = line.rstrip("\n")
            if line.startswith("--- "):
                current = line.strip("- ").strip()
                blocks[current] = []
            elif current and line.strip():
                blocks[current].append(line)
    return {name: list(csv.DictReader(io.StringIO("\n".join(lines))))
            for name, lines in blocks.items()}
