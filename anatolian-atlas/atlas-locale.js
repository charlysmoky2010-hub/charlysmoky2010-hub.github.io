// Share language selection across the studio, workshop, support and status pages.
function atlasLocale(render) {
  const languages = ["tr", "de", "en"];
  const buttons = document.querySelectorAll("button[data-lang]");
  const initial = new URLSearchParams(location.search).get("lang") || location.hash.slice(1);
  function select(lang) {
    document.documentElement.lang = lang;
    for (const button of buttons) {
      button.setAttribute("aria-pressed", String(button.dataset.lang === lang));
    }
    render(lang);
    for (const link of document.querySelectorAll("a[data-page]")) {
      const page = link.dataset.page;
      if (page === "home") {
        link.href = lang === "en" ? "./" : "./" + lang + ".html";
      } else if (page === "studio") {
        // The separate studio currently supports German and English, but not Turkish.
        const studioLang = lang === "tr" ? "en" : lang;
        link.href = "../projects/ebruli/?lang=" + studioLang;
        link.hreflang = studioLang;
      } else {
        link.href = page + ".html?lang=" + lang;
      }
    }
  }
  for (const button of buttons) {
    button.addEventListener("click", () => {
      const lang = button.dataset.lang;
      select(lang);
      const url = new URL(location.href);
      url.searchParams.set("lang", lang);
      if (languages.includes(url.hash.slice(1))) url.hash = "";
      history.replaceState(null, "", url);
    });
  }
  select(languages.includes(initial) ? initial : document.documentElement.lang);
}
