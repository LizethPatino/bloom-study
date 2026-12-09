# Bloom — replication of "Design frictions on social media"

Ruiz, N., Molina León, G. & Heuer, H. (2024). Design frictions on social media:
Balancing reduced mindless scrolling and user satisfaction. Mensch und Computer
2024, 442–447. https://doi.org/10.1145/3670653.3677495

ECS7029P Research Methods, Queen Mary University of London —
Anggy Lizeth Patiño Manrique

## Folders

```
index.html     redirects to app/
app/           study app
  index.html   screens
  css/         styles
  js/          app logic
  img/         post photographs
analysis/      analysis scripts
data/          example data (see data/README.md)
docs/          screenshots of the app
```

## Screenshots

| Start | Feed: reaction | Feed: scroll | Memory test |
|---|---|---|---|
| ![](docs/screenshots/1_start.png) | ![](docs/screenshots/3_feed_reaction.png) | ![](docs/screenshots/4_feed_scroll.png) | ![](docs/screenshots/6_memory_test.png) |

More in `docs/screenshots/`.

## Run the app

Open `app/index.html` in a browser. No server or installation needed.
Data is stored only on the device (localStorage).

## Run the analysis

Requires Python 3.

```
pip install -r requirements.txt
python analysis/run_analysis.py data/example_export.txt
```

Results are printed; figures are saved in `results/`.

To reproduce the reported results, use the real export instead of the example
(see `data/README.md`).

## Files

| File | Purpose |
|---|---|
| `app/js/stimuli.js` | posts, feed order, reactions |
| `app/js/questionnaires.js` | questionnaire items and answer scale |
| `app/js/render.js` | draws a post |
| `app/js/storage.js` | saves sessions on the device |
| `app/js/export.js` | export format |
| `app/js/main.js` | screen flow and buttons |
| `app/js/util.js` | shared helpers |
| `analysis/load_export.py` | reads the export file |
| `analysis/measures.py` | hits, false alarms, d′ |
| `analysis/group_comparison.py` | Mann-Whitney U, rank-biserial r |
| `analysis/descriptives.py` | 95% confidence intervals, normality check |
| `analysis/report.py` | prints results |
| `analysis/figures.py` | box plots and false-alarm chart |
| `analysis/run_analysis.py` | runs the analysis |
