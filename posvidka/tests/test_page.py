"""python3 posvidka/tests/test_page.py  (needs: pip install playwright)"""
import json, pathlib, subprocess, sys
from playwright.sync_api import sync_playwright
here = pathlib.Path(__file__).parent.parent
built = (here / "index.html").read_text("utf-8")
subprocess.run([sys.executable, here / "build.py"], check=True)
assert (here / "index.html").read_text("utf-8") == built, "index.html is older than rules.json or template.html: run build.py"
R = json.loads((here / "rules.json").read_text("utf-8"))
def pairs(x):
    if isinstance(x, dict):
        for k, v in x.items():
            if k in ("n", "how", "who", "b", "visa", "last", "trap", "t", "d"): assert len(v) == 2 and all(v), v
            pairs(v)
    elif isinstance(x, list): [pairs(v) for v in x]
pairs(R)
url = (here / "index.html").as_uri()
# last day of the stay or card: last day to file, 15 working days (Monday to Friday) earlier
FILE = {"2027-01-29": "8 January 2027", "2027-01-30": "8 January 2027", "2027-01-31": "8 January 2027", "2027-02-01": "11 January 2027",
        "2027-03-31": "10 March 2027", "2027-05-03": "12 April 2027", "2028-02-29": "8 February 2028", "2028-03-21": "29 February 2028", "2027-12-31": "10 December 2027"}
with sync_playwright() as p:
    b = p.chromium.launch(); errors = []
    def page(when="2027-01-02T08:00:00Z", query="?l=en", width=360, **kw):
        c = b.new_context(viewport={"width": width, "height": 800}, **kw); g = c.new_page(); g.on("pageerror", lambda e: errors.append(str(e)))
        g.on("request", lambda r: errors.append("request " + r.url) if r.url.startswith("http") else None)
        g.clock.set_fixed_time(when); g.goto(url + query); return g
    wide = "document.documentElement.scrollWidth"
    for lang in ("uk", "en"):
        i = lang == "en"
        for width in (360, 390, 1280):
            g = page(query="?l=" + lang, width=width)
            assert g.locator("#list li").count() == len(R["common"]) and g.evaluate(wide) <= width
            for k, v in R["groups"].items():
                g.click(f"[data-g={k}]")
                assert g.locator("#list h3").all_text_contents() == [x["n"][i] for x in v["papers"] + R["common"]], k
                assert v["b"][i] in g.text_content("#about") and g.evaluate(wide) <= width, k
                assert g.locator("#print tr").count() == len(v["papers"]) + len(R["common"]) and g.url.endswith("#" + k)
            g.click("[data-g=other]"); assert g.locator("#about dl").count() == 0 and "#" not in g.url      # a second tap takes the choice back
            assert not g.evaluate("localStorage.length + sessionStorage.length + document.cookie.length")
            g.context.close()
    for last, want in FILE.items():
        g = page("2026-12-01T08:00:00Z"); g.fill("#d1", last); g.fill("#d2", last)
        assert want in g.text_content("#o1 .d") and want in g.text_content("#o2 .d"), (last, g.text_content("#o1"), g.text_content("#o2"))
        g.context.close()
    def says(field, last, text, when="2027-01-20T08:00:00Z"):
        g = page(when); g.fill(field, last); got = g.text_content("#o" + field[-1]); assert text in got, (last, got); g.context.close()
    says("#d1", "2027-01-19", "has passed"); says("#d2", "2027-01-19", "seven days")
    says("#d1", "2027-01-29", "three working days"); says("#d2", "2027-01-29", "Now only"); says("#d2", "2027-01-20", "Now only"); says("#d2", "2027-01-30", "weekend")
    says("#d1", "2027-02-20", "Start today"); says("#d1", "2027-06-30", "a month earlier")
    says("#d1", "2027-02-10", "File no later"); says("#d1", "2027-02-09", "was")                            # the deadline is today; it was yesterday
    says("#d1", "2027-01-20", "was", "2027-01-20T21:59:00Z"); says("#d1", "2027-01-20", "has passed", "2027-01-20T22:01:00Z")   # midnight in Kyiv
    g = page(query="?l=en#church"); assert "approval" in g.text_content("#list").lower()                     # a shared link opens its reason
    g.locator("#list .show").first.click(); assert g.text_content("#bu") == R["groups"]["church"]["papers"][0]["n"][0]
    g.keyboard.press("Escape"); assert not g.evaluate("document.getElementById('big').open")
    g.click("#lang"); assert g.evaluate("document.documentElement.lang") == "uk" and "Погодження" in g.text_content("#list")
    g.context.close()
    for loc, want in (("uk-UA", "uk"), ("en-US", "en"), ("zh-CN", "en")):
        g = page(query="", locale=loc); assert g.evaluate("document.documentElement.lang") == want; g.context.close()
    for when, hidden in (("2027-02-16T08:00:00Z", True), ("2027-02-17T08:00:00Z", False)):
        g = page(when); assert g.evaluate("document.getElementById('old').hidden") == hidden, when; g.context.close()
    assert not errors, errors
    b.close()
print("posvidka: all good")
