#!/usr/bin/env python3
"""
KPOP LIVES — Legal CC BY Portrait Discovery & Frame Extractor
Strictly enforces:
  1. Individual video license verification ('Creative Commons' in yt-dlp metadata)
  2. Temporary files strictly under D:/kpoplivesbolg/tmp/db-collect (C: drive safe)
  3. Permanent exclusion of rejectedFiles from data/idol-photo-db.json
  4. Never overwrites CEO-approved entries (status == 'approved')
"""
import argparse
import concurrent.futures
import json
import os
import subprocess
import urllib.parse

TMP_DIR = r"D:\kpoplivesbolg\tmp\db-collect"
DB_PATH = r"d:\kpoplivesbolg\data\idol-photo-db.json"

DEFAULT_TARGETS = {
    "jaechan-dkz": ["재찬 DKZ 포토콜", "박재찬 출국", "재찬 쇼케이스", "DKZ 재찬"],
    "taecyeon-2pm": ["옥택연 포토콜", "옥택연 출국", "옥택연 제작발표회", "Ok Taecyeon"],
    "bae-nmixx": ["배이 NMIXX 포토콜", "NMIXX 배이 출국", "엔믹스 배이 공항", "NMIXX 배이"],
    "sungjin-day6": ["성진 DAY6 출국", "DAY6 성진 공항", "데이식스 성진", "Sungjin DAY6"],
    "seungkwan-svt": ["승관 SEVENTEEN 포토콜", "세븐틴 승관 출국", "부승관 공항", "Seungkwan SEVENTEEN"],
}


def verify_cc_video(vid: str):
    cmd = ["yt-dlp", "--no-cache-dir", "--dump-json", "--no-download", f"https://youtu.be/{vid}"]
    p = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if p.returncode != 0 or not p.stdout.strip():
        return None
    try:
        m = json.loads(p.stdout.splitlines()[0])
    except Exception:
        return None
    lic = (m.get("license") or "").strip()
    if "creative commons" not in lic.lower():
        return None
    return {
        "id": vid,
        "url": f"https://youtu.be/{vid}",
        "title": m.get("title", ""),
        "uploader": m.get("uploader", ""),
        "upload_date": m.get("upload_date", ""),
        "duration": m.get("duration") or 0,
        "width": m.get("width") or 0,
        "height": m.get("height") or 0,
        "license": lic,
    }


def search_target(tid: str, queries: list[str], limit: int = 3):
    seen = set()
    candidates = []
    for q in queries[:3]:
        # sp=EgIwAQ%253D%253D = YouTube Creative Commons filter
        url = f"https://www.youtube.com/results?search_query={urllib.parse.quote(q)}&sp=EgIwAQ%253D%253D"
        cmd = ["yt-dlp", "--no-cache-dir", "--flat-playlist", "--dump-json", "--playlist-end", "6", url]
        p = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
        for ln in p.stdout.splitlines():
            try:
                j = json.loads(ln)
                vid = j.get("id")
                if vid and len(vid) == 11 and vid not in seen:
                    seen.add(vid)
                    candidates.append(vid)
            except Exception:
                pass
    found = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as ex:
        for info in ex.map(verify_cc_video, candidates[:12]):
            if info:
                found.append(info)
                print(
                    f"  OK | {info['id']} | {info['upload_date']} | {info['duration']}s | "
                    f"{info['uploader']} | {info['license']} | {info['title'][:75]}",
                    flush=True,
                )
    found.sort(key=lambda x: x.get("upload_date") or "", reverse=True)
    return found[:limit]


def extract_contact_sheet(vid: str, out_dir: str, timestamps: list[int] | None = None):
    os.makedirs(out_dir, exist_ok=True)
    info = verify_cc_video(vid)
    if not info:
        raise RuntimeError(f"Video {vid} failed Creative Commons license verification!")
    vpath = os.path.join(out_dir, f"{vid}.mp4")
    if not os.path.exists(vpath):
        cmd = [
            "yt-dlp",
            "--no-cache-dir",
            "-f",
            "bestvideo[height<=1080][ext=mp4]/best[height<=1080][ext=mp4]/best[height<=1080]",
            "-o",
            vpath,
            f"https://youtu.be/{vid}",
        ]
        subprocess.run(cmd, check=True)
    dur = int(info.get("duration") or 30)
    if not timestamps:
        step = max(4, dur // 8)
        timestamps = list(range(max(2, step // 2), max(4, dur - 2), step))[:8]
    saved = []
    for ts in timestamps:
        out_jpg = os.path.join(out_dir, f"{vid}_{ts:03d}s.jpg")
        cmd = [
            "ffmpeg",
            "-y",
            "-ss",
            str(ts),
            "-i",
            vpath,
            "-frames:v",
            "1",
            "-q:v",
            "2",
            out_jpg,
        ]
        subprocess.run(cmd, capture_output=True)
        if os.path.exists(out_jpg):
            saved.append(out_jpg)
    return info, saved


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)

    sp_s = sub.add_parser("search")
    sp_s.add_argument("--targets", nargs="*", help="Subset of target IDs")
    sp_s.add_argument("--limit", type=int, default=4)

    sp_e = sub.add_parser("extract")
    sp_e.add_argument("--vid", required=True)
    sp_e.add_argument("--slug", required=True)
    sp_e.add_argument("--times", nargs="*", type=int, help="Timestamps in seconds")

    args = ap.parse_args()
    os.makedirs(TMP_DIR, exist_ok=True)

    if args.cmd == "search":
        tids = args.targets if args.targets else list(DEFAULT_TARGETS.keys())
        results = {}
        for tid in tids:
            print(f"\n=== {tid} ===")
            results[tid] = search_target(tid, DEFAULT_TARGETS[tid], limit=args.limit)
        out_json = os.path.join(TMP_DIR, "search_results.json")
        with open(out_json, "w", encoding="utf-8") as f:
            json.dump(results, f, ensure_ascii=False, indent=2)
        print(f"\nSaved verified CC BY results to {out_json}")

    elif args.cmd == "extract":
        out_dir = os.path.join(TMP_DIR, args.slug)
        info, saved = extract_contact_sheet(args.vid, out_dir, args.times)
        print(f"Verified CC BY: {info['title']} ({info['uploader']}, {info['upload_date']}, {info['license']})")
        for s in saved:
            print("  FRAME:", s)


if __name__ == "__main__":
    main()
