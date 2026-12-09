# Bloom: replicating "Design frictions on social media"

A replication of Ruiz, N., Molina León, G. & Heuer, H. (2024).
*Design frictions on social media: Balancing reduced mindless scrolling and
user satisfaction.* Mensch und Computer 2024, 442–447.
https://doi.org/10.1145/3670653.3677495

Coursework for ECS7029P Research Methods, Queen Mary University of London.
Anggy Lizeth Patiño Manrique, supervised by Dr Charalampos Saitis.

## The study in one paragraph

Participants browse a feed of 30 short posts on a phone. Half use an
ordinary **infinite scroll**; the other half must **react to each post**
(Like, Congratulations!, Inspiring!, Love it!, or Not interested) before the
next one appears. After a distractor task (Stroop, five minutes), they see
30 posts — 20 from the feed and 10 new ones — and say for each whether they
saw it before. Memory sensitivity (d′) and time in the feed are compared
between the two groups, as in the original paper.

## Repository layout

```
index.html               forwards the published address to app/
app/                     the study app participants used (HTML, CSS, JS)
  index.html             the screens (markup only)
  css/style.css          the look
  js/                    the behaviour, one file per job (see below)
  img/                   the 40 post photographs
analysis/                the statistical analysis (Python)
data/
  example_export.txt     made-up test sessions, for running the analysis
  README.md              where the real data is and why it is not here
requirements.txt         Python packages
```

## Run it

**The app.** Open `app/index.html` in a browser, or visit the published
version on GitHub Pages. No server, build step or internet connection is
needed; nothing is sent anywhere.

**The analysis.**

```
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python analysis/run_analysis.py data/example_export.txt
```

With the real data (see `data/README.md`) the same command prints the
results reported in the presentation.

## How the code is organised

Each file does one job, so a change to one thing touches one file.

| File | Its one job |
|---|---|
| `app/js/stimuli.js` | the posts, the feed order and the reactions: *what* participants see |
| `app/js/questionnaires.js` | questionnaire items and the 1–5 answer scale |
| `app/js/render.js` | how one post is drawn (same in the feed and the test) |
| `app/js/storage.js` | keeping sessions on the phone |
| `app/js/export.js` | the export format the analysis reads |
| `app/js/main.js` | the order of the screens and the buttons |
| `app/js/util.js` | small shared helpers |
| `analysis/load_export.py` | read the export file |
| `analysis/measures.py` | hits, false alarms and d′ per participant |
| `analysis/group_comparison.py` | Mann-Whitney U and rank-biserial r |
| `analysis/report.py` | print the results |
| `analysis/run_analysis.py` | run the steps above in order |

The content (posts, questions) is kept apart from the behaviour, so the
study could be rerun with other posts by editing `stimuli.js` alone.

The app was reorganised into these files **after** data collection. The
reorganisation did not change anything participants saw or anything the
app records: before publishing, both versions were run through the same
scripted sessions, and every screen and every exported file came out
identical.

## Differences from the original study

- The original posts, images and app were not published, so all 40 posts
  were written for this study, with photographs from free stock sites.
- The interface questionnaire was given to **both** groups, not only the
  reaction group, so frustration and usability have a baseline. Items that
  only make sense with friction (e1, e4, e5) stay reaction-only.
- Sample: 20 postgraduate students (10 per condition) instead of 30.
- d′ uses the log-linear correction for every participant; the original
  does not say which correction, if any, it used.
