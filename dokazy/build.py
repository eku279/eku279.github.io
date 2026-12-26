"""Puts rules.json into template.html and writes index.html."""
import json, pathlib
here = pathlib.Path(__file__).parent
rules = json.dumps(json.loads((here / "rules.json").read_text("utf-8")), ensure_ascii=False).replace("</", "<\\/")
(here / "index.html").write_text((here / "template.html").read_text("utf-8").replace("/*RULES*/", rules), "utf-8")
