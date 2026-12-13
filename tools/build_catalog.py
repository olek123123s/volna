#!/usr/bin/env python3
"""Refresh VOLNA's public SoundCloud track catalog with your own client_id."""

import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "catalog" / "tracks.json"
API_ROOT = "https://api-v2.soundcloud.com"
API_HOSTS = {"api-v2.soundcloud.com", "api.soundcloud.com"}
PAGE_LIMIT = 200
MAX_PAGES_PER_PROFILE = 250
PROFILES = [
    {"key": "Kizaru", "accounts": ["kizaru_hf"]},
    {"key": "Big Baby Tape", "accounts": ["bigbabytape", "tapeboss"]},
    {"key": "VILLIAN", "accounts": ["villian-132848026", "villianwhy", "romchik-338306888"]},
    {"key": "Aarne", "accounts": ["aarne-tracks", "aarne0", "aarnenba"]},
    {"key": "madk1d", "accounts": ["madk1d9"]},
    {"key": "Дора", "accounts": ["dora-452300416", "doradura"]},
    {"key": "Тёмный принц", "accounts": ["darkprinceee", "creepypastak1ng"]},
    {"key": "Скриптонит", "accounts": ["gruppaskryptonite"]},
    {"key": "ЛСП", "accounts": ["lspolegi"]},
    {"key": "Молчат Дома", "accounts": ["molchatdoma"]},
    {"key": "ssshhhiiittt!", "accounts": [
        "ssshhhiiittt-453782200",
        "ssshhhiiittttheband",
        "shiiiiiiiiiiiiiit",
    ]},
    {"key": "ПОШЛАЯ МОЛЛИ", "accounts": [
        "poshlaymolliii",
        "milana-milana-607220536",
    ]},
]
BAD_TITLE = re.compile(
    r"(?<!\w)(?:remix|rmx|slowed|reverb|speed.?up|nightcore|cover|кавер|"
    r"mash.?up|instrumental|karaoke|караоке|bootleg|parody|тик.?ток|edit|"
    r"reaction|интервью|подкаст|vlog|meme|shorts|версия)(?!\w)",
    re.IGNORECASE,
)


def api_json(url: str) -> dict:
    parsed = urllib.parse.urlsplit(url)
    if parsed.scheme != "https" or parsed.hostname not in API_HOSTS:
        raise ValueError(f"Refusing unexpected SoundCloud API URL: {url}")

    request = urllib.request.Request(
        url,
        headers={"Accept": "application/json", "User-Agent": "VOLNA catalog refresh"},
    )
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            return json.load(response)
    except urllib.error.HTTPError as error:
        raise RuntimeError(f"SoundCloud API returned HTTP {error.code} for {parsed.path}") from error


def api_url(path: str, params: dict[str, str]) -> str:
    return f"{API_ROOT}{path}?{urllib.parse.urlencode(params)}"


def resolve_account(account: str, client_id: str) -> dict:
    profile_url = f"https://soundcloud.com/{urllib.parse.quote(account, safe='-')}"
    user = api_json(api_url("/resolve", {"url": profile_url, "client_id": client_id}))
    if not isinstance(user, dict) or not user.get("id"):
        raise RuntimeError(f"SoundCloud profile did not resolve to a user: {profile_url}")
    return user


def fetch_account_tracks(user: dict, client_id: str) -> list[dict]:
    url = api_url(
        f"/users/{urllib.parse.quote(str(user['id']), safe=':')}/tracks",
        {
            "client_id": client_id,
            "limit": str(PAGE_LIMIT),
            "linked_partitioning": "true",
        },
    )
    tracks = []
    seen_pages = set()

    for _ in range(MAX_PAGES_PER_PROFILE):
        if url in seen_pages:
            raise RuntimeError(f"SoundCloud returned a repeated pagination URL for user {user['id']}")
        seen_pages.add(url)

        payload = api_json(url)
        if isinstance(payload, list):
            collection = payload
            next_href = None
        else:
            collection = payload.get("collection", [])
            next_href = payload.get("next_href")
        if not isinstance(collection, list):
            raise RuntimeError(f"Unexpected tracks response for SoundCloud user {user['id']}")
        tracks.extend(item for item in collection if isinstance(item, dict))

        if not next_href:
            return tracks
        next_url = urllib.parse.urljoin(API_ROOT, str(next_href))
        parsed_next = urllib.parse.urlsplit(next_url)
        if parsed_next.scheme != "https" or parsed_next.hostname not in API_HOSTS:
            raise RuntimeError("SoundCloud returned an unsafe pagination URL")

        query = urllib.parse.parse_qs(parsed_next.query)
        if not query.get("client_id"):
            query["client_id"] = [client_id]
            next_url = urllib.parse.urlunsplit((
                parsed_next.scheme,
                parsed_next.netloc,
                parsed_next.path,
                urllib.parse.urlencode(query, doseq=True),
                parsed_next.fragment,
            ))
        url = next_url

    raise RuntimeError(
        f"Stopped after {MAX_PAGES_PER_PROFILE} pages for user {user['id']} "
        "to avoid an unbounded catalog refresh"
    )


def normalize_track(item: dict, artist_key: str, fallback_artist: str) -> dict | None:
    permalink = item.get("permalink_url") or ""
    title = item.get("title") or ""
    if (
        not item.get("id")
        or item.get("policy") == "BLOCK"
        or item.get("streamable") is False
        or not permalink.startswith("https://soundcloud.com/")
        or BAD_TITLE.search(title)
    ):
        return None

    artwork = item.get("artwork_url") or ""
    artwork = re.sub(r"-large(\.[a-z0-9]+)$", r"-t500x500\1", artwork, flags=re.I)
    owner = item.get("user") or {}
    return {
        "id": str(item["id"]),
        "artistKey": artist_key,
        "artist": owner.get("username") or fallback_artist,
        "title": title or "Без названия",
        "url": permalink,
        "duration": round((item.get("duration") or 0) / 1000),
        "artwork": artwork,
        "plays": int(item.get("playback_count") or 0),
        "official": bool(owner.get("verified")),
    }


def main() -> int:
    client_id = os.environ.get("SC_CLIENT_ID", "").strip()
    if not client_id:
        print("Set SC_CLIENT_ID to your own SoundCloud API client_id first.", file=sys.stderr)
        return 2

    all_tracks = []
    seen_track_ids = set()
    for profile in PROFILES:
        group_tracks = 0
        for account in profile["accounts"]:
            user = resolve_account(account, client_id)
            tracks = fetch_account_tracks(user, client_id)
            account_tracks = 0
            for item in tracks:
                track_owner = item.get("user") or {}
                if track_owner.get("id") and str(track_owner["id"]) != str(user["id"]):
                    continue
                normalized = normalize_track(item, profile["key"], user.get("username") or account)
                if not normalized or normalized["id"] in seen_track_ids:
                    continue
                seen_track_ids.add(normalized["id"])
                all_tracks.append(normalized)
                account_tracks += 1
            group_tracks += account_tracks
            print(f'  {account}: {account_tracks}')
        print(f'{profile["key"]}: {group_tracks}')

    if not all_tracks:
        raise RuntimeError("No tracks were returned; leaving the existing catalog unchanged")

    all_tracks.sort(key=lambda item: (item["artistKey"], -item["plays"], item["title"].casefold()))
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(
        json.dumps({"source": "SoundCloud", "tracks": all_tracks}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"Wrote {len(all_tracks)} playable original tracks to {OUTPUT}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
