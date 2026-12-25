// The guide's buttons, and the windows, menu, and clock of its desktop theme. Embedding kiwi.js needs none of this
"use strict";

// Say why nothing happened, beside the button that was pressed
function explain(button, words) {
    for (const status of document.querySelectorAll("[role=status]")) {
        status.textContent = "";
    }
    button.closest("tr").querySelector("[role=status]").textContent = words;
}

for (const button of document.querySelectorAll("[data-add]")) {
    button.addEventListener("click", () => {
        explain(button, KiwiJS.add(button.dataset.add) ? "" : "That's as many animals as fit. Double-click one to send it away.");
    });
}

// One is in the page, and one in the desktop's menu
const pauses = document.querySelectorAll("[data-pause]");

for (const button of pauses) {
    button.addEventListener("click", () => {
        if (KiwiJS.paused) {
            KiwiJS.resume();
        } else {
            KiwiJS.pause();
        }
        for (const each of pauses) {
            each.textContent = KiwiJS.paused ? "Resume" : "Pause";
        }
    });
}

for (const button of document.querySelectorAll("[data-happen]")) {
    button.addEventListener("click", () => {
        const otherwise = button.dataset.otherwise ?? "Everyone's busy, or there's nobody here. Try again in a minute.";
        const reason = KiwiJS.paused ? "Everyone's paused. Choose Resume first." : otherwise;
        explain(button, KiwiJS.happen(button.dataset.happen) ? "" : reason);
    });
}

const drawings = document.querySelectorAll("[data-drawing]");

for (const button of drawings) {
    button.addEventListener("click", () => {
        KiwiJS.style = button.dataset.drawing;
        for (const each of drawings) {
            each.setAttribute("aria-pressed", String(each.dataset.drawing === KiwiJS.style));
        }
    });
}

// ----- Themes -----

const root = document.documentElement;

wear(root.classList.contains("desktop") ? "1990s" : "");

for (const button of document.querySelectorAll("[data-theme]")) {
    button.addEventListener("click", () => {
        const { theme } = button.dataset;
        wear(theme);
        // So that the page opens the same way next time, and a link to it does too
        const address = new URL(location);
        if (theme) {
            address.searchParams.set("theme", theme);
        } else {
            address.searchParams.delete("theme");
        }
        history.replaceState(null, "", address);
        scrollTo(0, 0);
    });
}

// ----- The desktop's windows -----

let front = 1;

function raise(pane) {
    front += 1;
    pane.style.zIndex = front;
}

for (const pane of document.querySelectorAll("main > section")) {
    const title = pane.querySelector("h1, h2");
    let x = 0;
    let y = 0;
    let grip = null;
    let moved = false;

    pane.addEventListener("pointerdown", () => raise(pane));

    title.addEventListener("pointerdown", (event) => {
        moved = false;
        if (event.button === 0 && root.classList.contains("desktop")) {
            grip = { x: event.clientX - x, y: event.clientY - y };
            title.setPointerCapture(event.pointerId);
        }
    });

    title.addEventListener("pointermove", (event) => {
        // Stop at the edges, so that a window can't be lost
        const inside = event.clientX > 0 && event.clientX < innerWidth && event.clientY > 0 && event.clientY < innerHeight - 40;
        if (grip && inside) {
            moved ||= Math.hypot(event.clientX - grip.x - x, event.clientY - grip.y - y) > 3;
            x = event.clientX - grip.x;
            y = event.clientY - grip.y;
            pane.style.setProperty("--moved", `${x}px ${y}px`);
        }
    });

    // The title is also a link to its window, which moving it shouldn't follow
    title.addEventListener("dragstart", (event) => {
        if (grip) {
            event.preventDefault();
        }
    });

    title.addEventListener("click", (event) => {
        if (moved) {
            event.preventDefault();
        }
    });

    title.addEventListener("lostpointercapture", () => {
        grip = null;
    });
}

// ----- The desktop's menu, and its clock -----

const menu = document.querySelector("footer details");

menu.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (link) {
        raise(document.querySelector(link.hash).closest("section"));
    }
    if (event.target.closest("a, button")) {
        menu.open = false;
    }
});

document.addEventListener("pointerdown", (event) => {
    if (!menu.contains(event.target)) {
        menu.open = false;
    }
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.open) {
        menu.open = false;
        menu.querySelector("summary").focus();
    }
});

const clock = document.querySelector("footer time");

function tick() {
    const now = new Date();
    clock.textContent = `${now.getHours()}:${String(now.getMinutes()).padStart(2, "0")}`;
    clock.dateTime = clock.textContent.padStart(5, "0");
}

tick();
setInterval(tick, 1000);
