#!/usr/bin/env python3
"""Checks what search engines and shared links read in every page that is in sitemap.xml. GitHub runs it after every change.

    python3 tools/check_meta.py

- the page names itself as the right address (canonical), and no two pages name the same one
- if it says where its other language is (hreflang), it names itself too, and the other page points back
- a title, a description, and a share picture that exists
- structured data (JSON-LD) can be read
"""
import html
import json
import pathlib
import re
import sys
from collections import Counter

ROOT = pathlib.Path(__file__).resolve().parent.parent
HOME = "https://eku279.github.io"
bad, own, langs = [], {}, {}
PLAIN = {"/privacy.html", "/privacy.uk.html"}   # nobody shares these: no picture and no canonical needed


def file(url):
    path = url.removeprefix(HOME).split("?")[0].split("#")[0]
    return ROOT / (path.strip("/") + ("/index.html" if path.endswith("/") else "")).lstrip("/")


for url in re.findall(r"<loc>([^<]+)</loc>", (ROOT / "sitemap.xml").read_text("utf-8")):
    url = html.unescape(url)
    f = file(url)
    if not f.exists():
        bad.append(f"{url}: in the sitemap, but there is no such page")
        continue
    head = f.read_text("utf-8").split("</head>")[0]
    tags = [{k: html.unescape(v) for k, v in re.findall(r'([\w:-]+)="([^"]*)"', t)} for t in re.findall(r"<(?:link|meta)\b[^>]*>", head)]
    get = lambda key, val, want: next((t.get(want, "") for t in tags if t.get(key) == val), "")   # noqa: E731,B023
    langs[url] = {t["hreflang"]: t["href"] for t in tags if t.get("rel") == "alternate" and "hreflang" in t}
    if not re.search(r"<title>[^<]+</title>", head):
        bad.append(f"{url}: no title")
    for data in re.findall(r'<script type="application/ld\+json">(.*?)</script>', head, re.S):
        try:
            json.loads(data)
        except ValueError as e:
            bad.append(f"{url}: structured data: {e}")
    if url.removeprefix(HOME) in PLAIN:
        continue
    own[url] = get("rel", "canonical", "href")
    if own[url] != url:
        bad.append(f"{url}: canonical is {own[url] or 'missing'}")
    if not get("name", "description", "content"):
        bad.append(f"{url}: no description")
    picture = get("property", "og:image", "content")
    if not picture or picture.startswith(HOME) and not file(picture).exists():
        bad.append(f"{url}: share picture {picture or 'missing'}")

bad += [f"{c}: {n} pages name this address as theirs" for c, n in Counter(own.values()).items() if c and n > 1]
for url, alt in langs.items():
    if alt and url not in alt.values():
        bad.append(f"{url}: hreflang doesn't name the page itself")
    bad += [f"{url}: {other} doesn't point back" for other in set(alt.values()) - {url} if url not in langs.get(other, {}).values()]
print("\n".join(bad[:40]) + (f"\n… and {len(bad) - 40} more" if len(bad) > 40 else "") if bad else f"{len(langs)} pages: all in order")
sys.exit(bool(bad))
