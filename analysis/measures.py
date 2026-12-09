"""Per-participant measures: hits, false alarms and memory sensitivity (d').

d' = z(hit rate) - z(false-alarm rate), as in the original paper.
"""
from scipy.stats import norm


def dprime(hits, n_old, false_alarms, n_new):
    """d' with the log-linear correction (Hautus, 1995).

    The correction is applied to every participant, not only to those at
    0 or 100%: with only 10 new posts, many participants have no false
    alarms, which would make d' infinite, and correcting only some of
    them would bias the rest.
    """
    hit_rate = (hits + 0.5) / (n_old + 1)
    fa_rate = (false_alarms + 0.5) / (n_new + 1)
    return norm.ppf(hit_rate) - norm.ppf(fa_rate)


def participant_scores(tables):
    """One summary row per participant, built from the export tables."""
    responses = tables.get("responses.csv", [])
    reactions = tables.get("reactions.csv", [])
    rows = []
    for session in tables.get("sessions.csv", []):
        pid = session["participant"]
        mine = [r for r in responses if r["participant"] == pid]
        old = [r for r in mine if r["was_in_feed"] == "yes"]
        new = [r for r in mine if r["was_in_feed"] == "no"]
        hits = sum(1 for r in old if r["response"] == "old")
        false_alarms = sum(1 for r in new if r["response"] == "old")
        my_reactions = [r for r in reactions if r["participant"] == pid]
        rows.append(dict(
            pid=pid,
            cond=session["condition"],
            n_test=len(mine),
            hits=hits, n_old=len(old),
            fa=false_alarms, n_new=len(new),
            d=dprime(hits, len(old), false_alarms, len(new)),
            secs=int(session["exposure_seconds"]),
            brk=int(session["break_seconds"]) if session.get("break_seconds") else None,
            skipped=sum(1 for r in my_reactions if r["reaction"] == "not_interested"),
            n_reac=len(my_reactions),
        ))
    return rows


def completeness_problems(rows):
    """List participants whose data is not complete, for checking by hand."""
    problems = []
    for x in rows:
        if x["n_test"] != 30 or x["n_old"] != 20 or x["n_new"] != 10:
            problems.append(f"{x['pid']}: {x['n_test']} test items, "
                            f"{x['n_old']} old, {x['n_new']} new")
        if x["cond"] == "reaction" and x["n_reac"] != 30:
            problems.append(f"{x['pid']}: {x['n_reac']} reactions")
    return problems
