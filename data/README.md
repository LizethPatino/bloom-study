# Data

## What is here

`example_export.txt` is **not real data**. It was produced by running the
app with four scripted test sessions (codes EX1–EX4). It has exactly the
format of a real export, so the analysis can be run and checked by anyone.

## Where the real data is

The participant data (20 participants, codes P01–P20) is **not published**.
The participant information sheet told participants that the analysis code
and study materials would be published openly, but their data would not.

The real export is included only in the coursework submission on QMplus
(ECS7029P, Queen Mary University of London). To reproduce the reported
results, place that file at `data/real/export.txt` (this folder is ignored
by git) and run:

    python analysis/run_analysis.py data/real/export.txt

## Format

One text file, five CSV blocks, each starting with `--- <name>.csv ---`:

| Block | One row per | Columns |
|---|---|---|
| responses.csv | memory-test item | participant, condition, post_id, was_in_feed, response |
| sessions.csv | participant | participant, condition, exposure_seconds |
| demographics.csv | participant | participant, condition, age, gender, country_grew_up |
| survey.csv | questionnaire item | participant, condition, phase, item, response |
| reactions.csv | post (reaction group only) | participant, condition, post_id, reaction, ms_from_start |
