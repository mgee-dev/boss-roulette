"""Audit local images and optionally all original image URLs."""
import argparse
import hashlib
import io
import json
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import urldefrag
from urllib.request import Request, urlopen
import sys
import time

try:
    from PIL import Image
except ImportError:
    sys.exit("Install the audit dependency with python3 -m pip install Pillow")

ROOT = Path(__file__).resolve().parents[1]
FORMATS = {".webp": "WEBP", ".png": "PNG", ".jpg": "JPEG", ".jpeg": "JPEG", ".gif": "GIF", ".avif": "AVIF"}


def read_json(path):
    return json.loads((ROOT / path).read_text(encoding="utf8"))


def verify_file(boss):
    path = (ROOT / boss["image"]).resolve()
    if not path.is_relative_to(ROOT / "assets" / "bosses"):
        raise ValueError("path outside boss assets")
    with Image.open(path) as image:
        if image.format != FORMATS.get(path.suffix.lower()):
            raise ValueError("file extension and image format disagree")
        image.verify()
    with Image.open(path) as image:
        pixels = image.convert("RGBA")
        return hashlib.sha256(str(pixels.size).encode() + pixels.tobytes()).hexdigest()


def open_source(request):
    for attempt in range(3):
        try:
            return urlopen(request, timeout=20)
        except HTTPError as error:
            if error.code not in {502, 503, 504} or attempt == 2:
                raise
            error.close()
            time.sleep(1 + attempt)


def verify_url(source):
    url, is_video_frame = source
    try:
        request = Request(url, headers={"User-Agent": "Mozilla/5.0 (Boss Roulette image audit)"})
        if is_video_frame:
            request.add_header("Range", "bytes=0-63")
            with open_source(request) as response:
                if response.read(12)[4:8] != b"ftyp":
                    raise ValueError("invalid source MP4 header")
            return None
        with open_source(request) as response:
            raw = response.read(32 * 1024 * 1024 + 1)
        if len(raw) > 32 * 1024 * 1024:
            raise ValueError("original exceeds 32 MiB audit limit")
        with Image.open(io.BytesIO(raw)) as image:
            image.verify()
            if image.format not in FORMATS.values():
                raise ValueError("unsupported original format")
        return None
    except Exception as error:
        return f"{url}: {error}"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--online", action="store_true")
    options = parser.parse_args()
    bosses = [b for g in read_json("data/games.json") for b in read_json(g["file"])]
    fingerprints, urls, errors = {}, set(), []
    for boss in bosses:
        if boss.get("imageSource"):
            url = boss["imageSource"]
            base, fragment = urldefrag(url)
            is_video_frame = fragment.startswith("t=") and (
                base == boss.get("originalMedia") or base.lower().endswith(".mp4")
            )
            urls.add((url, is_video_frame))
        if not boss.get("image"):
            if boss["imageVerified"]:
                errors.append(boss["id"] + ": missing verified image")
            continue
        try:
            digest = verify_file(boss)
            if digest in fingerprints:
                errors.append(f'Duplicate pixels: {boss["id"]} and {fingerprints[digest]}')
            fingerprints[digest] = boss["id"]
        except Exception as error:
            errors.append(f'{boss["id"]}: {error}')
    if options.online:
        with ThreadPoolExecutor(max_workers=6) as executor:
            errors.extend(result for result in executor.map(verify_url, urls) if result)
    for error in errors:
        print(error, file=sys.stderr)
    print(f"{len(fingerprints)} distinct decoded images, {sum(not b['imageVerified'] for b in bosses)} pending, {len(errors)} errors.")
    return bool(errors)


if __name__ == "__main__":
    sys.exit(main())
