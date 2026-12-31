"""Upload finished shorts to YouTube (Data API v3). Uploads are ALWAYS private: there is no option to change that.

Setup (once per machine):
  pip install google-api-python-client google-auth-oauthlib google-auth-httplib2
  OAuth client (Desktop app) JSON at ~/.config/yt-shorts/client_secret.json
  python scripts/youtube_upload.py auth --no-browser   # open the printed link in Chrome, pick the channel, Allow

Use:
  python scripts/youtube_upload.py check           # is the token usable? exit 0 ok, 2 needs `auth`
  python scripts/youtube_upload.py meta gimli      # writes shorts/gimli/youtube.json (title, description, tags)
  python scripts/youtube_upload.py upload gimli    # uploads out/gimli/final.mp4 as PRIVATE
  python scripts/youtube_upload.py pending         # every finished short (shorts/<n>/RESULT.md + out/<n>/final.mp4)
                                                   # without shorts/<n>/UPLOAD.json
  python scripts/youtube_upload.py upload gimli --publish-at 2026-12-17T18:00:00Z
                                                   # still PRIVATE; YouTube makes it public at that time (manual use only:
                                                   # hands-free runs never pass it)
  python scripts/youtube_upload.py thumbnail gimli    # sets out/gimli/thumbnail.jpg on the uploaded video (30+ min after upload)
  python scripts/youtube_upload.py checkthumb gimli   # public video: is that picture live? prints match / different
  --dry-run prints what would be sent and uploads nothing.

Exit codes: 0 done, 2 not authorised / token expired (run `auth`), 3 refused by our own guard (another upload is running,
or 10 uploads in the last 24 h: stop and catch up later), 1 anything else (checkthumb: 1 = a picture is different).
Credentials never live in the repo: client_secret.json, token.json and authorized_at sit in ~/.config/yt-shorts/
(or $YT_SHORTS_CONFIG). shorts/<name>/UPLOAD.json records the video id so nothing is ever sent twice.

Notes: the OAuth app is in Google's "Testing" status, so a token lasts about 7 days; `check` warns from day 6.
Since 2026-11-02 YouTube no longer forces uploads from unaudited API projects to private, and its default is PUBLIC: the
explicit "privacyStatus: private" below is the only thing that keeps an upload private. Never remove it. Make a video
public by hand in YouTube Studio.
"""
import argparse
import contextlib
import datetime as dt
import io
import json
import os
import re
import sys
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONF = Path(os.environ.get("YT_SHORTS_CONFIG", Path.home() / ".config" / "yt-shorts"))
SECRET = CONF / "client_secret.json"
TOKEN = CONF / "token.json"
AUTHED_AT = CONF / "authorized_at"
SCOPES = ["https://www.googleapis.com/auth/youtube.upload"]
CATEGORY_EDUCATION = "27"
PRIVACY = "private"  # fixed on purpose: hands-free runs must never publish
TOKEN_DAYS = 7
MAX_PER_DAY = 10  # YouTube refused the 11th upload within 24 h on 2026-12-14 and 2026-12-16
LOCK = CONF / "upload.lock"  # outside the repo, so every checkout and session on this machine sees it
UPLOAD_LOG = CONF / "uploads.jsonl"
LOCK_STALE_S = 30 * 60  # the lock is touched after every 8 MB chunk
THUMB_WAIT_S = 30 * 60  # a Shorts thumbnail set before processing has finished may not stick
THUMB_MATCH = 12.0  # mean grey difference (0-255) up to which two pictures count as the same


class NotAuthorised(Exception):
    pass


class Refused(Exception):
    pass


@contextlib.contextmanager
def upload_lock():
    """One uploader at a time on this machine."""
    CONF.mkdir(parents=True, exist_ok=True)
    mine = f"pid {os.getpid()} since {dt.datetime.now().isoformat(timespec='seconds')}"
    for _ in range(2):
        try:
            with open(LOCK, "x") as f:
                f.write(mine)
            break
        except FileExistsError:
            try:
                age, holder = time.time() - LOCK.stat().st_mtime, LOCK.read_text()
            except FileNotFoundError:
                continue  # released a moment ago
            if age < LOCK_STALE_S:
                raise Refused(f"another upload is running ({holder}, active {age / 60:.0f} min ago)")
            print(f"taking over a stale upload lock ({holder}, silent for {age / 60:.0f} min)")
            LOCK.unlink(missing_ok=True)
    else:
        raise Refused("another upload took the lock")
    try:
        yield
    finally:
        if LOCK.exists() and LOCK.read_text() == mine:
            LOCK.unlink()


