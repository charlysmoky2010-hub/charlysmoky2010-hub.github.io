"""Offline regression checks for the Atlas, Ebruli and Ebru Kafe links."""
import json
import subprocess
import unittest
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

ATLAS = Path(__file__).resolve().parent
HOMES = {"en": "index.html", "de": "de.html", "tr": "tr.html"}
PORTFOLIO = "ebruli-artist-portfolio.html"
KAFE = "ebru-kafe.html"
STATUS = "intake-status.html"
ARCHIVE = ATLAS.parent / "projects" / "ebruli"


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.tags = []
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))

    def values(self, tag, key):
        return [attrs[key] for name, attrs in self.tags if name == tag and key in attrs]


class ConnectedPages(unittest.TestCase):
    def test_browser_modules_parse(self):
        for name in ["atlas-future.js", "atlas-locale.js", "coop.js"]:
            with self.subTest(script=name):
                subprocess.run(["node", "--check", str(ATLAS / name)], check=True)

    def test_interactive_guide(self):
        for lang, name in HOMES.items():
            with self.subTest(lang=lang):
                page = Page(ATLAS / name)
                self.assertIn("./atlas-future.js", page.values("script", "src"))
                subprocess.run(
                    ["node", str(ATLAS / "atlas-guide-tests.cjs")],
                    input=json.dumps([attrs for _, attrs in page.tags]),
                    text=True, check=True,
                )

    def test_merge_and_local_targets(self):
        for name in ["README.md", "anatolian-atlas/COOPERATIVE_OS.md"]:
            text = (ATLAS.parent / name).read_text(encoding="utf-8")
            self.assertNotRegex(text, r"(?m)^(?:<{7}|={7}|>{7})")
        for name in [*HOMES.values(), PORTFOLIO, KAFE, STATUS, "crafts.html",
                     "support.html", "cooperative.html", "kooperative.html"]:
            with self.subTest(page=name):
                source = ATLAS / name
                self.assertNotRegex(source.read_text(encoding="utf-8"), r"(?m)^(?:<{7}|={7}|>{7})")
                page = Page(source)
                for target in page.values("a", "href") + page.values("img", "src") + page.values("script", "src"):
                    link = urlsplit(target)
                    if link.netloc or link.scheme or not link.path:
                        continue
                    dest = ATLAS / link.path
                    if dest.is_dir():
                        dest = dest / "index.html"
                    self.assertTrue(dest.is_file(), f"{name} -> {target}")

    def test_home_routes(self):
        for lang, name in HOMES.items():
            with self.subTest(lang=lang):
                page = Page(ATLAS / name)
                self.assertEqual(page.values("html", "lang"), [lang])
                self.assertIn("object-stage", page.values("canvas", "id"))
                links = page.values("a", "href")
                suffix = "" if lang == "tr" else "-" + lang
                for target in ["heritage-register", "fieldwork-protocol", "open-lab"]:
                    self.assertIn(target + suffix + ".html", links)
                for target in [KAFE, PORTFOLIO, STATUS, "crafts.html", "support.html",
                               "field-capture.html", "evidence-register.html"]:
                    matches = [urlsplit(href) for href in links if urlsplit(href).path == target]
                    self.assertTrue(matches, target)
                    for link in matches:
                        self.assertEqual(parse_qs(link.query).get("lang"), [lang], target)

    def test_portfolio(self):
        page = Page(ATLAS / PORTFOLIO)
        photos = page.values("img", "src")
        self.assertEqual(len(set(photos)), 6)
        for src in photos:
            self.assertTrue(src.startswith("../assets/ebru-2026/"))
            with (ATLAS / src).open("rb") as photo:
                self.assertEqual(photo.read(12)[8:], b"WEBP")
        self.assertIn(KAFE, [urlsplit(h).path for h in page.values("a", "href")])

    def test_paused_routes(self):
        release = json.loads((ATLAS / "ink-water-release.json").read_text(encoding="utf-8"))
        self.assertEqual(release["state"], "prelaunch")
        self.assertIsNone(release["checkout_url"])
        self.assertIs(release["owner_release_approved"], False)
        for name in [KAFE, PORTFOLIO, STATUS, "support.html"]:
            self.assertFalse(any(tag == "form" for tag, _ in Page(ATLAS / name).tags), name)
        for path in [ATLAS / f for f in HOMES.values()] + [ARCHIVE / "index.html"]:
            for href in Page(path).values("a", "href"):
                self.assertNotIn(urlsplit(href).hostname, {"buy.stripe.com", "book.stripe.com", "ko-fi.com"})
        for name in ["cooperative.html", "kooperative.html"]:
            page = Page(ATLAS / name)
            self.assertTrue(any(a.get("id") == "guest-form" and "hidden" in a for _, a in page.tags))
            self.assertNotIn("application-form", page.values("form", "id"))


    def test_interactive_multilingual_worksheet(self):
        path = ATLAS / "free-wave-exercise.html"
        page = Page(path)
        self.assertEqual(len(page.values("canvas", "aria-labelledby")), 4)
        self.assertEqual(set(page.values("a", "data-lang")), {"en", "de", "tr"})
        self.assertNotIn("form", [tag for tag, _ in page.tags])
        subprocess.run(["node", "-e", r"""
const assert = require("node:assert/strict");
const fs = require("node:fs"), vm = require("node:vm");
const html = fs.readFileSync(process.argv[1], "utf8");
const script = html.match(/<script>([\s\S]+?)<\/script>/)[1];
assert.ok(!/\b(?:fetch|localStorage|sessionStorage|XMLHttpRequest)\b/.test(script));
function run(lang) {
 const node = (dataset={}) => ({dataset,disabled:false,textContent:"",attrs:{},events:{},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,v){this.events[k]=v}});
 const keys = [...html.matchAll(/data-i18n="([^"]+)"/g)].map(m=>m[1]);
 const translated=keys.map(i18n=>node({i18n}));
 const links=["en","de","tr"].map(lang=>node({lang}));
 const ids = Object.fromEntries(["nav-product","footer-product","undo","clear","drawing-status","ink","print"].map(id=>[id,node()]));
 ids.ink.value="#365e66";
 const boards=Array.from({length:4},()=>{const c=node();let marks=0;const ctx={beginPath(){},arc(){},fill(){marks++},moveTo(){},lineTo(){},stroke(){marks++},clearRect(){marks=0}};return Object.assign(c,{width:600,height:200,getContext:()=>ctx,getBoundingClientRect:()=>({left:0,top:0,width:300,height:100}),setPointerCapture(){},marks:()=>marks})});
 const brand=node();const doc={documentElement:{},title:"",getElementById:id=>ids[id],querySelector:()=>brand,querySelectorAll:s=>s==="[data-i18n]"?translated:s==="[data-lang]"?links:boards};
 let prints=0;
 vm.runInNewContext(script,{document:doc,location:{search:"?lang="+lang},URLSearchParams,window:{confirm:()=>true,print:()=>prints++}});
 assert.equal(doc.documentElement.lang,lang);
 assert.equal(links.filter(l=>l.attrs["aria-current"]==="true").length,1);
 if(lang!=="en")assert.ok(translated.every(n=>n.textContent.length>0),"all translation keys must be covered");
 assert.equal(ids["nav-product"].href,"ink-water.html"+(lang==="en"?"":"#"+lang));
 function draw(b,id){const e={button:0,pointerId:id,clientX:10,clientY:20,preventDefault(){}};b.events.pointerdown(e);b.events.pointermove({...e,clientX:30});b.events.pointerup(e)}
 assert.equal(ids.undo.disabled,true);
 draw(boards[0],1); draw(boards[1],2);
 assert.ok(boards[0].marks()>0&&boards[1].marks()>0);
 ids.undo.events.click();assert.equal(boards[1].marks(),0);assert.ok(boards[0].marks()>0);
 ids.clear.events.click();assert.equal(boards[0].marks(),0);assert.equal(ids.undo.disabled,true);
 ids.print.events.click();assert.equal(prints,1);
}
for (const lang of ["en","de","tr"]) run(lang);
console.log("EN/DE/TR translations, four drawing boards, undo, clear and print handler verified.");
""", str(path)], check=True)


if __name__ == "__main__":
    unittest.main()
