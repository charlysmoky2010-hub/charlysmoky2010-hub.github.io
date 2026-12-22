// Exercise the shipped guide against controls extracted from each home page.
// No browser or network is needed. The 3D renderer is outside this test.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function element(attrs = {}) {
  const handlers = {};
  return {
    attrs,
    value: attrs.value,
    dataset: { object: attrs["data-object"], collection: attrs["data-collection"], purpose: attrs["data-purpose"] },
    classList: new Set(),
    addEventListener(type, listener) { handlers[type] = listener; },
    fire(type) { handlers[type]({ target: this }); },
    setAttribute(key, value) { attrs[key] = value; },
    replaceChildren(...items) { this.children = items; },
    scrollIntoView() {},
  };
}
const nodes = JSON.parse(fs.readFileSync(0, "utf8")).map(element);
const byId = id => nodes.find(n => n.attrs.id === id);
const all = attribute => nodes.filter(n => Object.hasOwn(n.attrs, attribute));
const document = {
  documentElement: { lang: all("lang")[0].attrs.lang },
  querySelector: selector => selector.startsWith("#") ? byId(selector.slice(1)) : null,
  querySelectorAll: selector => all(selector.slice(1, -1)),
  createElement: () => element(),
};
const window = { matchMedia: () => ({ matches: true }) };
const source = fs.readFileSync(path.join(__dirname, "atlas-future.js"), "utf8");
vm.runInNewContext(source, { document, window }, {
  filename: "atlas-future.js",
  importModuleDynamically: async () => { throw new Error("Offline test"); },
});

const buttons = all("data-object");
const cards = all("data-collection");
const results = () => byId("result-list").children.map(item => item.textContent);
const titles = new Set();
for (const key of ["ebru", "telkari", "textile", "iznik"]) {
  const pair = buttons.filter(n => n.dataset.object === key);
  assert.equal(pair.length, 2);
  pair[1].fire("click");
  assert.deepEqual(buttons.filter(n => n.attrs["aria-pressed"] === "true"), pair);
  assert.deepEqual(cards.filter(n => n.attrs["aria-current"] === "true").map(n => n.dataset.collection), [key]);
  assert.equal(results().length, 5);
  assert.ok(results().every(Boolean));
  titles.add(byId("result-name").textContent);
}
assert.equal(titles.size, 4);
cards.find(n => n.dataset.collection === "ebru").fire("click");
assert.match(byId("result-name").textContent, /Ebru/);
const initial = results();
all("data-purpose").find(n => n.dataset.purpose === "trade").fire("click");
assert.notEqual(results()[3], initial[3]);
byId("destination").value = "world";
byId("destination").fire("change");
assert.notEqual(results()[4], initial[4]);
const check = all("data-self-check")[0];
for (const checked of [true, false]) {
  check.checked = checked;
  check.fire("change");
  assert.ok(byId("personal-grade").textContent.startsWith((checked ? "1" : "0") + " / 3"));
}
setImmediate(() => assert.ok(byId("viewer").classList.has("fallback")));