def uploads_last_24h():
    """Uploads in the last 24 h, from this machine's log and the UPLOAD.json records (each video once)."""
    seen = {}
    if UPLOAD_LOG.exists():
        for line in UPLOAD_LOG.read_text(encoding="utf-8").splitlines():
            r = json.loads(line)
            seen[r["videoId"]] = r["uploadedAt"]
    for p in (ROOT / "shorts").glob("*/UPLOAD.json"):
        r = json.loads(p.read_text(encoding="utf-8"))
        seen[r["videoId"]] = r["uploadedAt"]
    since = dt.datetime.now(dt.timezone.utc) - dt.timedelta(hours=24)
    return sum(dt.datetime.fromisoformat(t) > since for t in seen.values())


def credentials(interactive=False):
    from google.auth.transport.requests import Request
    from google.oauth2.credentials import Credentials
    from google_auth_oauthlib.flow import InstalledAppFlow

    creds = Credentials.from_authorized_user_file(str(TOKEN), SCOPES) if TOKEN.exists() else None
    if not interactive:
        if not creds:
            raise NotAuthorised("not authorised yet")
        if creds.valid:
            return creds
        try:
            creds.refresh(Request())
        except Exception as e:  # refresh token expired (7-day Testing limit) or revoked
            raise NotAuthorised(f"token refresh failed ({e.__class__.__name__}: {e})")
        TOKEN.write_text(creds.to_json())
        return creds
    if not SECRET.exists():
        sys.exit(f"missing {SECRET}: download the OAuth client (Desktop app) JSON from Google Cloud Console there")
    flow = InstalledAppFlow.from_client_secrets_file(str(SECRET), SCOPES)
    creds = flow.run_local_server(port=0, prompt="consent", access_type="offline",
                                  open_browser="--no-browser" not in sys.argv)
    CONF.mkdir(parents=True, exist_ok=True)
    TOKEN.write_text(creds.to_json())
    AUTHED_AT.write_text(dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"))
    return creds


def token_age_days():
    if AUTHED_AT.exists():
        t = dt.datetime.fromisoformat(AUTHED_AT.read_text().strip())
    elif TOKEN.exists():  # authorised before authorized_at existed: the oldest file time is the best guess
        t = dt.datetime.fromtimestamp(min(TOKEN.stat().st_ctime, TOKEN.stat().st_mtime), dt.timezone.utc)
    else:
        return None
    return (dt.datetime.now(dt.timezone.utc) - t).total_seconds() / 86400


def youtube():
    from googleapiclient.discovery import build

    return build("youtube", "v3", credentials=credentials(), cache_discovery=False)


def build_meta(name):
    """Title, description and tags from shorts/<name>/SCRIPT.md (facts table links + script line 1)."""
    text = (ROOT / "shorts" / name / "SCRIPT.md").read_text(encoding="utf-8")
    m = re.search(r'^#\s*"([^"]+)"', text, re.M)
    title = m.group(1) if m else name
    hook = re.search(r"^1\.\s+(.+)$", text.split("## Script", 1)[-1], re.M)
    facts = text.split("## Facts", 1)[-1].split("\n## ", 1)[0]
    sources, seen = [], set()
    for label, url in re.findall(r"\[([^\]]+)\]\((https?://(?:[^()\s]|\([^()\s]*\))+)\)", facts):  # a URL may hold one (...)
        if url not in seen:
            seen.add(url)
            sources.append(f"- {label}: {url}")
    desc = []
    if hook:
        desc.append(hook.group(1).strip())
    desc.append("A true story, animated. Story, characters, narration and music are original.")
    if sources:
        desc.append("Sources:\n" + "\n".join(sources))
    desc.append("#Shorts #history #physics")
    title = (title + " #Shorts")[:100].replace("<", "").replace(">", "")
    return {
        "title": title,
        "description": "\n\n".join(desc)[:4900].replace("<", "").replace(">", ""),
        "tags": ["shorts", "history", "physics", "science", "animation", name],
        "categoryId": CATEGORY_EDUCATION,
    }


def meta_path(name):
    return ROOT / "shorts" / name / "youtube.json"


def load_meta(name, write=True):
    p = meta_path(name)
    if p.exists():
        return json.loads(p.read_text(encoding="utf-8"))
    meta = build_meta(name)
    if write:
        p.write_text(json.dumps(meta, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return meta


def finished_not_uploaded():
    """Shorts with a RESULT.md and a final.mp4 but no UPLOAD.json, oldest first."""
    names = []
    for d in sorted((ROOT / "shorts").iterdir(), key=lambda p: p.stat().st_mtime):
        n = d.name
        if (d / "RESULT.md").exists() and (ROOT / "out" / n / "final.mp4").exists() and not (d / "UPLOAD.json").exists():
            names.append(n)
    return names


def upload(name, dry_run, publish_at=None):
    from googleapiclient.errors import HttpError
    from googleapiclient.http import MediaFileUpload

    record = ROOT / "shorts" / name / "UPLOAD.json"
    if record.exists():
        print(f"{name}: already uploaded ({json.loads(record.read_text())['url']}), skipping")
        return
    video = ROOT / "out" / name / "final.mp4"
    if not video.exists():
        raise FileNotFoundError(f"{name}: {video} missing")
    meta = load_meta(name, write=not dry_run)
    status = {"privacyStatus": PRIVACY, "selfDeclaredMadeForKids": False, "embeddable": True}
    if publish_at:
        status["publishAt"] = publish_at
    body = {"snippet": {k: meta[k] for k in ("title", "description", "tags", "categoryId")}, "status": status}
    print(f"{name}: {video.stat().st_size / 1e6:.0f} MB, {PRIVACY}, title {meta['title']!r}", flush=True)
    if dry_run:
        print(json.dumps(body, indent=2, ensure_ascii=False))
        return
    n = uploads_last_24h()
    if n >= MAX_PER_DAY:
        raise Refused(f"{name}: {n} uploads in the last 24 h (limit {MAX_PER_DAY})")
    yt = youtube()
    media = MediaFileUpload(str(video), mimetype="video/mp4", chunksize=8 * 1024 * 1024, resumable=True)
    req = yt.videos().insert(part="snippet,status", body=body, media_body=media, notifySubscribers=False)
    resp, retries = None, 0
    while resp is None:
        try:
            _, resp = req.next_chunk()
            LOCK.touch()
        except HttpError as e:
            if e.resp.status in (500, 502, 503, 504) and retries < 8:
                retries += 1
                time.sleep(min(60, 2 ** retries))
                continue
            raise
        except (ConnectionError, TimeoutError, OSError):
            if retries >= 8:
                raise
            retries += 1
            time.sleep(min(60, 2 ** retries))
    vid = resp["id"]
    got = resp.get("status", {}).get("privacyStatus")
    out = {
        "videoId": vid,
        "url": f"https://youtube.com/shorts/{vid}",
        "studio": f"https://studio.youtube.com/video/{vid}/edit",
        "privacy": got,
        "publishAt": resp.get("status", {}).get("publishAt"),
        "uploadedAt": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"),
    }
    record.write_text(json.dumps(out, indent=2) + "\n")
    with open(UPLOAD_LOG, "a", encoding="utf-8") as f:
        f.write(json.dumps({"name": name, "videoId": vid, "uploadedAt": out["uploadedAt"]}) + "\n")
    print(f"{name}: uploaded {out['url']} ({got})")
    if got != PRIVACY:
        raise RuntimeError(f"{name}: YouTube reports privacy {got!r}, expected private: fix it in Studio now")


def uploaded(name):
    record = ROOT / "shorts" / name / "UPLOAD.json"
    if not record.exists():
        raise FileNotFoundError(f"{name}: not uploaded yet (no {record.relative_to(ROOT)})")
    thumb = ROOT / "out" / name / "thumbnail.jpg"
    if not thumb.exists():
        raise FileNotFoundError(f"{name}: {thumb} missing")
    return json.loads(record.read_text(encoding="utf-8")), thumb


def set_thumbnail(name, dry_run):
    """Custom thumbnail through thumbnails.set (Shorts since 2026-11-03; the youtube.upload scope is enough)."""
    from googleapiclient.http import MediaFileUpload

    rec, thumb = uploaded(name)
    # Reading the processing status needs a wider permission than this token has, so wait a fixed time instead.
    age = (dt.datetime.now(dt.timezone.utc) - dt.datetime.fromisoformat(rec["uploadedAt"])).total_seconds()
    if age < THUMB_WAIT_S:
        raise Refused(f"{name}: uploaded {age / 60:.0f} min ago, YouTube may still be processing it; "
                      f"set the thumbnail in {(THUMB_WAIT_S - age) / 60:.0f} min")
    print(f"{name}: {thumb.relative_to(ROOT)} ({thumb.stat().st_size / 1e6:.1f} MB) -> {rec['videoId']}")
    if dry_run:
        return
    media = MediaFileUpload(str(thumb), mimetype="image/jpeg")
    youtube().thumbnails().set(videoId=rec["videoId"], media_body=media).execute(num_retries=3)
    print(f"{name}: thumbnail sent; run `checkthumb {name}` once the short is public")


def check_thumbnail(name):
    """True if the picture viewers get is the one we chose, judged on small grey copies."""
    from PIL import Image, ImageChops, ImageStat

    rec, thumb = uploaded(name)
    # hqdefault exists for every video and holds the vertical picture in its middle 9:16 strip. (oardefault, the full
    # vertical picture, is missing exactly when a custom thumbnail is set.)
    with urllib.request.urlopen(f"https://i.ytimg.com/vi/{rec['videoId']}/hqdefault.jpg", timeout=30) as r:
        live = Image.open(io.BytesIO(r.read()))
    w = live.height * 9 / 16
    live = live.crop((round((live.width - w) / 2), 0, round((live.width + w) / 2), live.height))
    a, b = (im.convert("L").resize((36, 64), Image.LANCZOS) for im in (live, Image.open(thumb)))
    diff = ImageStat.Stat(ImageChops.difference(a, b)).mean[0]
    same = diff <= THUMB_MATCH
    print(f"{name}: {'match' if same else 'different'} (grey difference {diff:.1f}, limit {THUMB_MATCH:g})")
    return same


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("cmd", choices=["auth", "check", "meta", "upload", "pending", "thumbnail", "checkthumb"])
    ap.add_argument("names", nargs="*")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--publish-at", help="upload: scheduled publish time, RFC 3339 UTC (the video stays private until then)")
    ap.add_argument("--no-browser", action="store_true", help="auth: print the consent URL instead of opening it")
    a = ap.parse_args()
    try:
        if a.cmd == "auth":
            credentials(interactive=True)
            print(f"authorised; token saved to {TOKEN}")
        elif a.cmd == "check":
            credentials()
            age = token_age_days()
            left = TOKEN_DAYS - age if age is not None else None
            msg = f"token ok, authorised {age:.1f} days ago" if age is not None else "token ok"
            if left is not None and left < 1:
                msg += f"; WARNING: expires within a day, run `python scripts/youtube_upload.py auth --no-browser`"
            print(msg)
        elif a.cmd == "meta":
            for n in a.names or finished_not_uploaded():
                print(f"{meta_path(n)}:\n{json.dumps(load_meta(n), indent=2, ensure_ascii=False)}")
        elif a.cmd == "thumbnail":
            for n in a.names or ap.error("thumbnail needs a name"):
                set_thumbnail(n, a.dry_run)
        elif a.cmd == "checkthumb":
            if not all([check_thumbnail(n) for n in a.names or ap.error("checkthumb needs a name")]):
                sys.exit(1)
        else:
            names = a.names if a.cmd == "upload" else finished_not_uploaded()
            if not names:
                print("nothing to upload")
            if not a.dry_run and names:
                credentials()  # fail fast, before reading any video
            if a.publish_at and (a.cmd != "upload" or len(names) != 1):
                sys.exit("--publish-at needs `upload` with exactly one name")
            if a.publish_at and dt.datetime.fromisoformat(a.publish_at.replace("Z", "+00:00")) <= dt.datetime.now(dt.timezone.utc):
                sys.exit("--publish-at must be in the future")
            with contextlib.nullcontext() if a.dry_run or not names else upload_lock():
                for n in names:
                    upload(n, a.dry_run, a.publish_at)
    except NotAuthorised as e:
        print(f"{e}: run `python scripts/youtube_upload.py auth --no-browser` and open the link in Chrome",
              file=sys.stderr)
        sys.exit(2)
    except Refused as e:
        print(f"refused: {e}", file=sys.stderr)
        sys.exit(3)


if __name__ == "__main__":
    main()
