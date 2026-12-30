"""Do the blackout pages open when the internet is gone, or so slow that nothing arrives? Opens each page once, takes the site away, opens it again.
Needs: pip install playwright. Optional: a folder for screenshots."""
import functools, http.server, json, pathlib, re, sys, threading, time
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
SHOTS = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
PAGES = re.findall(r"^  '(/[^']+/)':", (ROOT / "sw.js").read_text("utf-8"), re.M)
SCRIPTS = [m[1] for m in re.finditer(r"^  '(/[^']+/)': \[.*'\1[\w-]+\.js'", (ROOT / "sw.js").read_text("utf-8"), re.M)]   # pages with a script file of their own
MANY = re.findall(r"^  '(/[^']+/)': \[.*\.js'", (ROOT / "sw.js").read_text("utf-8"), re.M)   # pages that load more scripts than the shared ones
mode = {"now": "on"}; fails = []; second = {}   # second: an address -> how often it was asked; its second request (the one for the saved copy) fails

class Site(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        if mode["now"] == "off": self.close_connection = True; self.connection.close(); return
        if mode["now"] == "slow": time.sleep(12)
        if self.path in second:
            second[self.path] += 1
            if second[self.path] == 2: self.send_error(500); return
        try: super().do_GET()
        except (BrokenPipeError, ConnectionResetError): pass
    def finish(self):
        try: super().finish()
        except (OSError, ValueError): pass
class Server(http.server.ThreadingHTTPServer):
    daemon_threads = True
    def handle_error(self, *a): pass

def ok(name, cond, extra=""):
    print(("ok   " if cond else "FAIL ") + name, "" if cond else extra)
    if not cond: fails.append(name)

srv = Server(("127.0.0.1", 0), functools.partial(Site, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
SITE = f"http://localhost:{srv.server_port}"
midnight = lambda n: str(int(time.time()) // 86400 * 86400 + n * 86400)

with sync_playwright() as p:
    b = p.chromium.launch()
    ok("pages listed in sw.js", len(PAGES) == 14 and '/shliakh/' in PAGES, str(PAGES))
    for path in PAGES:
        mode["now"] = "on"; errs = []
        c = b.new_context(viewport={"width": 390, "height": 844}, locale="uk-UA", timezone_id="UTC"); g = c.new_page(); g.on("pageerror", lambda e: errs.append(str(e)))
        net = {"up": True}
        # a made-up schedule, the same for every group and day: no power from 00:00 to 04:00
        day = {f"GPV{a}.{n}": {str(h): "no" if h < 5 else "yes" for h in range(1, 25)} for a in range(1, 7) for n in (1, 2)}
        kyiv = lambda: json.dumps({"lastUpdated": "2026-12-26T19:25:45.348Z", "fact": {"data": {str(int(midnight(n)) - 7200): day for n in (0, 1, 2)}}})
        c.route("**/raw.githubusercontent.com/**", lambda r: r.fulfill(body=kyiv(), headers={"access-control-allow-origin": "*"}) if net["up"] else r.abort())
        g.goto(SITE + path); g.wait_for_selector("#offline:not([hidden])", timeout=30000)
        ok(path + " says it is saved", "збережено" in g.inner_text("#offline") or "saved" in g.inner_text("#offline") or "保存" in g.inner_text("#offline"), g.inner_text("#offline"))
        ok(path + " keeps to its own folder", g.evaluate("navigator.serviceWorker.getRegistrations().then(r=>r.map(x=>new URL(x.scope).pathname).join())") == path)
        if path == "/den/": g.select_option("#grp", "4.2"); g.wait_for_function("document.querySelector('#src').innerText.includes('4.2')"); before = g.evaluate("JSON.parse(localStorage['light-day']).off.join()")
        whole = len(g.inner_text("body"))
        if SHOTS: g.screenshot(path=SHOTS / (path.strip("/").replace("/", "-") + "-saved.png"), full_page=True)
        for m, limit in (("off", 3), ("slow", 7)):
            mode["now"] = m; net["up"] = False; t = time.time(); g.goto(SITE + path + ("" if (ROOT / path.strip("/") / "en").is_dir() or path.endswith("/en/") else "?l=en")); took = time.time() - t
            g.wait_for_selector("#offline:not([hidden])", timeout=8000); g.wait_for_timeout(300)
            ok(f"{path} opens with the internet {m} ({took:.1f} s)", took < limit and len(g.inner_text("body")) > whole * .6, str(took))
            ok(f"{path} {m}: says it is a copy", re.search("copy saved on|копія, збережена", g.inner_text("#offline")) and "…" not in g.inner_text("#offline"), g.inner_text("#offline"))
            ok(f"{path} {m}: the shared scripts are there", g.locator(".report a").count() == 2)
            if path == "/den/":
                g.wait_for_function("document.querySelector('#src').innerText.includes('saved on')", timeout=8000)
                ok(f"{path} {m}: the last schedule is still used", g.evaluate("JSON.parse(localStorage['light-day']).off.join()") == before and "true" in before)
            if SHOTS: g.screenshot(path=SHOTS / (path.strip("/").replace("/", "-") + f"-{m}.png"))
        if path == "/susidy/":
            mode["now"] = "off"; ok(path + " PDFs are saved", g.evaluate("Promise.all(['arkushi.pdf','sheets.pdf'].map(f=>fetch(f).then(r=>r.blob()).then(x=>x.size))).then(a=>Math.min(...a))") > 50000)
        if path in MANY: g.wait_for_timeout(10000)   # the slow requests above must end first: a browser opens only six at a time
        mode["now"] = "on"; net["up"] = True; g.goto(SITE + path); g.wait_for_selector("#offline:not([hidden])"); ok(path + " back online: a new page, not the copy", not re.search("copy saved|копія, збережена", g.inner_text("#offline")), g.inner_text("#offline"))
        ok(path + " no script errors", not errs, str(errs)); c.close()
    # A page never says that it is saved when a script it needs is missing, and it is saved the next time.
    for path in SCRIPTS:
        own = re.search(r"'(" + re.escape(path) + r"[\w-]+\.js)'", (ROOT / "sw.js").read_text("utf-8"))[1]
        second.clear(); second[own] = 0; mode["now"] = "on"
        c = b.new_context(locale="uk-UA"); g = c.new_page(); errs = []; g.on("pageerror", lambda e: errs.append(str(e)))
        g.goto(SITE + path); g.wait_for_timeout(2500)
        ok(f"{path} without {own}: doesn't promise a copy", g.locator("#offline").is_hidden() and second[own] >= 2, g.locator("#offline").inner_text() + str(second))
        g.goto(SITE + path); g.wait_for_selector("#offline:not([hidden])", timeout=15000); whole = len(g.inner_text("body"))
        mode["now"] = "off"; g.goto(SITE + path); g.wait_for_timeout(300)
        ok(f"{path} saved the next time: opens whole without internet", len(g.inner_text("body")) > whole * .8 and not errs, str(errs)); c.close()
    second.clear(); mode["now"] = "on"
    # Hours that somebody typed by hand stay when a new schedule arrives, until they ask for it.
    c = b.new_context(viewport={"width": 390, "height": 844}, locale="uk-UA", timezone_id="UTC"); g = c.new_page()
    c.route("**/raw.githubusercontent.com/**", lambda r: r.fulfill(body=kyiv(), headers={"access-control-allow-origin": "*"}))
    off = lambda: g.evaluate("JSON.parse(localStorage['light-day']).off.join()")
    g.goto(SITE + "/den/"); g.select_option("#grp", "4.2"); g.wait_for_function("document.querySelector('#src').innerText.includes('4.2')"); plan = off()
    g.click("#w7"); mine = off(); ok("/den/ an hour typed by hand", mine != plan and g.locator("#regrid").is_visible())
    g.evaluate("dispatchEvent(new Event('online'))"); g.wait_for_timeout(800); ok("/den/ …stays when the internet comes back", off() == mine)
    g.reload(); g.wait_for_timeout(800); ok("/den/ …and after opening the page again", off() == mine and "ввели ви" in g.inner_text("#src"), g.inner_text("#src"))
    g.click("#regrid"); ok("/den/ …until the reader asks for the schedule", off() == plan and g.locator("#regrid").is_hidden() and "4.2" in g.inner_text("#src"), g.inner_text("#src")); c.close()
    # the rest of the site is left alone
    c = b.new_context(); g = c.new_page(); g.goto(SITE + "/dopomoha/"); g.wait_for_timeout(500)
    ok("/dopomoha/ still stores nothing", g.evaluate("Promise.all([caches.keys(),navigator.serviceWorker.getRegistrations()]).then(a=>a[0].length+a[1].length)") == 0)
    b.close()
print("\nFAILED: " + ", ".join(fails) if fails else "\nAll passed"); sys.exit(bool(fails))
