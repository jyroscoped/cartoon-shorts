"""Build analytics/dashboard.json: one row per short for the Shorts performance dashboard.

Joins analytics/metrics.csv (latest known value of each metric per short), analytics/thumbnails.csv
(latest review), shorts/<name>/features.json (title, labels) and shorts/<name>/UPLOAD.json.
Run at Phase R step 6 (docs/review.md), which also re-uploads it to the dashboard.

    python scripts/dashboard_data.py
"""
import csv
import json
import os
from datetime import datetime, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(ROOT, "analytics")

# Dates the user scheduled private shorts for in Studio (analytics/reviews/2026-12-10.md).
SCHEDULED = {
    "olympic": "2026-12-10", "rotor": "2026-12-11", "pendulum": "2026-12-11", "shadow": "2026-12-12",
    "concorde": "2026-12-12", "kingfisher": "2026-12-13", "frogs": "2026-12-13", "chariot": "2026-12-14",
    "liberty": "2026-12-14", "apollo": "2026-12-15", "weigh": "2026-12-15", "libertycut": "2026-12-16",
}
NUM = ["age_h", "views", "stayed_pct", "swiped_pct", "likes", "comments", "subs", "watch_h",
       "avg_view_s", "avg_pct_viewed"]


def num(v):
    try:
        return float(v) if v not in ("", None) else None
    except ValueError:
        return None


def main():
    rows = list(csv.DictReader(open(os.path.join(A, "metrics.csv"), encoding="utf-8")))
    reviews = sorted({r["review_utc"] for r in rows})
    last_review = reviews[-1]
    prev_review = reviews[-2] if len(reviews) > 1 else None

    latest = {}
    for r in rows:  # file is in review order; later rows win, blanks keep the earlier value
        d = latest.setdefault(r["name"], {"views_prev": None})
        if r["review_utc"] == prev_review and num(r["views"]) is not None:
            d["views_prev"] = num(r["views"])
        d["visibility"] = r["visibility"]
        d["last_seen"] = r["review_utc"]
        if r["published_local"]:
            d["published"] = r["published_local"][:16]
        for k in NUM:
            if num(r[k]) is not None:
                d[k] = num(r[k])

    thumbs = {}
    for t in csv.DictReader(open(os.path.join(A, "thumbnails.csv"), encoding="utf-8")):
        thumbs[t["name"]] = t  # latest review wins

    out = []
    for name in sorted(os.listdir(os.path.join(ROOT, "shorts"))):
        p = os.path.join(ROOT, "shorts", name)
        fp = os.path.join(p, "features.json")
        if not os.path.isfile(fp):
            continue
        f = json.load(open(fp, encoding="utf-8"))
        up = os.path.join(p, "UPLOAD.json")
        u = json.load(open(up, encoding="utf-8")) if os.path.isfile(up) else {}
        m = latest.get(name, {})
        lab = f.get("labels", {})
        vid = u.get("videoId")
        if not vid:
            status = "Not uploaded"
        elif m.get("visibility") == "public":
            status = "Public"
        elif name in SCHEDULED:
            status = "Scheduled"
        else:
            status = "Private"
        views = m.get("views")
        th = thumbs.get(name, {})
        out.append({
            "name": name,
            "title": f.get("title"),
            "video_id": vid,
            "url": u.get("url"),
            "status": status,
            # shorts that went public on the user's schedule have no publish time read yet: use the scheduled date
            "published": (m.get("published") or SCHEDULED.get(name)) if status == "Public" else None,
            "scheduled_for": SCHEDULED.get(name) if status != "Public" else None,
            "uploaded": (u.get("uploadedAt") or "")[:10] or None,
            "age_h": m.get("age_h"),
            "views": views,
            "views_prev_review": m.get("views_prev"),
            "stayed_pct": m.get("stayed_pct"),
            "likes": m.get("likes"),
            "comments": m.get("comments"),
            "subs": m.get("subs"),
            "watch_h": m.get("watch_h"),
            "avg_view_s": m.get("avg_view_s"),
            "avg_pct_viewed": m.get("avg_pct_viewed"),
            "likes_per_100": round(100 * m["likes"] / views, 2) if m.get("likes") and views else None,
            "feed_tested": bool(views and views >= 100) if status == "Public" else None,
            "mature": bool(m.get("age_h") and m["age_h"] >= 168) if status == "Public" else None,
            "thumb_impressions": num(th.get("thumb_impressions")),
            "thumb_ctr_pct": num(th.get("thumb_ctr_pct")),
            "duration_s": round(f["duration_s"], 1) if f.get("duration_s") else None,
            "variant": lab.get("variant") or "v1",
            "hook_type": lab.get("hook_type"),
            "title_style": lab.get("title_style"),
            "year": lab.get("year"),
            "place": lab.get("place"),
            "last_review": m.get("last_seen"),
        })

    meta = [
        {"label": "dashboard_data.py", "value": open(os.path.abspath(__file__), encoding="utf-8").read(),
         "type": "code", "lang": "python"},
        {"label": "Inputs", "value": "analytics/metrics.csv, analytics/thumbnails.csv, shorts/*/features.json, shorts/*/UPLOAD.json"},
        {"label": "Latest review", "value": last_review},
        {"label": "Previous review", "value": prev_review},
        {"label": "Built", "value": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%MZ")},
    ]
    dst = os.path.join(A, "dashboard.json")
    json.dump({"rows": out, "meta": meta}, open(dst, "w", encoding="utf-8"), indent=1)
    print(f"{len(out)} shorts -> {dst} (latest review {last_review})")


if __name__ == "__main__":
    main()
