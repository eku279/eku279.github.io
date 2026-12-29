"""python3 dopomoha/tests/test_page.py  (needs: pip install playwright)"""
import pathlib
from playwright.sync_api import sync_playwright
url = (pathlib.Path(__file__).parent.parent / "index.html").as_uri()
with sync_playwright() as p:
    b = p.chromium.launch(); errors = []
    def page(when, query=""):
        g = b.new_page(viewport={"width": 360, "height": 800}); g.on("pageerror", lambda e: errors.append(str(e)))
        g.clock.set_fixed_time(when); g.goto(url + query); return g
    def tap(g, q, v): g.click(f"[data-q={q}][data-v={v}]")
    g = page("2026-12-26T10:00:00Z")
    assert g.locator(".card").count() == 0
    for q, vs in dict(fam=["preg", "baby", "tod", "school", "pens", "dis", "idp", "loss", "fallen"], heat=["wood"], job=["yes"], hard=["food", "bills", "meds", "law"]).items():
        for v in vs: tap(g, q, v)
    assert g.locator(".card").count() == 16
    tap(g, "hard", "care"); assert g.locator(".card a[href*=zuby-ochi]").count() == 1
    g.click('[data-c=a][data-d="1"]')
    for _ in range(3): g.click('[data-c=k][data-d="1"]')
    assert "21\u00a0150" in g.text_content(".sum")  # published example: two adults, three children
    assert "31 грудня" in g.inner_text(".dead")
    assert g.evaluate("document.documentElement.scrollWidth") <= 360
    g.click("#lang"); assert g.locator(".card").count() == 17 and "31 December" in g.inner_text(".dead")
    g = page("2027-03-10T10:00:00Z", "?l=en"); tap(g, "heat", "wood")
    assert "closed" in g.inner_text(".dead") and "Winter thousand" not in g.inner_text("#res") and g.is_visible("#old")
    g = page("2026-12-26T10:00:00Z", "#loss")
    assert g.locator(".card").first.inner_text().startswith("Гроші на похорон") and "Співчуваємо" in g.inner_text("#res")
    assert not errors, errors
    print("ok")
