// The guide's themes: an ordinary page, and a 1990s desktop at ?theme=1990s. Embedding kiwi.js needs none of this
"use strict";

const [ordinary, desktop] = document.querySelectorAll("link[rel=stylesheet]");

function wear(theme) {
    const old = theme === "1990s";
    ordinary.media = old ? "not all" : "all";
    desktop.media = old ? "all" : "not all";
    document.documentElement.classList.toggle("desktop", old);
    for (const button of document.querySelectorAll("[data-theme][aria-pressed]")) {
        button.setAttribute("aria-pressed", String(button.dataset.theme === (old ? "1990s" : "")));
    }
}

// Before the page shows, so that it doesn't change as it opens
wear(new URLSearchParams(location.search).get("theme"));
