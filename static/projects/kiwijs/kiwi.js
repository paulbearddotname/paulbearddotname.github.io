/*
 * Copyright (c) 2026 Paul Beard. All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions
 * are met:
 * 1. Redistributions of source code must retain the above copyright
 *    notice, this list of conditions and the following disclaimer.
 * 2. Redistributions in binary form must reproduce the above copyright
 *    notice, this list of conditions and the following disclaimer in the
 *    documentation and/or other materials provided with the distribution.
 *
 * THIS SOFTWARE IS PROVIDED BY THE AUTHOR AND CONTRIBUTORS ``AS IS'' AND
 * ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
 * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
 * ARE DISCLAIMED.  IN NO EVENT SHALL THE AUTHOR OR CONTRIBUTORS BE LIABLE
 * FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
 * DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS
 * OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION)
 * HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT
 * LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY
 * OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF
 * SUCH DAMAGE.
 */

/*
 * Kiwi JS version 1.1.0: kiwi, kea, and other animals who live on your web page.
 *
 * A tribute to the desktop sheep of the 1990s, with its own artwork, all drawn by the code below.
 * One file, with no dependencies, images, or network requests. To add it to a page:
 *
 *     <script src="kiwi.js" defer></script>
 *
 * Optional attributes on the script element:
 *
 *     data-most                        how many at once, 4 by default. Fewer come to a narrow window.
 *                                      With 0, nobody comes or goes unless KiwiJS.add() is called
 *     data-kiwi, data-kea, data-pukeko,
 *     data-kakapo, data-penguin,
 *     data-takahe                      how many of that kind at once, 1 by default, or 0 for none
 *     data-moa, data-eagle,
 *     data-sheep, data-cow, data-cat,
 *     data-dog                         the same, but none by default
 *     data-style="detailed"            draws them with fur, feathers, and light, rather than in flat colours
 *     data-scale                       how big they are, 2 by default
 *     data-ledges                      a CSS selector for the elements they can stand on
 *     data-mischief="off"              stops the animals from rattling the page's elements
 *     data-speech="on"                 gives the animals speech bubbles, which are off by default
 *     data-events="off"                stops all the surprises
 *     data-skydiver, data-flyer,
 *     data-muster, data-cones          "on" lets that surprise happen by itself, off by default
 *     data-wire, data-jandal,
 *     data-magpie, data-vote,
 *     data-fantail, data-butterfly     the same, but on by default, so "off" stops that one
 *     data-autostart="off"             waits for KiwiJS.start()
 *
 * From a script: KiwiJS.start(options), stop(), pause(), resume(), add(kind), happen(event),
 * paused, and style, which can be changed at any time. The kinds are listed in KINDS below, and the events in SURPRISES.
 */
(() => {
    "use strict";

    if (window.KiwiJS) {
        return;
    }

    // ----- Artwork -----

    // Each animal is drawn facing right in a square of SIZE by SIZE units, with its feet in the middle of FEET
    const SIZE = 48;
    const MIDDLE = 24;
    const FEET = 44;
    const INK = "#2b2233";

    // A step has this many drawings, and a wingbeat this many
    const STEPS = 16;
    const BEATS = 12;

    // How far each foot is forward and up. On the ground, it goes back as fast as the animal goes forward,
    // so that it doesn't slide. The offset is in quarters of a step: 0 is the near hind foot, 3 the near fore,
    // 2 the far hind, and 1 the far fore. At a run, they pair up into a trot
    function step({ legs, reach = 0, dangle }, offset) {
        if (legs === undefined) {
            return [0, 0];
        }
        const paired = reach >= 3 ? [0, 0, 2, 2][offset] : offset;
        const phase = (legs / STEPS + paired / 4) % 1;
        if (dangle) {
            return [Math.sin(phase * Math.PI * 2) * 1.6, 0];
        }
        if (phase < 0.5) {
            return [reach * (1 - phase * 4), 0];
        }
        const swing = (phase - 0.5) * 2;
        return [-reach * Math.cos(swing * Math.PI), Math.sin(swing * Math.PI) * (0.5 + reach * 0.5)];
    }

    // The body is lowest as a foot lands, and highest as the legs pass each other
    const rise = ({ legs, reach = 0, dangle }) => (legs === undefined || dangle ? 0
        : (Math.cos(legs / STEPS * Math.PI * 4) - 1) * reach * 0.16);

    const lying = (pose) => pose.sit > 0.85;

    const wingbeat = (fly, high, low) => (high + low) / 2 + (high - low) / 2 * Math.cos(fly / BEATS * Math.PI * 2);

    function drawSheep(p, pose) {
        const skin = "#f0c79c";
        const dark = "#d39f74";
        const drop = 6 * (pose.sit || 0);
        const bob = rise(pose);
        const bodyY = 30 + drop + bob;

        const leg = (x, offset, colour) => {
            const [dx, up] = step(pose, offset);
            p.material = "hide";
            p.taper(x + 1.5, Math.min(33 + drop, 40), x + dx + 1.5, 41 - up, 2, 1.2, colour, up * 0.5);
            p.material = "horn";
            p.box(x + dx + 0.1, 41 - up, 3.6, 3, "#5a4650");
        };

        if (!lying(pose)) {
            leg(14, 2, dark);
            leg(26, 1, dark);
            leg(11, 0, skin);
            leg(23, 3, skin);
        }

        // The tail, then the fleece
        p.material = "wool";
        p.blob([[8, bodyY - 1 + (-1 * (pose.tail || 0)), 3, 2.6]], "#ffffff");
        const curls = [[20, bodyY, 10.5, 7.5]];
        for (let i = 0; i < 10; i++) {
            const angle = i * Math.PI / 5;
            curls.push([20 + 9 * Math.cos(angle), bodyY + 5.5 * Math.sin(angle), 3.8]);
        }
        p.blob(curls, "#ffffff");

        if (lying(pose)) {
            p.material = "horn";
            p.box(12, 41, 6, 3, "#5a4650");
            p.box(24, 41, 6, 3, "#5a4650");
        }

        // The head
        const hx = 33 + (pose.hx || 0);
        const hy = 24 + drop + bob + (pose.hy || 0);
        p.material = "hide";
        p.blob([[hx, hy, 5, 5.5], [hx + 3, hy + 2, 4, 3.6]], skin);
        p.material = "wool";
        p.blob([[hx - 3, hy - 4, 3], [hx, hy - 5.5, 3], [hx + 3, hy - 4.5, 2.4]], "#ffffff");
        p.material = "hide";
        p.blob([[hx - 4.5, hy + 1, 2, 3.4, 25]], dark);
        p.eye(hx + 2, hy - 1, pose.eye);
        p.dots([[hx + 6, hy + 1], [hx + 5, hy + 1]], "#8a4a4a");
        if (pose.mouth === "open") {
            p.box(hx + 3, hy + 3, 3, 3, "#c0504d");
        } else {
            p.dots([[hx + 4, hy + 4], [hx + 3, hy + (pose.mouth === "chew" ? 4 : 3)]], INK);
        }
        paintFlower(p, pose.flower);
    }

    function drawKiwi(p, pose) {
        const brown = "#8a5a35";
        const horn = "#ecd9b0";
        const shin = "#a08878";
        const drop = 4 * (pose.sit || 0);
        const bob = rise(pose);
        const bodyY = 31 + drop + bob;

        const leg = (x, offset) => {
            const [dx, up] = step(pose, offset);
            p.material = "skin";
            paintLeg(p, x + 1.5, Math.min(35 + drop, 40), x + dx + 1.5, 42 - up, 5.4, shin, 1.25);
        };

        if (!lying(pose)) {
            leg(21, 2);
            leg(15, 0);
        }

        // The beak goes behind the head
        const hx = 32 + (pose.hx || 0);
        const hy = 24 + drop + bob + (pose.hy || 0);
        const beak = pose.probe ? [[3, 1], [7, 8]] : pose.tuck ? [[-2, 2], [-10, 6]] : [[3, 1], [13, 6]];
        const drawBeak = () => {
            const [[ax, ay], [bx, by]] = beak;
            p.material = "horn";
            p.taper(hx + ax, hy + ay, hx + bx, hy + by, 1.15, 0.42, horn, pose.tuck ? 0 : 1);
        };
        if (!pose.tuck) {
            drawBeak();
        }

        p.material = "fur";
        p.blob([
            [19, bodyY, 11, 8.5],
            [(19 + hx) / 2 + 2, (bodyY + hy) / 2, 5.5],
            [hx, hy, 4.6],
        ], brown);

        if (!lying(pose)) {
            // The top of the near leg, under its coat
            const [dx] = step(pose, 0);
            paintThigh(p, 16.5, 33 + bob, 16.5 + dx, 42, 4.2, 1.7, brown);
        }
        if (pose.flap) {
            p.blob([[17, bodyY - 2 - pose.flap * 2, 3, 2]], "#b07a4c");
        }
        if (pose.tuck) {
            drawBeak();
        }
        p.eye(hx + 1, hy - 1, pose.eye);

        if (lying(pose)) {
            p.material = "skin";
            p.box(20, 41, 9, 3, shin);
        }
        if (pose.worm) {
            const [bx, by] = [hx + 13, hy + 6];
            p.material = "skin";
            p.line(bx, by, bx - 1, by + 3, "#e88a9a", 2);
            p.line(bx - 1, by + 4, bx + 1, Math.min(43, by + 3 + pose.worm * 3), "#d06a80", 2);
        }
    }

    function drawChick(p, pose) {
        const bob = rise(pose);
        const drop = 1 * (pose.sit || 0);
        const y = 36 + bob + drop;
        for (const [x, offset] of [[21, 0], [24, 2]]) {
            const [dx] = step(pose, offset);
            p.line(x, 39, x + dx / 2, 42, INK, 2);
            p.line(x + dx / 2, 43, x + 3 + dx / 2, 43, INK);
        }
        p.material = "horn";
        p.taper(30, y - 3, 36, y, 1.1, 0.4, "#ecd9b0", 0.5);
        p.material = "fur";
        p.blob([[21, y, 6, 5], [27.5, y - 4, 3.6]], "#a8764a");
        p.eye(28.5, y - 4.5, pose.eye);
    }

    function drawEgg(p, pose) {
        p.material = "shell";
        p.blob([[24, 36, 6.5, 8], [24, 38, 6.5, 5.6]], "#f7f2e4");
        if (pose.crack) {
            p.dots([[19, 35], [20, 36], [21, 35], [22, 34], [23, 35], [24, 36], [25, 35]], INK);
        }
        if (pose.crack > 1) {
            p.dots([[26, 34], [27, 35], [28, 36], [23, 33], [23, 32], [25, 37], [25, 38]], INK);
        }
    }

    // A wing with separate feathers, raised or lowered by up
    function paintWing(p, x, up, feathers, tips, arm) {
        const root = [x, 27];
        const wrist = [x - 5, 27 + up * 0.6];
        p.material = "feather";
        p.thick = 0.3;
        for (let i = 0; i < 11; i++) {
            const out = i / 10;
            const base = Math.min(1, out * 1.7);
            const [bx, by] = [root[0] + (wrist[0] - root[0]) * base, root[1] + (wrist[1] - root[1]) * base];
            // From along the body, round to the tip of the wing
            const angle = Math.PI + clamp(up / 14, -1, 1) * (0.1 + out * 1.05);
            const length = 8 + out * 3;
            p.taper(bx, by, bx + Math.cos(angle) * length, by - Math.sin(angle) * length, 1.2, 0.75, out > 0.65 ? tips : feathers, 0.4);
        }
        p.thick = 0.6;
        p.taper(root[0], root[1], wrist[0], wrist[1], 2.6, 1.7, arm);
        p.thick = 1;
    }

    // A bird's leg: a scaly shank with a knob at each end, and toes with claws
    function paintLeg(p, x0, y0, x1, y1, toe, colour, width = 0.85) {
        const claw = darker(colour, 0.6);
        const step = (reach, down, bend) => {
            p.material = "scale";
            p.taper(x1, y1, x1 + reach, y1 + down, width * 0.72, width * 0.36, colour, bend);
            p.material = "horn";
            const way = Math.sign(reach);
            p.taper(x1 + reach, y1 + down, x1 + reach + way * 0.9, y1 + down + 0.35, width * 0.3, 0.1, claw);
        };
        step(-toe * 0.35, 0.6, 0);
        step(toe * 0.8, -0.3, 0.3);
        p.material = "scale";
        p.taper(x0, y0, x1, y1, width * 1.05, width * 0.66, colour);
        p.blob([[x1, y1 - 0.2, width * 0.95, width * 0.85]], colour);
        step(toe * 0.92, 0.7, 0.4);
    }

    // The part of a leg that's covered, down to its ankle
    function paintThigh(p, x0, y0, x1, y1, from, to, colour) {
        p.taper(x0, y0, x0 + (x1 - x0) * 0.55, y0 + (y1 - y0) * 0.55, from, to, colour, -0.4);
    }

    // A folded wing, with its long feathers showing past its end
    function paintFolded(p, [x, y, rx, ry, degrees], colour, tips) {
        const angle = (degrees + (ry > rx ? 90 : 180)) * Math.PI / 180;
        const [long, wide] = [Math.max(rx, ry), Math.min(rx, ry)];
        const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
        const at = (along, across) => [x + along * cos - across * sin, y + along * sin + across * cos];
        p.material = "feather";
        for (const [i, across] of [-0.5, -0.25, 0, 0.22, 0.42].entries()) {
            p.taper(...at(long * 0.3, across * wide), ...at(long * (1.02 + i * 0.045), across * wide * 0.5), wide * 0.2, wide * 0.08, i % 2 ? tips : darker(tips, 0.14));
        }
        p.material = "wing";
        p.blob([[x, y, rx, ry, degrees]], colour);
        p.material = "feather";
    }

    function drawKea(p, pose) {
        const green = "#7a8f3a";
        const shade = "#5d7030";
        const wing = "#4f6a34";
        const grey = "#6b6b76";

        const head = (hx, hy, back) => {
            const side = back ? -1 : 1;
            p.material = "horn";
            p.polygon([
                [hx + side * 1, hy - 3.4], [hx + side * 6, hy - 3.6], [hx + side * 9.4, hy - 1.4], [hx + side * 10.4, hy + 2.8],
                [hx + side * 9.2, hy + 7.4], [hx + side * 7.8, hy + 3.4], [hx + side * 5.4, hy + 2], [hx + side * 1, hy + 2.6],
            ], "#4b4a52");
            p.taper(hx + side * 2, hy + 2.6, hx + side * 6, hy + 3.7, 1.4, 0.7, "#5c5a60", -0.3);
            if (pose.mouth === "open") {
                p.line(hx + side * 3, hy + 5, hx + side * 6, hy + 6, INK, 2);
            }
            p.material = "feather";
            p.blob([[hx, hy, 5.3, 4.7, side * 12]], green);
            p.eye(hx + side * 1.4, hy - 1, pose.eye, undefined, 0.76, "#c9a83a");
        };

        if (pose.fly !== undefined) {
            // The far wing, the body, then the near wing, which shows its orange lining when it's up
            const up = wingbeat(pose.fly, -16, 9);
            const lining = up < 0 ? "#e8662a" : wing;
            p.material = "feather";
            paintWing(p, 29, up * 0.85, wing, wing, shade);
            p.polygon([[14, 25], [14, 32], [3, 34], [2, 29]], shade);
            p.blob([[22, 28, 11, 5.6, -6]], green);
            head(34, 25);
            paintWing(p, 24, up, lining, "#3f6f8a", up < 0 ? "#c9502a" : wing);
            return;
        }

        const drop = 4 * (pose.sit || 0);
        const bob = rise(pose);
        const y = drop + bob;

        // The tail, legs, body, folded wing, and head
        p.material = "feather";
        p.polygon([[14, 33 + y], [20, 36 + y], [11, 43], [5, 43], [6, 41]], shade);
        p.material = "skin";
        if (!lying(pose)) {
            for (const [x, offset] of [[25, 2], [20, 0]]) {
                const [dx, up] = step(pose, offset);
                paintLeg(p, x + 1, Math.min(36 + drop, 40), x + 1 + dx, 42 - up, 4.5, grey, 1.1);
            }
        } else {
            p.box(20, 41, 9, 3, grey);
        }
        p.material = "feather";
        p.blob([[22, 29 + y, 7.5, 10.5, 28], [26, 22 + y, 5]], green);
        paintFolded(p, [18.5, 30 + y, 4.8, 9.5, 32], wing, "#3f5a3a");
        head((pose.back ? 23 : 28) + (pose.hx || 0), 18 + y + (pose.hy || 0), pose.back);
    }

    function drawPukeko(p, pose) {
        const blue = "#3c4fb0";
        const deep = "#2c3880";
        const back = "#2a2f45";
        const red = "#e0382e";
        const shin = "#d9705a";

        // The red beak runs up into a shield on its forehead
        const head = (hx, hy) => {
            p.material = "feather";
            p.blob([[hx, hy, 4.4, 4.2]], blue);
            p.material = "horn";
            p.polygon([[hx + 0.4, hy - 4.8], [hx + 4.4, hy - 4], [hx + 7, hy - 0.8], [hx + 11.6, hy + 2.6], [hx + 9, hy + 3.8], [hx + 3, hy + 3.4], [hx + 2.2, hy - 0.4]], red);
            if (pose.mouth === "open") {
                p.line(hx + 4, hy + 5, hx + 8, hy + 6, INK, 2);
            }
            p.eye(hx, hy - 1, pose.eye);
        };

        if (pose.fly !== undefined) {
            // It flies as if it would rather not, with its legs trailing
            const up = wingbeat(pose.fly, -15, 9);
            p.limb(15, 32, 3, 36, 0.8, shin);
            p.limb(18, 33, 5, 39, 0.8, shin);
            paintWing(p, 28, up * 0.85, deep, back, deep);
            p.material = "feather";
            p.blob([[12, 28, 4, 3]], "#ffffff");
            p.blob([[22, 28, 10, 6, -8]], blue);
            p.limb(30, 26, 34, 23, 3.4, blue);
            head(36, 21);
            paintWing(p, 23, up, "#3d4666", back, blue);
            return;
        }

        const drop = 8 * (pose.sit || 0);
        const bob = rise(pose);
        const y = drop + bob;

        // Long legs, and very long toes
        p.material = "skin";
        if (!lying(pose)) {
            for (const [x, offset] of [[23, 2], [18, 0]]) {
                const [dx, up] = step(pose, offset);
                const foot = pose.grip && offset === 0 ? [30, 29] : [x + dx, 42 - up];
                paintLeg(p, x + 1, 32 + drop, foot[0] + 1, foot[1], pose.grip && offset === 0 ? 2.5 : 7, shin);
            }
        } else {
            p.box(18, 41, 12, 3, shin);
        }

        // The white under its tail, which it flicks as it walks
        const flick = -3 * (pose.tail || 0) + rise(pose) * 3;
        p.material = "feather";
        p.polygon([[13, 23 + y], [6, 21 + y + flick], [4, 26 + y + flick], [12, 32 + y]], "#ffffff");
        p.polygon([[14, 21 + y], [5, 18 + y + flick], [4, 21 + y + flick], [13, 26 + y]], back);
        const hx = (pose.back ? 22 : 31) + (pose.hx || 0);
        const hy = 16 + y + (pose.hy || 0);
        p.blob([[20, 27 + y, 9.5, 7, 8]], blue);
        p.limb(26, 25 + y, hx - 1, hy + 2, 3.6, blue);
        p.blob([[24, 27 + y, 5, 5]], blue);
        paintFolded(p, [16.6, 25 + y, 8, 4.6, 348], back, "#1d2130");
        if (!lying(pose)) {
            paintThigh(p, 19.5, 28 + drop, 19, 38 + drop, 2.1, 1.1, blue);
        }
        if (pose.grip) {
            p.line(31, 21, 33, 29, "#5fae4a", 2);
            p.dots([[34, 22], [30, 20], [35, 20]], "#7fce62");
        }
        head(hx, hy);
        if (pose.shoot) {
            p.line(hx + 10, hy + 4, hx + 12, Math.min(43, hy + 11), "#5fae4a", 2);
        }
    }

    // A leg of an animal with four of them, ending in a hoof or a paw
    function paintLimb(p, pose, x, offset, top, width, colour, hoof) {
        const [dx, up] = step(pose, offset);
        p.material = "hide";
        p.taper(x, Math.min(top, 40), x + dx, 42 - up, width, width * 0.65, colour, up * 0.5);
        if (hoof) {
            p.material = "horn";
            p.box(x + dx - 1.4, 41 - up, 3.8, 3, hoof);
        } else {
            p.blob([[x + dx + 0.8, 42.4 - up, width * 1.15, 1.4]], colour);
        }
    }

    // A flower to eat, whole or down to its stalk
    function paintFlower(p, flower) {
        if (!flower) {
            return;
        }
        p.line(44, 38, 44, 43, "#3f8f3f");
        p.dots([[43, 41], [45, 40]], "#3f8f3f");
        if (flower === 2) {
            p.dots([[43, 36], [45, 36], [44, 35], [44, 37], [43, 35], [45, 37], [43, 37], [45, 35]], "#e8608a");
            p.dot(44, 36, "#ffd94a");
        }
    }

    // What each animal's coat can look like. It keeps the same one for as long as it stays
    const COATS = {
        cow: [
            { coat: "#f1ede6", patch: "#2b2a2e", nose: "#d9a29a" },
            { coat: "#b98252", nose: "#3f322e" },
            { coat: "#a85a2c", nose: "#d9a29a", shaggy: true },
        ],
        cat: [
            { coat: "#cf8440", stripe: "#8a4a20", bib: "#f0dcc0", eyes: "#b8c45a" },
            { coat: "#33303a", eyes: "#d8c84a" },
            { coat: "#8a8780", stripe: "#45423f", bib: "#eeeae4", eyes: "#8fbf6a" },
        ],
        dog: [
            { coat: "#2c2a31", bib: "#f1ede6", feet: "#f1ede6" },
            { coat: "#37302c", bib: "#b5793f", feet: "#b5793f" },
            { coat: "#d9b377", bib: "#e6cb9c", feet: "#d9b377" },
        ],
        // Little blue, yellow-eyed, and Fiordland crested
        penguin: [
            { back: "#4a6f96", beak: "#3a3f48", feet: "#d8b8a8" },
            { back: "#4a5560", beak: "#c98a6a", feet: "#d99a9a", band: "#e8d05a", eyes: "#e8d05a" },
            { back: "#2b2d36", beak: "#d0602e", feet: "#d9a08a", crest: "#f0dc6a" },
        ],
    };

    function drawCow(p, pose) {
        const { coat, patch, nose, shaggy } = COATS.cow[pose.coat || 0];
        const dark = darker(coat, 0.25);
        const hoof = "#4a3f3c";
        const hair = shaggy ? "fur" : "hide";
        const drop = 8 * (pose.sit || 0);
        const bob = rise(pose);
        const y = drop + bob;

        // The tail, the far legs, the udder, then the body
        const swish = -3 * (pose.tail || 0);
        p.material = "hide";
        p.taper(6, 21 + y, 3.5 + swish, Math.min(41, 33 + y), 0.9, 0.6, coat, 1.5);
        p.material = "fur";
        p.blob([[3.5 + swish, Math.min(41, 34 + y), 1.3, 2.4]], patch || dark);
        if (!lying(pose)) {
            paintLimb(p, pose, 14, 2, 31 + drop, 2.4, dark, hoof);
            paintLimb(p, pose, 29, 1, 31 + drop, 2.4, dark, hoof);
            p.material = "skin";
            p.blob([[17, 34 + y, 3.6, 2.8]], "#e0a8a0");
        }
        p.material = hair;
        p.blob([[18, 26 + y, 12, 8], [26, 25 + y, 7.5, 7.8], [9.5, 25 + y, 5, 6.8]], coat);
        if (patch) {
            p.patch([[12, 22 + y, 6, 4.6, 20], [9, 26 + y, 3, 4]], patch);
            p.patch([[24, 26 + y, 4.6, 5.4, -25]], patch);
        }
        if (lying(pose)) {
            p.material = "hide";
            p.limb(24, 41.5, 32, 42, 2, coat);
            p.limb(9, 41.5, 17, 42, 2, coat);
        } else {
            paintLimb(p, pose, 10.5, 0, 31 + drop, 2.7, coat, hoof);
            paintLimb(p, pose, 25.5, 3, 31 + drop, 2.7, coat, hoof);
        }

        // The neck and head
        const hx = 36 + (pose.hx || 0);
        const hy = 18 + y + (pose.hy || 0);
        p.material = "horn";
        p.taper(hx + 0.5, hy - 3, hx + 3, hy - (shaggy ? 10 : 6.5), 1.1, 0.4, "#e2d6b8", shaggy ? 2 : 0.6);
        p.material = hair;
        p.taper(28, 23 + y, hx - 1, hy + 1, 6, 3.8, coat);
        p.material = "horn";
        p.taper(hx - 2.5, hy - 3, hx - (shaggy ? 7 : 4.5), hy - (shaggy ? 9 : 6.5), 1.1, 0.4, "#efe4c8", shaggy ? -2 : -0.6);
        p.material = "hide";
        p.blob([[hx, hy, 4.2, 4.6], [hx + 2.4, hy + 3.4, 3.3, 3.2]], coat);
        if (patch) {
            p.patch([[hx - 2, hy - 1.5, 3, 4]], patch);
        }
        p.blob([[hx - 5, hy - 1, 3.1, 1.6, -20]], patch || dark);
        p.material = "skin";
        p.blob([[hx + 4, hy + 5, 3.2, 2.5]], nose);
        p.dots([[hx + 5.5, hy + 4]], "#3a2624");
        if (pose.mouth === "open") {
            p.box(hx + 3, hy + 6.5, 3.4, 2.6, "#a03a3a");
        } else {
            const chew = pose.mouth === "chew" ? 0.8 : 0;
            p.line(hx + 2.4 - chew, hy + 6.2, hx + 5.6 - chew, hy + 6.2 + chew, INK);
        }
        p.eye(hx + 0.8, hy - 0.8, pose.eye);
        if (shaggy) {
            p.material = "fur";
            p.blob([[hx + 0.2, hy - 4, 4, 2.4]], coat);
        }
        paintFlower(p, pose.flower);
    }

    function drawCat(p, pose) {
        const { coat, stripe, bib, eyes } = COATS.cat[pose.coat || 0];
        const dark = darker(coat, 0.22);
        const drop = 6 * (pose.sit || 0);
        const bob = rise(pose);
        const y = drop + bob;
        const flick = 3 * (pose.tail || 0);
        let hx = 33;
        let hy = 23 + y;

        p.material = "hide";
        if (pose.upright) {
            // Sitting, with its tail round its feet
            hx = 26;
            hy = 19;
            p.taper(12, 41, 3, 40 - flick, 1.7, 1, coat, -1.5);
            p.taper(24, 30, 24, 42, 2, 1.4, dark);
            p.blob([[17, 36, 7, 7.4], [22, 29, 5, 7, 20]], coat);
            if (stripe) {
                p.line(12, 33, 16, 34, stripe, 1.6);
                p.line(11.5, 37, 16, 37.5, stripe, 1.6);
            }
            if (bib) {
                p.patch([[25.5, 28, 2.6, 5]], bib);
            }
            p.taper(26, 31, 27, 42, 2, 1.4, coat);
            p.blob([[28, 42.4, 2.3, 1.4], [17, 42.2, 4, 1.7]], bib || coat);
        } else {
            const arch = pose.arch ? -5 : 0;
            const down = pose.sit || 0;
            const tip = (14 + flick) * (1 - down) + 41 * down;
            p.taper(9, 30 + y, pose.arch ? 6 : 3 + flick / 2, tip, pose.arch ? 2.6 : 1.6, pose.arch ? 2 : 1, coat, -2 * (1 - down));
            if (!lying(pose)) {
                paintLimb(p, pose, 13.5, 2, 33 + drop, 1.8, dark);
                paintLimb(p, pose, 28, 1, 33 + drop, 1.8, dark);
            }
            p.material = "hide";
            p.blob([[19, 31 + y + arch, 10, 5.2 - arch / 4], [27, 30.5 + y, 5, 5.2], [12, 31.5 + y, 5, 5.4]], coat);
            if (stripe) {
                for (const x of [11, 15, 19, 23]) {
                    p.patch([[x - 0.4, 29.6 + y + arch, 0.62, 3.2, 12], [x + 1.4, 28.4 + y + arch, 0.4, 1.9, 18]], stripe);
                }
            }
            if (lying(pose)) {
                p.blob([[27, 42.2, 3.6, 1.7]], bib || coat);
            } else {
                paintLimb(p, pose, 11, 0, 33 + drop, 1.9, coat);
                paintLimb(p, pose, 25.5, 3, 33 + drop, 1.9, coat);
            }
        }

        hx += pose.hx || 0;
        hy += pose.hy || 0;
        p.material = "hide";
        p.polygon([[hx - 0.5, hy - 3], [hx + 3, hy - 8.4], [hx + 4.4, hy - 2]], dark);
        if (!pose.upright) {
            p.taper(28, 29 + y, hx - 1, hy + 1, 4.4, 3.4, coat);
        }
        p.blob([[hx, hy, 5.2, 4.7]], coat);
        p.polygon([[hx - 4.6, hy - 1.5], [hx - 3.6, hy - 8.6], [hx + 0.4, hy - 3.6]], coat);
        p.patch([[hx - 2.8, hy - 4.6, 0.8, 1.8, -15]], "#d9a29a");
        if (stripe) {
            p.patch([[hx - 0.7, hy - 3.1, 0.34, 1.3, 8], [hx + 1.5, hy - 3.2, 0.32, 1.1, 4], [hx - 3.4, hy + 1.1, 1.3, 0.32, 8]], stripe);
        }
        p.blob([[hx + 3.4, hy + 1.8, 2.3, 1.8]], bib || lighter(coat, 0.12));
        p.dots([[hx + 5.2, hy + 0.8]], "#d98a8a");
        if (pose.mouth === "open") {
            p.box(hx + 3, hy + 2.6, 2.6, 2.4, "#a03a3a");
        }
        for (const lift of [-0.6, 1]) {
            p.line(hx + 4, hy + 2, hx + 9, hy + 1.6 + lift, "#f4f0ea", 0.4);
        }
        p.eye(hx + 1.4, hy - 0.8, pose.eye, pose.eye === "shut" ? undefined : eyes, 0.78);
    }

    function drawDog(p, pose) {
        const { coat, bib, feet } = COATS.dog[pose.coat || 0];
        const dark = darker(coat, 0.25);
        const drop = 9 * (pose.sit || 0);
        const bob = rise(pose);
        const y = drop + bob;
        const wag = -6 * (pose.tail || 0);
        let hx = 33;
        let hy = 19 + y;

        p.material = "hide";
        if (pose.upright) {
            hx = 27;
            hy = 15;
            p.taper(12, 40, 3, 36 + wag, 1.7, 0.9, coat, -1.5);
            p.taper(25, 28, 25.5, 42, 2.4, 1.6, dark);
            p.blob([[17, 35, 7.6, 8.4], [23, 27, 6, 8, 20]], coat);
            p.patch([[27.5, 26, 3, 6]], bib);
            p.taper(27, 30, 28.5, 42, 2.4, 1.6, coat);
            p.blob([[29.5, 42.2, 2.6, 1.6], [18, 42, 4.6, 1.9]], feet);
        } else {
            const down = pose.sit || 0;
            p.taper(9.5, 26 + y, 2.5, (20 + wag) * (1 - down) + 41 * down, 1.8, 1, coat, -1.5);
            if (!lying(pose)) {
                paintLimb(p, pose, 14, 2, 31 + drop, 2.2, dark);
                paintLimb(p, pose, 29, 1, 31 + drop, 2.2, dark);
            }
            p.material = "hide";
            p.blob([[19, 28 + y, 10, 5.8], [27.5, 27.5 + y, 6, 6.6], [12, 28 + y, 5.2, 6]], coat);
            p.patch([[31, 29 + y, 3.4, 5.4, 15]], bib);
            if (lying(pose)) {
                p.blob([[29, 42, 5, 1.8], [12, 42, 4.6, 1.8]], feet);
            } else {
                paintLimb(p, pose, 11, 0, 31 + drop, 2.4, coat);
                paintLimb(p, pose, 26.5, 3, 31 + drop, 2.4, coat);
            }
        }

        hx += pose.hx || 0;
        hy += pose.hy || 0;
        p.material = "hide";
        if (!pose.upright) {
            p.taper(28, 25 + y, hx - 1, hy + 1, 5, 3.6, coat);
        }
        p.blob([[hx, hy, 4.9, 4.6]], coat);
        if (pose.mouth === "open") {
            p.material = "skin";
            p.blob([[hx + 5, hy + 5, 1.4, 2.6, -12]], "#d9707a");
            p.material = "hide";
        }
        p.blob([[hx + 4.4, hy + 1.8, 3.9, 2.4]], bib);
        p.blob([[hx - 3, hy + 0.6, 2.2, 4.4, 14]], dark);
        p.material = "horn";
        p.blob([[hx + 8, hy + 0.7, 1.3, 1.1]], "#26222a");
        p.line(hx + 4, hy + 3.2, hx + 7, hy + 3, INK, 0.8);
        p.eye(hx + 1.6, hy - 1, pose.eye);
    }

    function drawKakapo(p, pose) {
        const moss = "#7d9a3c";
        const deep = "#5c7a30";
        const straw = "#b9ad62";
        const drop = 4 * (pose.sit || 0);
        const bob = rise(pose);
        const y = drop + bob;
        const puff = pose.puff || 0;

        const mottle = (points) => {
            for (const [x, dy] of points) {
                p.patch([[x + 0.8, dy + 0.5 + y, 1.3, 0.55, 35]], "#36401f");
                p.patch([[x + 1.2, dy + 1.8 + y, 1, 0.4, 35]], "#b9b45e");
            }
        };
        const head = (hx, hy) => {
            p.material = "feather";
            p.blob([[hx, hy, 6.2, 5.8]], moss);
            p.patch([[hx + 2.2, hy + 1, 4.2, 4.4]], straw);
            // Whiskers round a small beak, on a face like an owl's
            for (const [dx, dy] of [[-1, 3.5], [0.4, 4.6], [6, 4.4]]) {
                p.line(hx + 3, hy + 1.6, hx + dx, hy + dy, "#7a7240", 0.5);
            }
            p.material = "horn";
            p.polygon([[hx + 3, hy], [hx + 6.6, hy + 0.4], [hx + 7.2, hy + 3], [hx + 5.8, hy + 5], [hx + 3.4, hy + 3]], "#d6cdb4");
            if (pose.mouth === "open") {
                p.line(hx + 3, hy + 5, hx + 5, hy + 5.6, INK, 1.6);
            }
            p.eye(hx + 1.4, hy - 1.2, pose.eye);
        };

        if (pose.fly !== undefined) {
            // It can't fly, but it can spread its wings on the way down
            const up = wingbeat(pose.fly, -13, 3);
            paintWing(p, 29, up * 0.85, deep, deep, deep);
            p.polygon([[14, 26], [14, 33], [4, 36], [3, 31]], deep);
            p.blob([[21, 29, 11, 7.4, -8]], moss);
            p.patch([[24, 32, 7, 4]], straw);
            head(33, 23);
            paintWing(p, 23, up, moss, deep, moss);
            return;
        }

        p.material = "feather";
        p.polygon([[14, 33 + y], [20, 38 + y], [11, 43], [5, 43], [6, 40]], deep);
        p.material = "skin";
        if (!lying(pose)) {
            for (const [x, offset] of [[25, 2], [19, 0]]) {
                const [dx, up] = step(pose, offset);
                paintLeg(p, x + 1, Math.min(37 + drop, 40), x + 1 + dx, 42 - up, 4.5, "#9a958a", 1.4);
            }
        } else {
            p.box(19, 41, 10, 3, "#9a958a");
        }
        p.material = "feather";
        p.blob([[22, 29.5 + y, 9 + puff, 10.5 + puff * 0.5, 18]], moss);
        p.patch([[28 + puff, 32 + y, 5 + puff, 7]], straw);
        paintFolded(p, [17, 30 + y, 5.2, 8.8, 24], deep, "#4a5a2c");
        mottle([[15, 24], [18, 26], [14, 28], [17, 30], [13, 32], [16, 34], [21, 22], [27, 29], [29, 33], [25, 35]]);
        head((pose.back ? 22 : 28) + (pose.hx || 0), 17 + y + (pose.hy || 0));
        if (puff > 1) {
            p.ripple(36, 30, 4);
            p.ripple(36, 30, 8);
        }
    }

    function drawPenguin(p, pose) {
        const { back, beak, feet, band, crest, eyes } = COATS.penguin[pose.coat || 0];
        const drop = 3 * (pose.sit || 0);
        const sway = pose.legs === undefined ? 0 : Math.sin(pose.legs / STEPS * Math.PI * 2);
        const y = drop;
        const hx = 25 + sway + (pose.hx || 0);
        const hy = 14.5 + y + (pose.hy || 0);

        const flipper = (x, colour) => {
            // Down at 0, up at 1, and part of the way down again at 2
            const flap = pose.flap || (pose.dangle ? 1 : 0);
            const lift = flap < 1 ? 9 - flap * 14 : flap * 6 - 11;
            p.material = "hide";
            p.taper(x, 23 + y, x - 9 + clamp(lift - 3, 0, 6), 24 + y + lift, 2.3, 0.9, colour, lift < 5 ? 1 : -1);
        };

        p.material = "hide";
        p.polygon([[17, 36], [21, 41], [12, 43.4]], back);
        p.material = "skin";
        for (const [x, offset] of [[26, 2], [21, 0]]) {
            const [dx, up] = step(pose, offset);
            p.blob([[x + dx * 0.6 + 1, 42.6 - up, 3.6, 1.4]], feet);
        }
        if (pose.flap || pose.dangle) {
            flipper(30, darker(back, 0.3));
        }
        p.material = "hide";
        p.blob([[23, 30 + y, 8.2, 12.6 - drop], [24 + sway / 2, 20 + y, 5.4, 6]], back);
        p.patch([[27.4, 31 + y, 6, 11.4 - drop], [28 + sway / 2, 21.5 + y, 3.4, 5]], "#f6f4ee");
        p.material = "horn";
        p.taper(hx + 3.4, hy + 0.8, hx + 10, hy + 1.4, 1.7, 0.6, beak, 0.4);
        if (pose.mouth === "open") {
            p.taper(hx + 3.4, hy + 2.4, hx + 8.6, hy + 4.2, 1.1, 0.5, beak);
        }
        p.material = "hide";
        p.blob([[hx, hy, 5.4, 5]], back);
        p.patch([[hx + 2.6, hy + 4, 3.4, 1.8]], "#f6f4ee");
        if (band) {
            p.line(hx - 5, hy - 1.6, hx + 3, hy - 1.8, band, 2.6);
        }
        p.eye(hx + 1.8, hy - 0.6, pose.eye, pose.eye === "shut" ? undefined : eyes, 0.8);
        if (crest) {
            p.material = "horn";
            p.taper(hx + 4, hy - 1.6, hx - 6.6, hy - 3, 0.8, 0.4, crest, 1.4);
            p.taper(hx + 1, hy - 2.6, hx - 6, hy - 5, 0.7, 0.3, crest, 1);
        }
        flipper(20, back);
    }

    function drawTakahe(p, pose) {
        const blue = "#3f55a8";
        const green = "#55803f";
        const teal = "#3c7f86";
        const red = "#d8382e";
        const shin = "#d0604e";
        const drop = 6 * (pose.sit || 0);
        const bob = rise(pose);
        const y = drop + bob;

        // Heavier than a pukeko, on short, thick legs, and green on top
        p.material = "skin";
        if (!lying(pose)) {
            for (const [x, offset] of [[25, 2], [18, 0]]) {
                const [dx, up] = step(pose, offset);
                const eating = pose.grip && offset === 0;
                paintLeg(p, x + 1, 33 + drop, eating ? 34 : x + 1 + dx, eating ? 29 : 42 - up, eating ? 2.5 : 6, shin, 1.6);
            }
        } else {
            p.box(17, 41, 13, 3, shin);
        }
        const flick = -3 * (pose.tail || 0);
        p.material = "feather";
        p.polygon([[12, 25 + y], [5, 24 + y + flick], [4, 29 + y + flick], [12, 33 + y]], "#ffffff");
        p.polygon([[13, 22 + y], [4, 21 + y + flick], [3, 24 + y + flick], [12, 28 + y]], green);
        const hx = (pose.back ? 22 : 32) + (pose.hx || 0);
        const hy = 15 + y + (pose.hy || 0);
        p.blob([[20, 27.5 + y, 11.5, 9, 6]], blue);
        p.taper(26, 24 + y, hx - 1, hy + 2, 5.6, 4.2, blue);

        paintFolded(p, [16, 26 + y, 9.6, 5.6, 350], green, teal);
        p.patch([[17, 28.8 + y, 6.4, 2, 350]], teal);
        if (!lying(pose)) {
            paintThigh(p, 19.5, 30 + drop, 19, 40 + drop, 2.7, 1.6, blue);
        }
        if (pose.grip) {
            p.line(35, 21, 37, 29, "#5fae4a", 2);
        }
        p.material = "feather";
        p.blob([[hx, hy, 5, 4.8]], "#2f4192");
        p.material = "horn";
        p.polygon([[hx + 0.6, hy - 5], [hx + 5, hy - 3.8], [hx + 9.4, hy + 0.6], [hx + 9.8, hy + 4.4], [hx + 6, hy + 3.8], [hx + 3, hy + 3.8], [hx + 2.4, hy]], red);
        if (pose.mouth === "open") {
            p.line(hx + 4, hy + 5.6, hx + 9, hy + 6.6, INK, 2);
        }
        p.eye(hx, hy - 0.8, pose.eye);
        if (pose.shoot) {
            p.line(hx + 11, hy + 5, hx + 12, Math.min(43, hy + 12), "#5fae4a", 2);
        }
    }

    // Both have been gone for about 600 years, the eagle because the moa was
    function drawMoa(p, pose) {
        const brown = "#7a5a3c";
        const drop = 12 * (pose.sit || 0);
        const y = drop + rise(pose);
        const hx = 36 + (pose.hx || 0);
        const hy = 6 + y + (pose.hy || 0);
        const leg = (x, offset, colour) => {
            const [dx, up] = pose.kick && !offset ? [13, 12] : step(pose, offset);
            paintLeg(p, x, Math.min(29 + drop, 40), x + dx, 42 - up, 5, colour, 1.9);
        };
        if (!lying(pose)) {
            leg(21, 2, "#8a7a66");
            leg(16, 0, "#a08e76");
        }
        p.material = "fur";
        p.taper(25, 20 + y, hx - 2, hy + 1, 4.4, 1.9, brown, -3);
        p.blob([[17, 23 + y, 12, 8.4, -8], [8, 25 + y + (-1 * (pose.tail || 0)), 5, 5]], brown);
        if (lying(pose)) {
            p.material = "skin";
            p.box(15, 41, 13, 3, "#a08e76");
        } else if (!pose.kick) {
            const [dx] = step(pose, 0);
            paintThigh(p, 17, 25 + y, 16 + dx, 42, 5, 2.2, brown);
        }
        p.material = "horn";
        p.taper(hx + 1, hy + 0.4, hx + 7, hy + 2.4, 1.5, 0.6, "#cbb98e", 0.6);
        if (pose.mouth === "open") {
            p.taper(hx + 1, hy + 1.4, hx + 6, hy + 4.6, 0.9, 0.4, "#b3a078");
        }
        p.material = "fur";
        p.blob([[hx, hy, 3.2, 2.5]], brown);
        p.eye(hx + 0.4, hy - 0.6, pose.eye);
        paintFlower(p, pose.flower);
    }

    function drawEagle(p, pose) {
        const brown = "#5a4030";
        const dark = "#3b2b24";
        const tawny = "#a87c4c";
        const yellow = "#e0b03a";

        const head = (hx, hy, back) => {
            const side = back ? -1 : 1;
            p.material = "horn";
            p.polygon([
                [hx + side * 2, hy - 2.6], [hx + side * 6, hy - 2.4], [hx + side * 8.6, hy], [hx + side * 8.6, hy + 5],
                [hx + side * 6.4, hy + 2.2], [hx + side * 2, hy + 2.8],
            ], "#4a4650");
            p.patch([[hx + side * 4, hy, 1.8, 2.4]], yellow);
            if (pose.mouth === "open") {
                p.line(hx + side * 3, hy + 4, hx + side * 6, hy + 4.8, INK, 2);
            }
            p.material = "feather";
            p.taper(hx - side * 1, hy - 1, hx - side * 7, hy - 3.6, 2, 0.6, tawny);
            p.blob([[hx, hy, 4.7, 4.3]], tawny);
            p.eye(hx + side * 1.2, hy - 0.8, pose.eye, pose.eye === "shut" ? undefined : yellow, 0.72);
            if (pose.eye !== "shut" && pose.eye !== "wide") {
                // A heavy brow, which makes it look cross
                p.line(hx - side * 1.2, hy - 2.8, hx + side * 3.8, hy - 1.6, INK, 1.6);
            }
        };
        const talons = (x, y) => {
            p.material = "horn";
            for (const reach of [-2.4, 1.6, 4]) {
                p.taper(x, y, x + reach, y + 1.3, 1, 0.35, yellow, reach > 0 ? 0.5 : -0.4);
            }
        };

        if (pose.fly !== undefined) {
            const up = wingbeat(pose.fly, -19, 11);
            paintWing(p, 30, up * 0.85, brown, dark, dark);
            p.polygon([[14, 25], [14, 32], [3, 35], [1, 29]], dark);
            p.blob([[22, 28, 11, 5.8, -6]], brown);
            for (const x of [18, 24]) {
                p.material = "feather";
                p.taper(x, 31, x + 1, 36, 2.4, 1.4, tawny);
                talons(x + 1, 37);
            }
            head(34, 24);
            paintWing(p, 24, up, up < 0 ? tawny : brown, dark, brown);
            return;
        }

        const drop = 4 * (pose.sit || 0);
        const y = drop + rise(pose);
        p.material = "feather";
        p.polygon([[13, 31 + y], [19, 36 + y], [11, 43], [4, 43], [5, 40]], dark);
        for (const [x, offset] of [[26, 2], [21, 0]]) {
            const [dx, up] = step(pose, offset);
            p.material = "feather";
            p.taper(x, 34, x + dx, 40 - up, 3, 1.7, tawny);
            talons(x + dx, 42 - up);
        }
        p.material = "feather";
        p.blob([[22, 27 + y, 7.6, 11, 26], [26, 20 + y, 5.2]], brown);
        paintFolded(p, [17.6, 29 + y, 5, 10.6, 30], dark, "#2a1e1a");
        head((pose.back ? 23 : 28) + (pose.hx || 0), 14 + y + (pose.hy || 0), pose.back);
    }

    function drawButterfly(p, pose) {
        const wide = 1 + (pose.flap ?? 6) * 0.7;
        p.material = "shell";
        for (const side of [-1, 1]) {
            p.taper(24, 24, 24 + side * wide, 20.6, 0.8, 1.2 + wide * 0.3, "#d9622a");
            p.taper(24, 24.6, 24 + side * wide * 0.7, 27.4, 0.7, 0.8 + wide * 0.2, "#c9502a");
        }
        p.line(24, 21.6, 24, 27.6, INK, 2);
        p.line(24, 21.4, 22.8, 19, INK, 0.5);
        p.line(24, 21.4, 25.2, 19, INK, 0.5);
    }

    function drawBalloon(p) {
        p.line(24, 20, 24, 44, "#5a5a66", 0.6);
        p.material = "shell";
        p.blob([[24, 10, 7.6, 9]], "#d8383e");
        p.polygon([[24, 18.4], [22.4, 21], [25.6, 21]], "#d8383e");
    }

    // Somebody who jumps out of planes, or off hills, in a T-shirt and jeans. What they hang from is at HARNESS
    function drawSkydiver(p, { way = "fall", step = 0, front = false, bundle = false, open = false }) {
        const [shirt, jeans, skin, black, pack, red] = ["#202126", "#315589", "#d9a57e", "#17181b", "#363941", "#f0202a"];
        // Joints, from one end of a limb to the other
        const limb = (joints, from, to, colour) => {
            const last = joints.length - 1;
            joints.slice(1).forEach(([x, y], i) => {
                const thick = (at) => from + (to - from) * at / last;
                p.taper(...joints[i], x, y, thick(i), thick(i + 1), colour);
            });
        };
        const arm = ([shoulder, elbow, hand]) => {
            const sleeve = shoulder.map((value, axis) => value + (elbow[axis] - value) * 0.7);
            limb([shoulder, elbow, hand], 1.1, 0.75, skin);
            p.taper(...shoulder, ...sleeve, 1.45, 1.3, shirt);
            p.blob([[...hand, 0.95, 0.95]], skin);
        };
        // Pointing along the way it goes, from the heel to the toe
        const shoe = (x, y, degrees = 0) => {
            const [cos, sin] = [Math.cos(degrees * Math.PI / 180), Math.sin(degrees * Math.PI / 180)];
            const at = (along, down) => [x + along * cos - down * sin, y + along * sin + down * cos];
            p.material = "skin";
            p.taper(...at(-0.6, 0.5), ...at(2.3, 0.8), 1.2, 0.85, black);
            p.strings([[at(0.5, -0.5), at(1.2, 0.3)], [at(1.2, -0.4), at(1.9, 0.4)], [at(1.1, -0.6), at(0.5, 0.3)], [at(1.8, -0.2), at(1.2, 0.4)]], red, 0.3);
        };
        // Red lenses, in a helmet that's open at the front, or that covers its chin too
        const head = (x, y, ahead) => {
            p.material = "skin";
            if (open) {
                p.blob([[x + ahead * 0.5, y + 0.6, 2.1, 2.5]], skin);
                p.material = "shell";
                p.polygon([[x - 2.7, y + 1.6], [x - 2.8, y - 1.4], [x - 1, y - 3.1], [x + 1.4, y - 3], [x + 2.8, y - 1.2], [x + 2.6, y - 0.7], [x + 0.2, y - 0.6], [x - 0.6, y + 1.8]], black);
                p.strings([[[x - 0.8, y + 1.4], [x + 0.9, y + 2.9]]], black, 0.4);
            } else {
                // Like a Cookie G35, with a clear visor from its brow to its chin
                p.material = "shell";
                if (ahead) {
                    p.polygon([[x - 3.3, y - 0.2], [x - 2.2, y - 2.7], [x + 0.2, y - 3.4], [x + 2.2, y - 2.6], [x + 3.5, y + 2.2], [x + 2.8, y + 3.3], [x + 0.2, y + 2.9], [x - 2.4, y + 2]], black);
                    p.material = "skin";
                    p.polygon([[x - 0.1, y - 1.9], [x + 2.3, y - 2.1], [x + 3.4, y + 1.7], [x + 1.4, y + 2.1], [x - 0.2, y + 0.9]], skin);
                    p.ring(x - 1.2, y + 0.1, 0.6, "#a9adb4", 0.25);
                } else {
                    p.blob([[x, y, 2.8, 3.3]], black);
                    p.patch([[x, y, 2.4, 2.3]], skin);
                }
            }
            p.strings([[[x - (ahead ? 0.6 : 1.9), y - 0.1], [x + ahead + 1.8, y - 0.1]]], black, 0.4);
            p.patch(ahead ? [[x + 1.7, y + 0.1, 1.15, 0.85]] : [[x - 1, y + 0.1, 0.9, 0.75], [x + 1, y + 0.1, 0.9, 0.75]], red);
            if (!open) {
                // Light on the visor
                const [glass, shine] = ahead
                    ? [[[-0.1, -1.9], [2.4, -2.2], [3.6, 1.8], [1.4, 2.2], [-0.2, 0.9], [-0.1, -1.9]], [[1.9, -1.6], [2.9, 1.5]]]
                    : [[[-2.3, -1.2], [-1.3, -2.1], [1.3, -2.1], [2.3, -1.2], [2.1, 1.3], [1, 2.2], [-1, 2.2], [-2.1, 1.3], [-2.3, -1.2]], [[-1.6, -0.9], [-0.7, -1.7]]];
                const edge = glass.map(([dx, dy]) => [x + dx, y + dy]);
                p.strings(edge.slice(1).map((point, i) => [edge[i], point]), "#8d949e", 0.2);
                p.strings([shine.map(([dx, dy]) => [x + dx, y + dy])], "#f4f7fa", 0.32);
            }
            p.material = "skin";
        };
        // Like a Vector 3, in black: slim and rounded, with the reserve towards the head, and the main canopy below it
        const container = (points, seam) => {
            p.polygon(points, "#1d1e23");
            p.strings([...points.slice(1).map((point, i) => [points[i], point]), seam], "#4b4f59", 0.22);
        };
        p.material = "skin";
        if (way === "fall") {
            // Flat on the wind, arched, with its arms and legs out
            limb([[17, 27.6], [10.8, 29], [6.6, 23]], 1.8, 1.1, jeans);
            shoe(6.4, 22.4, -80);
            arm([[28, 25.6], [32.4, 28.4], [36.6, 25.6]]);
            limb([[17.4, 28], [22.6, 29.2], [28.6, 26]], 2.3, 2.5, shirt);
            container([[28.6, 24], [27, 21.8], [19.6, 22], [17, 23.8], [16.8, 26.4], [28, 26.2]], [[23.6, 21.8], [23.2, 26]]);
            limb([[17, 28.4], [10, 30.6], [5, 25]], 2, 1.2, jeans);
            shoe(4.8, 24.4, -85);
            arm([[28, 26.4], [31.6, 30], [36, 28]]);
            head(32.4, 23, 1);
            return;
        }
        if (front) {
            for (const side of [-1, 1]) {
                limb([[24 + side * 1.5, 31], [24 + side * 2.2, 37], [24 + side * 2, 41.6]], 1.9, 1.2, jeans);
                p.blob([[24 + side * 2.2, 42.8, 1.3, 1.2]], black);
                p.strings([[[23.6 + side * 2.2, 42], [24.6 + side * 2.2, 42.8]], [[24.6 + side * 2.2, 42], [23.6 + side * 2.2, 42.8]]], red, 0.3);
                arm([[24 + side * 2.6, 22.8], [24 + side * 4.8, 18.8], [24 + side * 4, 14.4]]);
            }
            limb([[24, 23], [24, 30.6]], 3, 2.5, shirt);
            for (const side of [-1, 1]) {
                p.line(24 + side * 2, 21, 24 + side * 1.6, 31, pack, 1.4);
            }
            p.line(22.4, 25, 25.6, 25, pack, 1.2);
            // The handles that cut away the main canopy, and open the reserve
            p.box(21.4, 26.4, 1.5, 2.2, red);
            p.strings([[[25.6, 26.4], [26.8, 26.4]], [[26.8, 26.4], [26.5, 28.2]], [[26.5, 28.2], [25.6, 27.8]]], "#c9ced6", 0.4);
            head(24, 17.6, 0);
            return;
        }
        const up = way === "hang" || way === "sit";
        const swing = way === "walk" ? Math.sin(step / 6 * Math.PI * 2) * 4.6 : 0;
        const bend = way === "walk" ? Math.max(0, Math.cos(step / 6 * Math.PI * 2)) * 1.6 : 0;
        const legs = way === "sit" ? [[[24, 31], [30.4, 32.2], [33.6, 37.4]], [[24, 31], [29, 33.6], [31, 39.2]]]
            : way === "hang" ? [[[24, 31], [26.4, 36.6], [24.6, 41.6]], [[24, 31], [25, 37], [22.6, 41.8]]]
                : [[[24, 31], [24.6 - swing * 0.5, 37], [24 - swing, 42]], [[24, 31], [24.8 + swing * 0.5 + bend * 0.5, 37 - bend * 0.3], [24 + swing, 42 - bend]]];
        limb(legs[0], 1.8, 1.2, jeans);
        shoe(...legs[0][2]);
        if (up) {
            arm([[24, 22.6], [27, 19], [26.6, 14.6]]);
        }
        if (open) {
            // A harness like an Ozone Atak 2: thin and black, with blue at the hips
            p.polygon([[23.8, 20.8], [21.9, 21.2], [20.9, 23.4], [20.4, 27.6], [20.6, 31], [22, 32.4], [24, 32]], "#1d1e23");
            p.polygon([[20.5, 27.2], [21.6, 26.9], [23.8, 28], [23.8, 29.2], [22, 28.5], [21.7, 31.6], [21, 31.4], [21.1, 28.4], [20.4, 28.3]], "#1f86e0");
        } else if (!bundle) {
            container([[23.8, 20.9], [21.4, 21.4], [19.6, 23.2], [19.3, 28.8], [21, 31], [24, 30.8]], [[19.3, 25.8], [23.6, 26.2]]);
        }
        limb([[24, 22.8], [24, 30.2]], 2.4, 2.2, shirt);
        limb(legs[1], 2, 1.3, jeans);
        shoe(...legs[1][2]);
        if (open) {
            // It wraps around the thighs
            p.taper(23.6, 31, 28, 33.2, 2.25, 1.95, "#1d1e23");
            p.strings([[[22.6, 29.4], [26.6, 31]]], "#1f86e0", 0.4);
        }
        if (up) {
            // The harness, over its shoulders and around its legs
            p.line(23.4, 21, 24.6, 30, pack, 1.4);
            p.line(22, 30.6, way === "sit" ? 27.4 : 25.8, way === "sit" ? 34 : 33, pack, 1.6);
        }
        if (bundle) {
            // The canopy, gathered up over a shoulder
            p.material = "hide";
            p.blob([[19.4, 25.4, 4.4, 5.6, 14], [22.4, 21.6, 3.2, 2.2, 20]], "#d8202a");
            p.blob([[18.4, 29.4, 3.2, 3.4, 10]], "#1b1c20");
            p.material = "skin";
        }
        arm([[24, 23], ...up ? [[28, 18.8], [27.4, 14.2]] : bundle ? [[27.4, 25.6], [24.6, 21.4]] : [[23.4 - swing * 0.4, 27.4], [25 - swing * 0.7, 31.4]]]);
        head(24.6, 17.6, 1);
    }

    // Where the lines meet somebody, for each way of flying
    const HARNESS = { hang: 22, sit: 24 };

    // The value at a place along a line of [place, value] points
    const between = (place, points) => {
        const next = Math.max(1, points.findIndex(([at]) => at >= place));
        const [[start, from], [end, to]] = [points[next - 1], points[next]];
        return from + (to - from) * (place - start) / (end - start);
    };

    // Each kind of wing: how long its lines are, how far around its arc it goes on each side in radians, how deep it is
    // from front to back, how much of that it loses at the tips, how many cells it has, how many cells apart its lines are,
    // its colours, from its front at 0 to its back at 1, on its top or underneath, and how far back their bands go, from its middle at 0 to a tip at 1
    const WINGS = {
        // Like a JYRO Crossfire 3, in red with a black Powerband. It has nine cells, with a rib down the middle of each
        skydiver: {
            lines: 29, arc: 0.85, chord: 19.5, narrow: 0.3, thick: 0.15, cells: 18, apart: 2, puff: 0.9, slider: true, lining: "#d3141d",
            // How far back the black goes: furthest in the middle, then at the tips
            bands: (across) => [between(across, [[0, 0.36], [0.6, 0.24], [1, 0.32]])],
            colour: (back, top) => (top && back < 0.25 ? "#1b1c20" : "#ee1822"),
        },
        // Like an Ozone R3, in navy, with a yellow zigzag, and red behind it. It has 27 cells, with a rib down the middle of each
        speed: {
            lines: 33, arc: 0.68, chord: 14.5, narrow: 0.62, thick: 0.13, cells: 54, apart: 6,
            colour: (back) => (back < 0.25 ? "#1f4a70" : back < 0.36 ? "#e6dc22" : "#e00a12"),
            // How far back the navy goes, and then the yellow
            bands: (across) => [
                between(across, [[0, 0.93], [0.074, 0.58], [0.111, 0.46], [0.222, 0.5], [0.296, 0.33], [0.6, 0.31], [0.85, 0.46], [1, 1]]),
                between(across, [[0, 0.93], [0.037, 0.8], [0.074, 0.58], [0.185, 0.66], [0.222, 0.5], [0.6, 0.42], [0.85, 0.55], [1, 1]]),
            ],
        },
    };

    // A wing full of air, worked out in three dimensions. Heading 0 is to the right, 90 is towards you, and 180 is to the left.
    // It's all the way open at 1, and the brakes pull its back edge down.
    // The slider holds the lines together, from up against the canopy at 0, to down by the risers at 1
    function drawCanopy(p, { wing = "skydiver", heading = 40, open = 1, brake = 0, slide = 1 }) {
        const { lines, arc, narrow, thick, cells, apart, slider, colour, puff = 0, bands, lining } = WINGS[wing];
        const chord = WINGS[wing].chord * (0.6 + 0.4 * Math.min(1, slide * 2));
        const [ahead, towards] = [Math.cos(heading * Math.PI / 180), Math.sin(heading * Math.PI / 180)];
        // From forwards, up, and sideways, to across, down, and nearer, seen from a little above
        const view = (x, y, z) => {
            const near = x * towards - z * ahead;
            return [24 + x * ahead + z * towards, 43 - y * 0.995 + near * 0.1, near + y * 0.1];
        };
        const ring = { up: 5.6 + (1 - slide) * (lines - 10.6), wide: 3.4 - slide * 1.4, long: 2.4 - slide };
        // The canopy only spreads as far as the slider lets it
        const spread = Math.min(open, Math.asin(Math.min(1, (ring.wide + (lines - ring.up) * 1.05) / lines)) / arc);
        // The middle fills first, and the tips hang folded until last
        const folded = (across) => Math.max(0, Math.abs(across) - 0.3 - slide * 0.7) * (1 - slide) * 9;
        // A point on the skin, from -1 to 1 across, and 0 to 1 back
        const skin = (across, back, top, drop = 0) => {
            const deep = chord * (1 - narrow * (1 - Math.sqrt(1 - across * across * 0.98)));
            const rise = top ? thick * deep * Math.sqrt(back) * (1 - back) / 0.385 : 0;
            // Each cell is fullest in the middle, and at the front
            const full = top ? puff * Math.abs(Math.sin((across + 1) / 2 * cells / apart * Math.PI)) : 0;
            const from = lines + rise + full * (1 - back) * 0.8 - brake * back * back * chord * 0.25 - drop - folded(across);
            const angle = across * arc * spread;
            return view(chord * 0.3 - (chord - deep) * 0.4 - back * deep + full * (1 - back) ** 4, from * Math.cos(angle), from * Math.sin(angle));
        };
        const rib = (i) => i / cells * 2 - 1;
        const facing = (points) => points.reduce((sum, [x, y], i) => {
            const [nx, ny] = points[(i + 1) % points.length];
            return sum + x * ny - nx * y;
        }, 0);
        // How much light falls on it, with the sun high on the left
        const lit = ([a, b, , d]) => {
            const [[ax, ay, az], [bx, by, bz]] = [b, d].map((point) => point.map((value, i) => value - a[i]));
            const [nx, ny, nz] = [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];
            return Math.abs(nx * 0.35 + ny * 0.85 - nz * 0.4) / (Math.hypot(nx, ny, nz) || 1);
        };

        const faces = [];
        const add = (points, tint, nearer = 0) => faces.push({ points, tint, near: points.reduce((sum, [, , near]) => sum + near, nearer * 4) });
        const upper = (points, base, nearer) => {
            if (facing(points) < 0) {
                const light = lit(points);
                add(points, light > 0.6 ? lighter(base, (light - 0.6) * 0.3) : darker(base, (0.6 - light) * 0.6), nearer);
            }
        };
        // Some of the light comes through the cloth
        const lower = (points, base, nearer) => {
            const seen = facing(points) > 0;
            if (seen) {
                add(points, darker(base, 0.4 - lit(points) * 0.2), nearer);
            }
            return seen;
        };
        // Bent to follow the edges of the bands of colour
        const bent = (across, back) => {
            const [first, second = first + (1 - first) * 0.147] = bands(Math.abs(across));
            return between(back, [[0, 0], [0.07, 0.07], [0.25, first], [0.36, second], [1, 1]]);
        };
        const under = [];
        for (let i = 0; i < cells; i++) {
            const [from, to] = [rib(i), rib(i + 1)];
            const strip = (start, end, top) => [[from, start], [to, start], [to, end], [from, end]].map(([across, back]) => skin(across, bent(across, back), top));
            // The cells are open at the front, which is how the air gets in
            const nose = [skin(from, 0), skin(to, 0), skin(to, bent(to, 0.07), true), skin(from, bent(from, 0.07), true)];
            if (facing(nose) < 0) {
                add(nose, wing === "skydiver" || i % 2 ? "#23252c" : darker(natural(colour(0, true)), 0.3));
            }
            [0.07, 0.16, 0.25, 0.36, 0.48, 0.62, 0.8, 1].forEach((end, j, stops) => {
                const start = j ? stops[j - 1] : 0;
                const tint = (top) => natural(colour((start + end) / 2, top));
                if (j) {
                    upper(strip(start, end, true), tint(true));
                }
                under[i] = lower(strip(start, end, false), tint(false)) || under[i];
            });
        }
        if (lining) {
            const inside = natural(lining);
            // The openings, with a white rib in each, which show the lining
            for (let i = 0; i < cells; i += apart) {
                const [from, middle, to] = [rib(i), rib(i + apart / 2), rib(i + apart)];
                const mouth = [skin(from + 0.015, 0), skin(to - 0.015, 0), skin(middle + 0.03, 0.035, true), skin(middle - 0.03, 0.035, true)];
                if (facing(mouth) < 0) {
                    add(mouth, inside, 2);
                    add([skin(middle - 0.004, 0), skin(middle + 0.004, 0), mouth[2], mouth[3]].map((point, j) => (j < 2 ? point : skin(middle + (j === 2 ? 0.004 : -0.004), 0.035, true))), "#e6e4de", 3);
                }
            }
            // A panel hangs from each tip, with a label on it
            for (const side of [-1, 1]) {
                const panel = [[0, 0.1, 0, 0.9], [0.1, 0.25, 0.9, 2], [0.25, 0.45, 2, 2.6], [0.45, 0.75, 2.6, 2], [0.75, 1, 2, 0.2]];
                const outside = side * ahead < 0;
                for (const [start, end, first, second] of panel) {
                    add([skin(side, start, true), skin(side, end, true), skin(side, end, false, second), skin(side, start, false, first)], outside ? inside : darker(inside, 0.35), 1);
                }
                if (outside) {
                    add([skin(side, 0.2, false, 0.5), skin(side, 0.5, false, 0.5), skin(side, 0.5, false, 1.4), skin(side, 0.2, false, 1.1)], "#e3c52c", 3);
                }
            }
            const label = [skin(-0.025, 0.9, true), skin(0.025, 0.9, true), skin(0.025, 0.98, true), skin(-0.025, 0.98, true)];
            upper(label, "#b98a3a", 3);
        }
        // Four rows of lines, joined in pairs on the way down to a riser at each shoulder
        const [behind, before] = [[], []];
        for (let i = 0; i <= cells; i += apart) {
            const across = rib(i);
            const side = across < 0 ? -1 : 1;
            const group = under[Math.min(i, cells - 1)] ? before : behind;
            for (const [rows, lean] of [[[0.06, 0.32], 1], [[0.6, 0.86], -0.6]]) {
                const riser = view(lean, 5, side * 1.6);
                const ends = rows.map((back) => skin(across, back));
                // They all go through a corner of the slider
                const corner = slider ? view(lean > 0 ? ring.long : -ring.long, ring.up, side * ring.wide) : riser;
                const join = [0, 1].map((axis) => corner[axis] + ((ends[0][axis] + ends[1][axis]) / 2 - corner[axis]) * 0.6);
                group.push([corner, join], ...ends.map((end) => [join, end]));
                if (slider) {
                    group.push([riser, corner]);
                }
            }
        }
        p.strings(behind, "#6b6f78", 0.13);
        faces.sort((a, b) => a.near - b.near).forEach(({ points, tint }) => p.cloth(points, tint));
        p.strings(before, "#6b6f78", 0.13);
        const straps = [-1, 1].flatMap((side) => [1, -0.6].map((lean) => [view(0, 0, side * 1.6), view(lean, 5, side * 1.6)]));
        p.strings(straps, "#2a2c33", 0.42);
        if (slider) {
            // The wind fills it while it's up
            const { up, wide, long } = ring;
            const middle = up + (1 - slide) * 1.4;
            for (const side of [-1, 1]) {
                p.cloth([view(long, up, side * wide), view(long, middle, 0), view(-long, middle, 0), view(-long, up, side * wide)], "#1b1c20");
            }
        }
    }

    function drawJandal(p, { bitten }) {
        // With a bite out of the toe, there's less of it
        const toe = bitten ? 26.5 : 31;
        p.material = "skin";
        p.taper(17, 40, toe, 40, 2.2, bitten ? 2.4 : 2.8, "#2b7fc4");
        p.taper(17, 38.6, toe, 38.6, 1.6, bitten ? 1.7 : 2, "#e9e4d6");
        if (bitten) {
            p.taper(30.4, 41, 31.6, 41.4, 0.8, 0.6, "#2b7fc4");
        }
        p.line(22, 37.5, 26, 34, "#1d4f80", 3);
        p.line(26, 34, bitten ? 28 : 30, bitten ? 36 : 37.5, "#1d4f80", 3);
    }

    function drawWire(p) {
        for (const [x, y] of [[20, 39], [23, 38], [26, 39]]) {
            p.ring(x, y, 4, "#8a9098");
        }
        p.line(28, 36, 35, 30, "#8a9098");
        p.line(35, 30, 33, 27, "#8a9098");
    }

    function drawBiscuit(p) {
        p.material = "hide";
        p.blob([[24, 41, 5.5, 2.4]], "#b57a3c");
        p.dots([[21, 40], [24, 41], [27, 40]], "#7d4c20");
    }

    function drawCone(p) {
        p.material = "skin";
        p.polygon([[15, 42], [33, 42], [34, 44], [14, 44]], "#2f3036");
        p.polygon([[22.6, 25], [25.4, 25], [30.4, 42], [17.6, 42]], "#ea5a1c");
        p.polygon([[21.2, 30], [26.8, 30], [28.4, 35.4], [19.6, 35.4]], "#f1f0ea");
    }

    // A temporary speed limit, which might be there for years
    function drawLimit(p) {
        p.material = "skin";
        p.line(24, 22, 24, 43, "#7d828a", 1.4);
        p.line(18, 43.4, 30, 43.4, "#7d828a", 1.4);
        p.blob([[24, 14, 9, 9]], "#f6f5ef");
        p.ring(24, 14, 8.2, "#c8242b", 1.8);
        p.write("30", 24, 14.2, INK, "800 8px system-ui, sans-serif");
    }

    function drawSign(p, { name = "", won }) {
        p.material = "hide";
        p.box(23, 26, 2.4, 18, "#8a6a45");
        p.material = "skin";
        p.box(5, 9, 39, 19, won ? "#f0be2c" : "#f4f0e4");
        p.write(won ? "WINNER" : "VOTE", 24.5, 14, won ? "#7a1f16" : "#2b5f8f", "700 6px system-ui, sans-serif");
        p.write(name, 24.5, 21.8, INK, "800 7.5px system-ui, sans-serif", 36);
    }

    function drawBox(p) {
        p.material = "hide";
        p.box(13, 27, 23, 17, "#c9a36a");
        p.box(19, 28.4, 11, 1.6, "#2a211a");
        p.write("VOTES", 24.5, 37, INK, "700 6px system-ui, sans-serif");
    }

    function drawMagpie(p, { flap = 0 }) {
        const up = Math.cos(flap / 6 * Math.PI * 2);
        p.material = "feather";
        p.taper(17, 25, 5, 27, 2.6, 1.8, "#f1f1ee");
        p.taper(8, 26.6, 2, 27.4, 1.9, 1.6, "#17181c");
        p.taper(18, 25, 31, 22, 5, 3.6, "#17181c");
        p.patch([[26, 19.8, 4.6, 1.8, -14]], "#f4f4f0");
        p.blob([[33, 20.6, 4, 3.5]], "#17181c");
        p.taper(24, 22, 17, 22 - up * 15, 3.4, 1.4, "#17181c");
        p.patch([[21.5, 22 - up * 5, 2.2, 1.7]], "#f4f4f0");
        p.material = "horn";
        p.taper(36, 21, 41.5, 22, 1.4, 0.4, "#a9b1ba");
        p.eye(34, 19.8, "wide", "#c65a2a", 0.7);
    }

    // A piwakawaka, or fantail
    function drawFantail(p, { flap = 0 }) {
        const up = Math.cos(flap / 6 * Math.PI * 2);
        p.material = "feather";
        p.thick = 0.2;
        for (let i = 0; i < 7; i++) {
            const angle = Math.PI * (0.8 + i * 0.09);
            p.taper(19, 27, 19 + Math.cos(angle) * 15, 27 - Math.sin(angle) * -15, 1, 2, i > 1 && i < 5 ? "#33291f" : "#f2eee4");
        }
        p.thick = 1;
        p.taper(20, 28, 28, 26, 4.4, 4, "#c98f4e");
        p.taper(19, 25.6, 27, 23.6, 2.6, 2.4, "#6b5138");
        p.blob([[30, 23, 4, 3.6]], "#4a3a2c");
        p.patch([[31, 25.6, 2.6, 0.9]], "#f2eee4");
        p.taper(24, 25, 18, 25 - up * 9, 2.4, 1, "#5a4431");
        p.material = "horn";
        p.taper(33.4, 23.6, 36, 24, 0.8, 0.3, "#2a2420");
        p.eye(31, 22.4, "", "#1c1418", 0.7);
    }

    function drawWords(p, { say, snore, low, side }) {
        if (say) {
            p.bubble(say);
        } else {
            p.snore(snore, 34, low ? 24 : 18, side);
        }
    }

    const DRAW = {
        words: drawWords,
        wire: drawWire,
        biscuit: drawBiscuit,
        cone: drawCone,
        limit: drawLimit,
        sign: drawSign,
        box: drawBox,
        magpie: drawMagpie,
        fantail: drawFantail,
        sheep: drawSheep,
        kiwi: drawKiwi,
        chick: drawChick,
        egg: drawEgg,
        kea: drawKea,
        pukeko: drawPukeko,
        skydiver: drawSkydiver,
        canopy: drawCanopy,
        jandal: drawJandal,
        cow: drawCow,
        cat: drawCat,
        dog: drawDog,
        kakapo: drawKakapo,
        penguin: drawPenguin,
        takahe: drawTakahe,
        moa: drawMoa,
        eagle: drawEagle,
        butterfly: drawButterfly,
        balloon: drawBalloon,
    };

    // ----- Paint -----

    const channels = (colour) => [1, 3, 5].map((i) => parseInt(colour.slice(i, i + 2), 16));

    const mix = (from, to, share) => {
        const other = channels(to);
        return `#${channels(from).map((value, i) => Math.round(value + (other[i] - value) * share).toString(16).padStart(2, "0")).join("")}`;
    };

    const lighter = (colour, share) => mix(colour, "#ffffff", share);
    const darker = (colour, share) => mix(colour, "#120c18", share);

    // Less vivid, as things are in daylight
    const natural = (colour) => {
        if (!detailed()) {
            return colour;
        }
        const [r, g, b] = channels(colour);
        const grey = Math.round(r * 0.3 + g * 0.55 + b * 0.15).toString(16).padStart(2, "0");
        return mix(mix(colour, `#${grey.repeat(3)}`, 0.12), "#6a5f50", 0.06);
    };

    // The same numbers for the same part each time, so that its texture doesn't flicker as it moves
    function seeded(words) {
        let seed = 7;
        for (let i = 0; i < words.length; i++) {
            seed = Math.imul(seed ^ words.charCodeAt(i), 2654435761);
        }
        return () => {
            seed = seed + 0x6d2b79f5 | 0;
            let value = Math.imul(seed ^ seed >>> 15, 1 | seed);
            value = value + Math.imul(value ^ value >>> 7, 61 | value) ^ value;
            return ((value ^ value >>> 14) >>> 0) / 4294967296;
        };
    }

    // Specks a little lighter and darker, as in a photo
    let specks = null;
    function grain() {
        if (!specks) {
            specks = document.createElement("canvas");
            specks.width = specks.height = 128;
            const context = specks.getContext("2d");
            const image = context.createImageData(128, 128);
            const next = seeded("grain");
            for (let i = 0; i < image.data.length; i += 4) {
                const value = next() + next() - 1;
                image.data.fill(value > 0 ? 255 : 0, i, i + 3);
                image.data[i + 3] = Math.abs(value) * 16;
            }
            context.putImageData(image, 0, 0);
        }
        return specks;
    }

    // Coats that hide where one part meets the next
    const SOFT = ["wool", "fur", "feather", "wing", "hide"];

    const FONT = "600 7px system-ui, sans-serif";

    // Surfaces that every drawing can use in turn, with a margin for a part that's partly outside
    let spare = null;
    const MARGIN = 12;

    // Painted parts. Most poses only move them, so they're used again and again
    const parts = new Map();
    const MOST_PARTS = 5e7;
    let partsSize = 0;
    const EDGE = 4;

    // The shape that light falls on has this many points in each unit
    const FINE = 2;
    const FORM = SIZE * FINE;

    // The average of the points around each one, in this many rows of them
    function smooth(from, reach, rows) {
        let values = from;
        for (const [next, line, lines, long] of [[1, FORM, rows, FORM], [FORM, 1, FORM, rows]]) {
            const to = new Float32Array(from.length);
            for (let i = 0; i < lines; i++) {
                const start = i * line;
                let sum = 0;
                for (let j = 0; j < reach; j++) {
                    sum += values[start + j * next];
                }
                for (let j = 0; j < long; j++) {
                    if (j + reach < long) {
                        sum += values[start + (j + reach) * next];
                    }
                    if (j > reach) {
                        sum -= values[start + (j - reach - 1) * next];
                    }
                    to[start + j * next] = sum / (reach * 2 + 1);
                }
            }
            values = to;
        }
        return values;
    }

    class Painter {
        constructor(resolution) {
            this.resolution = resolution;
            this.material = "skin";
            this.flat = false;
            // How far parts stand out: 1 is as round as they are wide
            this.thick = 1;
            this.counts = new Map();
            this.form = new Float32Array(FORM * FORM);
            this.late = [];
            // When it began, and how many new parts it has made
            this.began = performance.now();
            this.made = 0;
            this.main = this.surface();
            if (spare?.resolution !== resolution) {
                spare = { resolution, layer: this.surface(MARGIN), edge: this.surface(MARGIN) };
            }
            this.layer = spare.layer;
            this.edge = spare.edge;
        }

        // Stop here if time is up. It always makes one new part first, so that it gets there in the end
        wait() {
            if (!whole && this.made && spent + performance.now() - this.began > MOST_SPENT) {
                throw LATER;
            }
        }

        // A canvas measured in units, with each whole number at the middle of one
        surface(margin = 0) {
            const canvas = document.createElement("canvas");
            canvas.width = canvas.height = (SIZE + margin * 2) * this.resolution;
            const context = canvas.getContext("2d");
            const origin = (margin + 0.5) * this.resolution;
            context.setTransform(this.resolution, 0, 0, this.resolution, origin, origin);
            context.lineJoin = "round";
            return context;
        }

        // Draw only where the layer already has something
        within(draw) {
            this.layer.save();
            this.layer.globalCompositeOperation = "source-atop";
            draw();
            this.layer.restore();
        }

        // Add a part, with a soft shadow on the parts behind only
        place({ image, shaded }, x, y) {
            const { main, resolution } = this;
            main.save();
            main.setTransform(1, 0, 0, 1, 0, 0);
            // Nothing goes below the ground
            main.beginPath();
            main.rect(0, 0, SIZE * resolution, FEET * resolution);
            main.clip();
            main.globalCompositeOperation = "source-atop";
            if (shaded) {
                main.drawImage(shaded, x, y);
                main.globalCompositeOperation = "source-over";
            }
            main.drawImage(image, x, y);
            main.restore();
        }

        // How far a part stands out, as if it were blown up like a balloon, from how far each point is from its edge
        relief(path, [x0, y0, x1, y1]) {
            const { resolution } = this;
            const [wide, high] = [Math.ceil((x1 - x0) * FINE) + 3, Math.ceil((y1 - y0) * FINE) + 3];
            const far = new Float32Array(wide * high);
            let most = 0;
            for (let y = 1; y < high - 1; y++) {
                for (let x = 1; x < wide - 1; x++) {
                    const i = y * wide + x;
                    // Reading pixels back from a canvas can stall for many frames, so ask about each point
                    if (this.layer.isPointInPath(path, (x0 + (x - 0.5) / FINE + MARGIN + 0.5) * resolution, (y0 + (y - 0.5) / FINE + MARGIN + 0.5) * resolution)) {
                        far[i] = Math.min(far[i - 1] + 1, far[i - wide] + 1, far[i - wide - 1] + 1.41, far[i - wide + 1] + 1.41);
                    }
                }
            }
            for (let y = high - 2; y > 0; y--) {
                for (let x = wide - 2; x > 0; x--) {
                    const i = y * wide + x;
                    if (far[i]) {
                        far[i] = Math.min(far[i], far[i + 1] + 1, far[i + wide] + 1, far[i + wide + 1] + 1.41, far[i + wide - 1] + 1.41);
                        most = Math.max(most, far[i]);
                    }
                }
            }
            const heights = far.map((value) => (value ? Math.sqrt(1 - (1 - value / (most + 0.5)) ** 2) * most / FINE : 0));
            return { heights, wide, high };
        }

        // Merge a part's relief into the rest, so that what's joined is one smooth body
        raise({ heights, wide, high }, x0, y0) {
            const { form } = this;
            const hard = !SOFT.includes(this.material);
            // It can be between two points, so that light moves as smoothly as the parts do
            const [left, top] = [(x0 + 0.5) * FINE - 1, (y0 + 0.5) * FINE - 1];
            const [column, line] = [Math.floor(left), Math.floor(top)];
            const [across, down] = [left - column, top - line];
            // How much of each of the four points around it
            const here = (1 - across) * (1 - down) * this.thick;
            const beside = across * (1 - down) * this.thick;
            const above = (1 - across) * down * this.thick;
            const corner = across * down * this.thick;
            const [firstX, lastX] = [Math.max(1, -column), Math.min(wide, FORM - column)];
            const [firstY, lastY] = [Math.max(1, -line), Math.min(high, FORM - line)];
            for (let y = firstY; y < lastY; y++) {
                for (let x = firstX; x < lastX; x++) {
                    const j = y * wide + x;
                    const height = heights[j] * here + heights[j - 1] * beside + heights[j - wide] * above + heights[j - wide - 1] * corner;
                    if (height > 0) {
                        const i = (y + line) * FORM + x + column;
                        const under = form[i];
                        // Hard parts are on top of what's behind them, and soft ones grow out of it
                        if (hard) {
                            const over = height * 1.2 + under * 0.25;
                            form[i] = under > 0 && height < 0.5 ? under + (over - under) * height * 2 : over;
                        } else {
                            const over = height + under * 0.4 + 0.2;
                            const share = clamp(0.5 + (over - under) / 3, 0, 1);
                            form[i] = under > 0 ? under + (over - under) * share + share * (1 - share) * 0.75 : over;
                        }
                    }
                }
            }
        }

        // Points spread over a shape, on a loose grid from its anchor, each with its own random numbers.
        // So when a shape changes, the points that are still in it don't, and its coat doesn't flicker
        scatter({ path, box: [x0, y0, x1, y1], anchor: [ax, ay], seed }, density) {
            const points = [];
            const gap = 1 / Math.sqrt(density);
            const scale = this.resolution;
            for (let row = Math.floor((y0 - ay) / gap); row <= (y1 - ay) / gap; row++) {
                for (let column = Math.floor((x0 - ax) / gap); column <= (x1 - ax) / gap; column++) {
                    let state = Math.imul(row + 512, 73856093) ^ Math.imul(column + 512, 19349663) ^ seed;
                    const random = () => {
                        state = Math.imul(state ^ state >>> 15, 0x2c1b3c6d) + 0x6d2b79f5 | 0;
                        return ((state ^ state >>> 13) >>> 0) / 4294967296;
                    };
                    random();
                    const [x, y] = [ax + (column + random()) * gap, ay + (row + random()) * gap];
                    if (this.layer.isPointInPath(path, (x + MARGIN + 0.5) * scale, (y + MARGIN + 0.5) * scale)) {
                        points.push([x, y, random]);
                    }
                }
            }
            return points;
        }

        // The numbers in a shape are relative to the top left of its box, so it's the same wherever it is
        fill(path, box, colour, shape, anchor = box) {
            const { resolution } = this;
            const name = `${this.material}${colour}`;
            const count = this.counts.get(name) || 0;
            this.counts.set(name, count + 1);
            const key = `${resolution}${this.flat ? "_" : ""}${name}${count} ${shape.map((value) => value.toFixed(2))}`;
            let part = parts.get(key);
            if (part) {
                parts.delete(key);
            } else {
                this.wait();
                this.made += 1;
                this.texture(path, box, colour, seeded(name + count), anchor);
                part = this.crop(box);
                part.relief = this.flat ? null : this.relief(path, box);
                partsSize += part.size;
                for (const [oldest, { size }] of parts) {
                    if (partsSize < MOST_PARTS) {
                        break;
                    }
                    partsSize -= size;
                    parts.delete(oldest);
                }
            }
            parts.set(key, part);
            if (part.relief) {
                this.raise(part.relief, box[0], box[1]);
            }
            this.place(part, (box[0] + 0.5 - EDGE) * resolution, (box[1] + 0.5 - EDGE) * resolution);
        }

        // A copy of what's on the layer, with room for fur that sticks out, and another with a soft shadow
        crop([x0, y0, x1, y1]) {
            const { resolution } = this;
            const soft = SOFT.includes(this.material);
            const width = Math.ceil((x1 - x0 + EDGE * 2) * resolution);
            const height = Math.ceil((y1 - y0 + EDGE * 2) * resolution);
            const copy = (source, x, y, shadow) => {
                const canvas = document.createElement("canvas");
                Object.assign(canvas, { width, height });
                const context = canvas.getContext("2d");
                if (shadow) {
                    context.shadowColor = `rgb(12 8 16 / ${soft ? 0.22 : 0.42})`;
                    context.shadowBlur = resolution * (soft ? 2.6 : 1.5);
                    context.shadowOffsetX = resolution * 0.3;
                    context.shadowOffsetY = resolution * 0.6;
                }
                context.drawImage(source, x, y);
                return canvas;
            };
            const origin = MARGIN + 0.5 - EDGE;
            const image = copy(this.layer.canvas, -(x0 + origin) * resolution, -(y0 + origin) * resolution);
            const shaded = this.flat ? null : copy(image, 0, 0, true);
            return { image, shaded, size: 4 * width * height * (shaded ? 2 : 1) };
        }

        // Light, shadow, and a texture for each material
        texture(path, box, colour, random, anchor) {
            const { layer, material } = this;
            const [x0, y0, x1, y1] = box;
            const part = { path, box, random, anchor, seed: random() * 4294967296 | 0 };

            const [w, h] = [x1 - x0, y1 - y0];
            const small = Math.min(w, h);
            const wool = material === "wool";
            const hard = material === "horn" || material === "shell";
            const fill = wool ? "#d8ccb4" : natural(colour);
            // Daylight is warm, and shadows are cool
            const dark = wool ? "#6b5f50" : mix(fill, "#0d0b14", 0.68);
            const bright = wool ? "#fbf4e4" : mix(fill, "#fff4df", hard ? 0.36 : 0.3);
            layer.clearRect(-MARGIN - 1, -MARGIN - 1, SIZE + MARGIN * 2 + 2, SIZE + MARGIN * 2 + 2);
            layer.fillStyle = hard ? fill : mix(dark, fill, 0.86);
            layer.fill(path);

            // Patches a little lighter and darker, as no coat is all one colour
            const [p1, p2, p3] = [random() * 6, random() * 6, random() * 6];
            const mottle = (left, top) => {
                const [x, y] = [left - anchor[0], top - anchor[1]];
                return Math.sin(x * 0.9 + p1 + Math.sin(y * 0.7 + p2)) * Math.sin(y * 1.1 - x * 0.4 + p3);
            };

            // Fine strokes are grouped by tone, as many small paths are slow
            const tones = [0, 0.17, 0.33, 0.5, 0.67, 0.83, 1].map((tone) => (tone < 0.5 ? mix(dark, fill, tone * 2) : mix(fill, bright, tone * 2 - 1)));
            const toned = (density, width, alpha, trace, vary = 0.5) => {
                const groups = tones.map(() => new Path2D());
                for (const [x, y, random] of this.scatter(part, density)) {
                    const tone = clamp(0.5 + (random() - 0.5) * vary + mottle(x, y) * 0.12, 0, 0.999);
                    trace(groups[Math.floor(tone * tones.length)], x, y, random);
                }
                layer.lineCap = "round";
                layer.lineWidth = width;
                layer.globalAlpha = alpha;
                groups.forEach((group, i) => {
                    layer.strokeStyle = tones[i];
                    layer.stroke(group);
                });
                layer.globalAlpha = 1;
            };
            // Hairs lie back and down, and each one bends its own way
            const hair = (least, most, fall) => (path, x, y, random) => {
                const length = least + random() * (most - least);
                const angle = fall + (random() - 0.5) * 0.5 + mottle(x, y) * 0.3;
                path.moveTo(x, y);
                path.quadraticCurveTo(x - length * 0.55, y + length * fall * 0.3, x - length * Math.cos(angle), y + length * Math.sin(angle));
            };

            if (wool) {
                toned(4.4, 0.26, 0.8, (path, x, y, random) => {
                    const start = random() * 6.3;
                    const radius = 0.25 + random() * 0.5;
                    path.moveTo(x + Math.cos(start) * radius, y + Math.sin(start) * radius);
                    path.arc(x, y, radius, start, start + 2 + random() * 2.5);
                }, 0.7);
            } else if (material === "fur") {
                toned(5, 0.2, 0.6, hair(1.4, 3, 0.62), 0.6);
                toned(6, 0.1, 0.8, hair(1, 2.6, 0.55), 0.8);
            } else if (material === "feather" || material === "wing") {
                // The soft vanes, then the edges of the bigger feathers, in rows from the head to the tail
                this.within(() => toned(6, 0.12, 0.6, hair(0.4, 1.1, 0.65), 0.7));
                toned(1.5, 0.12, 0.5, hair(0.3, 0.7, 0.65), 0.5);
                if (material === "wing") {
                    this.within(() => this.plumage(part, dark, bright));
                }
            } else if (material === "hide") {
                this.within(() => toned(7.5, 0.11, 0.6, hair(0.35, 0.95, 0.5), 0.7));
                toned(1.5, 0.11, 0.5, hair(0.3, 0.6, 0.5), 0.5);
            } else if (material === "scale") {
                this.within(() => {
                    // Bands across a leg
                    layer.lineWidth = 0.12;
                    layer.strokeStyle = dark;
                    layer.globalAlpha = 0.45;
                    layer.beginPath();
                    const flat = w > h;
                    for (let i = 0.4; i < Math.max(w, h); i += 0.55 + random() * 0.25) {
                        layer.moveTo(flat ? x0 + i : x0, flat ? y0 : y0 + i);
                        layer.quadraticCurveTo(flat ? x0 + i + 0.3 : x0 + w / 2, flat ? y0 + h / 2 : y0 + i + 0.35, flat ? x0 + i : x1, flat ? y1 : y0 + i);
                    }
                    layer.stroke();
                    layer.globalAlpha = 1;
                });
            } else if (material === "skin") {
                this.within(() => toned(6, 0.1, 0.22, (path, x, y) => {
                    path.moveTo(x, y);
                    path.lineTo(x - 0.2, y + 0.2);
                }));
            } else {
                // Growth lines along horn, which a shell doesn't have
                if (material === "horn") {
                    this.within(() => toned(3, 0.09, 0.3, (path, x, y) => {
                        path.moveTo(x, y);
                        path.lineTo(x - (w > h ? 1.6 : 0.2), y + (w > h ? 0.1 : 1.2));
                    }));
                }
                this.within(() => {
                    const [x, y] = [x0 + w * 0.42, y0 + h * 0.24];
                    const shine = layer.createRadialGradient(x, y, 0, x, y, Math.max(w, h) * 0.24);
                    shine.addColorStop(0, "rgb(255 252 244 / 0.55)");
                    shine.addColorStop(0.4, "rgb(255 252 244 / 0.18)");
                    shine.addColorStop(1, "rgb(255 252 244 / 0)");
                    layer.fillStyle = shine;
                    layer.fillRect(x0, y0, w, h);
                });
            }
        }

        // The edges of feathers, each with the next one's shadow behind it. They get longer towards the tip of the wing
        plumage({ path, box: [x0, y0, x1, y1], random }, dark, bright) {
            const { layer, resolution } = this;
            const [shadows, edges, shafts] = [new Path2D(), new Path2D(), new Path2D()];
            // Along the way they lie, and across it
            const [ax, ay] = [-0.62, 0.785];
            const [middleX, middleY] = [(x0 + x1) / 2, (y0 + y1) / 2];
            const reach = Math.hypot(x1 - x0, y1 - y0) / 2;
            let row = 0;
            for (let along = -reach; along < reach; row++) {
                const far = (along + reach) / (reach * 2);
                const length = 0.9 + far * far * 3.4;
                const half = 0.62 + far * 0.16;
                for (let across = -reach + (row % 2) * half; across < reach; across += half * 2) {
                    const [u, v] = [along + (random() - 0.5) * 0.45, across + (random() - 0.5) * 0.3];
                    const [x, y] = [middleX + ax * u - ay * v, middleY + ay * u + ax * v];
                    if (!layer.isPointInPath(path, (x + MARGIN + 0.5) * resolution, (y + MARGIN + 0.5) * resolution)) {
                        continue;
                    }
                    const tip = (target, size, on) => {
                        const at = (a, b) => [x + ax * a - ay * b, y + ay * a + ax * b];
                        target.moveTo(...at(on - length * 0.55, -size));
                        target.bezierCurveTo(...at(on + length * 0.25, -size), ...at(on + length * 0.35, size), ...at(on - length * 0.55, size));
                    };
                    tip(shadows, half * 1.05, 0.14);
                    tip(edges, half * 0.92, 0);
                    if (length > 1.6) {
                        shafts.moveTo(x + ax * length * 0.1, y + ay * length * 0.1);
                        shafts.lineTo(x - ax * length * 0.7, y - ay * length * 0.7);
                    }
                }
                along += length * 0.62;
            }
            layer.lineCap = "round";
            for (const [group, colour, width, alpha] of [[shadows, dark, 0.24, 0.42], [edges, bright, 0.1, 0.4], [shafts, dark, 0.09, 0.35]]) {
                layer.globalAlpha = alpha;
                layer.strokeStyle = colour;
                layer.lineWidth = width;
                layer.stroke(group);
            }
            layer.globalAlpha = 1;
        }

        blob(ellipses, fill) {
            const path = new Path2D();
            const box = [SIZE, SIZE, 0, 0];
            for (const [x, y, rx, ry = rx, degrees = 0] of ellipses) {
                const angle = degrees * Math.PI / 180;
                path.moveTo(x + rx * Math.cos(angle), y + rx * Math.sin(angle));
                path.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
                const w = Math.hypot(rx * Math.cos(angle), ry * Math.sin(angle));
                const h = Math.hypot(rx * Math.sin(angle), ry * Math.cos(angle));
                box.splice(0, 4, Math.min(box[0], x - w), Math.min(box[1], y - h), Math.max(box[2], x + w), Math.max(box[3], y + h));
            }
            this.fill(path, box, fill, ellipses.flatMap(([x, y, ...rest]) => [x - box[0], y - box[1], ...rest]), ellipses[0]);
        }

        // A marking on what's already there
        patch(ellipses, fill) {
            this.flat = true;
            this.blob(ellipses, fill);
            this.flat = false;
        }

        polygon(points, fill) {
            const path = new Path2D();
            const last = points[points.length - 1];
            // What grows is curved, and what's made has corners
            const grown = SOFT.includes(this.material) || this.material === "horn";
            path.moveTo((last[0] + points[0][0]) / 2, (last[1] + points[0][1]) / 2);
            points.forEach(([x, y], i) => {
                const next = points[(i + 1) % points.length];
                const middle = [(x + next[0]) / 2, (y + next[1]) / 2];
                if (grown) {
                    path.quadraticCurveTo(x, y, ...middle);
                } else {
                    path.arcTo(x, y, ...middle, 0.9);
                    path.lineTo(...middle);
                }
            });
            path.closePath();
            const xs = points.map(([x]) => x);
            const ys = points.map(([, y]) => y);
            const [left, top] = [Math.min(...xs), Math.min(...ys)];
            this.fill(path, [left, top, Math.max(...xs), Math.max(...ys)], fill, points.flatMap(([x, y]) => [x - left, y - top]));
        }

        box(x, y, width, height, fill) {
            const path = new Path2D();
            path.roundRect(x - 0.5, y - 0.5, width, height, Math.min(width, height) * 0.35);
            this.fill(path, [x - 0.5, y - 0.5, x + width - 0.5, y + height - 0.5], fill, [width, height]);
        }

        // Narrowing from one end to the other, with a bend
        taper(x0, y0, x1, y1, from, to, fill, bend = 0) {
            const angle = Math.atan2(y1 - y0, x1 - x0);
            const [nx, ny] = [-Math.sin(angle), Math.cos(angle)];
            const [mx, my] = [(x0 + x1) / 2 - nx * bend, (y0 + y1) / 2 - ny * bend];
            const middle = (from + to) / 2;
            const path = new Path2D();
            path.moveTo(x0 + nx * from, y0 + ny * from);
            path.quadraticCurveTo(mx + nx * middle, my + ny * middle, x1 + nx * to, y1 + ny * to);
            path.arc(x1, y1, to, angle + Math.PI / 2, angle - Math.PI / 2, true);
            path.quadraticCurveTo(mx - nx * middle, my - ny * middle, x0 - nx * from, y0 - ny * from);
            path.arc(x0, y0, from, angle - Math.PI / 2, angle + Math.PI / 2, true);
            path.closePath();
            const wide = Math.max(from, to);
            this.fill(path, [Math.min(x0, x1) - wide, Math.min(y0, y1) - wide, Math.max(x0, x1) + wide, Math.max(y0, y1) + wide], fill, [x1 - x0, y1 - y0, from, to, bend], [x0, y0]);
        }

        limb(x0, y0, x1, y1, radius, fill) {
            this.taper(x0, y0, x1, y1, radius * 1.05, radius * 0.85, fill);
        }

        trace(points, colour, width) {
            const { main } = this;
            main.save();
            main.globalAlpha = detailed() ? 0.75 : 1;
            main.lineCap = "round";
            main.strokeStyle = main.fillStyle = natural(colour);
            main.lineWidth = Math.max(0.3, width * 0.55);
            main.beginPath();
            if (points.length === 1) {
                main.arc(...points[0], 0.65, 0, Math.PI * 2);
                main.fill();
            } else {
                main.moveTo(...points[0]);
                points.slice(1).forEach((point) => main.lineTo(...point));
                main.stroke();
            }
            main.restore();
        }

        // Fine straight lines, all at once
        strings(pairs, colour, width) {
            const { main } = this;
            main.save();
            main.lineCap = "round";
            main.strokeStyle = colour;
            main.lineWidth = width;
            main.beginPath();
            for (const [[x0, y0], [x1, y1]] of pairs) {
                main.moveTo(x0, y0);
                main.lineTo(x1, y1);
            }
            main.stroke();
            main.restore();
        }

        // A piece of cloth with air behind it, which is darker at the seams on its first and third sides
        cloth(points, colour) {
            const { main } = this;
            const [a, b, c, d] = points;
            const [x, y] = [(a[0] + d[0]) / 2, (a[1] + d[1]) / 2];
            // Straight across from the first seam, however far the piece leans
            const [sx, sy] = [d[0] - a[0], d[1] - a[1]];
            const long = Math.hypot(sx, sy) || 1;
            const wide = ((b[0] + c[0]) / 2 - x) * -sy / long + ((b[1] + c[1]) / 2 - y) * sx / long;
            const puff = main.createLinearGradient(x, y, x - sy / long * wide, y + sx / long * wide);
            puff.addColorStop(0, darker(colour, 0.24));
            puff.addColorStop(0.3, colour);
            puff.addColorStop(0.55, lighter(colour, 0.08));
            puff.addColorStop(1, darker(colour, 0.16));
            main.save();
            main.beginPath();
            points.forEach(([x, y]) => main.lineTo(x, y));
            main.closePath();
            main.lineJoin = "round";
            main.lineWidth = 0.12;
            main.fillStyle = main.strokeStyle = puff;
            main.fill();
            main.stroke();
            main.restore();
        }

        line(x0, y0, x1, y1, colour, width = 1) {
            const middle = (width - 1) / 2;
            this.trace([[x0, y0 + middle], [x1, y1 + middle]], colour, width);
        }

        dot(x, y, colour) {
            this.trace([[x, y]], colour, 1);
        }

        // Dots that touch make a line
        dots(points, colour) {
            let run = [];
            points.forEach((point, i) => {
                run.push(point);
                const next = points[i + 1];
                if (!next || Math.hypot(next[0] - point[0], next[1] - point[1]) > 1.5) {
                    this.trace(run, colour, 0.8);
                    run = [];
                }
            });
        }

        // Eyes go on last, as they shine whatever the light is
        eye(...details) {
            this.late.push(() => this.drawEye(...details));
        }

        openEye(ex, ey, disc, wide, ring, orbit) {
            const { main } = this;
            // An iris that's darker around its edge, under a lid, with the sky in it
            const radius = ring ? 1.65 : 1.35;
            disc(0, 0, radius + 0.75, "rgb(16 10 12 / 0.2)");
            disc(0, 0, radius + 0.42, orbit || "rgb(16 10 12 / 0.45)");
            disc(0, 0, radius + 0.14, "#120c0e");
            if (wide) {
                disc(0, 0, radius + 0.25, "#efe9dd");
            }
            const inside = wide ? radius * 0.82 : radius;
            const colour = ring || "#4a2d1c";
            const iris = main.createRadialGradient(ex + 0.1, ey + 0.5, 0, ex, ey, inside);
            iris.addColorStop(0, lighter(colour, 0.18));
            iris.addColorStop(0.6, natural(colour));
            iris.addColorStop(1, darker(colour, 0.7));
            disc(0, 0, inside, iris);
            disc(0, 0, inside * (ring ? 0.52 : 0.62), "#070506");
            // The lid's shadow
            main.lineWidth = 0.4;
            main.strokeStyle = "rgb(8 5 8 / 0.65)";
            main.beginPath();
            main.arc(ex, ey, inside - 0.05, Math.PI * 1.08, Math.PI * 1.92);
            main.stroke();
            disc(-0.42, -0.5, 0.3, "rgb(255 255 255 / 0.95)");
            disc(0.45, 0.55, 0.2, "rgb(200 220 240 / 0.35)");
        }

        drawEye(x, y, eye, ring, size = 1, orbit = "") {
            const { main } = this;
            const disc = (dx, dy, radius, colour) => {
                main.fillStyle = colour;
                main.beginPath();
                main.arc(x + 0.3 + dx, y + 0.2 + dy, radius, 0, Math.PI * 2);
                main.fill();
            };
            main.save();
            const zoom = !ring && !orbit && eye !== "wide" ? 0.56 : size * 0.86;
            main.translate(x + 0.3, y + 0.2);
            main.scale(zoom, zoom);
            main.translate(-x - 0.3, -y - 0.2);
            main.strokeStyle = "#1c1418";
            main.lineCap = "round";
            main.lineWidth = 0.55;
            main.beginPath();
            if (eye === "shut") {
                main.arc(x + 0.3, y, 1.5, 0.35, Math.PI - 0.35);
                main.stroke();
            } else if (eye === "dizzy") {
                main.moveTo(x - 1, y - 1);
                main.lineTo(x + 1.4, y + 1.4);
                main.moveTo(x + 1.4, y - 1);
                main.lineTo(x - 1, y + 1.4);
                main.stroke();
            } else {
                this.openEye(x + 0.3, y + 0.2, disc, eye === "wide", ring, orbit);
            }
            if (this.brow) {
                const high = y - 2.2 - this.brow * 1.6;
                for (const [colour, width] of [["#1c1418", 1.7], ["#f6efe0", 0.9]]) {
                    main.strokeStyle = colour;
                    main.lineWidth = width;
                    main.beginPath();
                    main.moveTo(x - 1.6, high + 0.6);
                    main.quadraticCurveTo(x + 0.4, high - 1.1, x + 2.4, high + 0.5);
                    main.stroke();
                }
            }
            main.restore();
        }

        // One light over the whole drawing, from above and a little behind, and the grain of a photo
        finish() {
            const { main, edge } = this;
            // Only the rows with something in them, and room for the hairs around it
            const first = this.form.findIndex((height) => height > 0);
            if (first < 0) {
                return;
            }
            const last = this.form.findLastIndex((height) => height > 0);
            const start = Math.max(0, Math.floor(first / FORM) - 8);
            const rows = Math.min(FORM, Math.floor(last / FORM) + 9) - start;
            const form = this.form.subarray(start * FORM, (start + rows) * FORM);
            const near = smooth(smooth(form, 1, rows), 1, rows);
            // How deep each point is among what's around it, as less light gets into hollows
            const around = smooth(near, 4, rows);
            const lit = new Float32Array(form.length);
            const known = new Uint8Array(form.length);
            for (let y = 1; y < rows - 1; y++) {
                for (let x = 1; x < FORM - 1; x++) {
                    const i = y * FORM + x;
                    if (form[i]) {
                        const across = (near[i - 1] - near[i + 1]) * FINE / 2;
                        const down = (near[i - FORM] - near[i + FORM]) * FINE / 2;
                        const size = Math.sqrt(across * across + down * down + 1);
                        const light = (across * -0.22 + down * -0.72 + 0.66) / size;
                        // Some comes back up from the ground
                        const bounce = Math.max(0, down / size) ** 2 * (0.2 + 0.4 * clamp((y + start) / FINE - 35, 0, 9) / 9);
                        lit[i] = light - 0.62 + bounce - clamp((around[i] - near[i]) * 0.1, 0, 0.3);
                        known[i] = 1;
                    }
                }
            }
            // Hairs that stick out are lit like where they grow
            let edges = [];
            for (let i = FORM; i < FORM * (rows - 1); i++) {
                if (!known[i] && (known[i - 1] || known[i + 1] || known[i - FORM] || known[i + FORM])) {
                    edges.push(i);
                }
            }
            for (let pass = 0; pass < 4; pass++) {
                const further = [];
                const values = edges.map((i) => {
                    let sum = 0;
                    let count = 0;
                    for (const j of [i - 1, i + 1, i - FORM, i + FORM]) {
                        if (known[j]) {
                            sum += lit[j];
                            count += 1;
                        } else {
                            further.push(j);
                        }
                    }
                    return sum / count;
                });
                edges.forEach((i, n) => {
                    lit[i] = values[n];
                    known[i] = 1;
                });
                edges = [...new Set(further)].filter((i) => !known[i] && i >= FORM && i < FORM * (rows - 1));
            }
            const size = main.canvas.width;
            main.save();
            main.setTransform(1, 0, 0, 1, 0, 0);
            main.imageSmoothingQuality = "high";
            const image = new ImageData(FORM, rows);
            const cast = new Uint32Array(image.data.buffer);
            // Each colour is written with its opacity first, then blue, green, and red
            const shine = (colour, strength, most) => {
                for (let i = 0; i < cast.length; i++) {
                    cast[i] = (clamp(lit[i] * strength, 0, most) * 255 << 24 | colour) >>> 0;
                }
                // A new canvas each time, as changing one that's still being drawn from can hold up the page
                const lamp = Object.assign(document.createElement("canvas"), { width: FORM, height: FORM });
                lamp.getContext("2d").putImageData(image, 0, start);
                return lamp;
            };
            const shadow = shine(0x160a0e, -1.05, 0.68);
            main.globalCompositeOperation = "source-atop";
            main.drawImage(shadow, 0, 0, size, size);
            main.fillStyle = main.createPattern(grain(), "repeat");
            main.fillRect(0, 0, size, size);

            // Light brings out the colour that's there. It's worked out on a solid copy, as on a hair's faint edge it would be white
            const glow = shine(0xd8f2ff, 2.6, 0.95);
            edge.save();
            edge.setTransform(1, 0, 0, 1, 0, 0);
            edge.clearRect(0, 0, edge.canvas.width, edge.canvas.height);
            edge.globalCompositeOperation = "destination-over";
            for (let i = 0; i < 4; i++) {
                edge.drawImage(main.canvas, 0, 0);
            }
            edge.globalCompositeOperation = "soft-light";
            edge.drawImage(glow, 0, 0, size, size);
            edge.restore();
            main.drawImage(edge.canvas, 0, 0, size, size, 0, 0, size, size);
            main.restore();
        }

        heart(x, y) {
            const path = new Path2D();
            path.moveTo(x, y + 2.4);
            path.bezierCurveTo(x - 4, y - 0.6, x - 1.6, y - 2.8, x, y - 0.8);
            path.bezierCurveTo(x + 1.6, y - 2.8, x + 4, y - 0.6, x, y + 2.4);
            this.material = "shell";
            this.fill(path, [x - 2.6, y - 2, x + 2.6, y + 2.4], "#e8485a", []);
        }

        ring(x, y, radius, colour, width = 0.8) {
            const { main } = this;
            main.save();
            main.strokeStyle = natural(colour);
            main.lineWidth = width;
            main.beginPath();
            main.arc(x, y, radius, 0, Math.PI * 2);
            main.stroke();
            main.restore();
        }

        // Part of a sound wave
        ripple(x, y, radius) {
            const { main } = this;
            main.save();
            main.strokeStyle = "rgb(120 140 90 / 0.7)";
            main.lineWidth = 0.8;
            main.beginPath();
            main.arc(x, y, radius, -0.8, 0.8);
            main.stroke();
            main.restore();
        }

        write(words, x, y, colour, font, most = 44) {
            const { main } = this;
            main.save();
            main.font = font;
            main.fillStyle = colour;
            main.textAlign = "center";
            main.textBaseline = "middle";
            main.fillText(words, x, y, most);
            main.restore();
        }

        // Long ones go on two lines
        bubble(words) {
            const { main } = this;
            const middle = words.length / 2;
            const spaces = [...words.matchAll(/ /g)].map(({ index }) => index);
            const split = words.length > 11 && spaces.sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle))[0];
            const lines = split ? [words.slice(0, split), words.slice(split + 1)] : [words];
            const font = split ? "600 5.6px system-ui, sans-serif" : FONT;
            main.save();
            main.font = font;
            const half = Math.min(23, Math.max(...lines.map((line) => main.measureText(line).width)) / 2 + 2.5);
            main.beginPath();
            main.roundRect(23.5 - half, 0.2, half * 2, split ? 12.4 : 10, 3);
            const bottom = split ? 12.6 : 10;
            main.moveTo(25, bottom);
            main.lineTo(27.5, bottom + 3);
            main.lineTo(29, bottom);
            main.strokeStyle = "#37323d";
            main.lineWidth = 0.9;
            main.stroke();
            main.fillStyle = "#fdfaf1";
            main.fill();
            main.restore();
            lines.forEach((line, i) => this.write(line, 23.5, split ? 3.7 + i * 5.6 : 5.6, INK, font));
        }

        snore(phase, x, y, side) {
            for (let i = 0; i <= phase; i++) {
                this.write("z", 24 + side * (x - 24 + i * 4), y - i * 6 + 2, "#7f8fe0", `italic 700 ${6 + i * 1.5}px Georgia, serif`);
            }
        }
    }

    // The same shapes in flat colours, with no texture, light, or shadow
    class FlatPainter extends Painter {
        // With no shading, a pale part wouldn't show on a white page. A marking has the rest of the animal around it
        tint(colour) {
            if (this.material === "wool") {
                return "#e3d8c3";
            }
            const pale = !this.flat && channels(colour).every((value) => value >= 224);
            return pale ? darker(colour, 0.1) : colour;
        }

        fill(path, box, colour) {
            const { main } = this;
            main.save();
            // Nothing goes below the ground
            main.beginPath();
            main.rect(-0.5, -0.5, SIZE, FEET);
            main.clip();
            main.fillStyle = this.tint(colour);
            main.fill(path);
            main.restore();
        }

        cloth(points, colour) {
            const { main } = this;
            main.save();
            main.beginPath();
            points.forEach(([x, y]) => main.lineTo(x, y));
            main.closePath();
            main.lineWidth = 0.12;
            main.fillStyle = main.strokeStyle = colour;
            main.fill();
            main.stroke();
            main.restore();
        }

        openEye(ex, ey, disc, wide, ring, orbit) {
            const radius = ring ? 1.65 : 1.35;
            if (orbit) {
                disc(0, 0, radius + 0.5, orbit);
            }
            disc(0, 0, radius + 0.2, "#120c0e");
            if (wide) {
                disc(0, 0, radius + 0.1, "#efe9dd");
                disc(0, 0, radius * 0.7, "#120c0e");
            } else if (ring) {
                disc(0, 0, radius, ring);
                disc(0, 0, radius * 0.52, "#120c0e");
            }
            disc(-0.42, -0.5, 0.4, "#ffffff");
        }

        finish() {
            // There's no light to add
        }
    }

    // Drawings with no light on them, or with their own
    const PLAIN = ["words", "canopy", "sign", "limit"];

    const frames = new Map();

    // Milliseconds spent on new drawings lately. After this many in a frame, the rest wait for the next one
    let spent = 0;
    const MOST_SPENT = 4;

    // When there's no next frame, a drawing can't wait
    let whole = false;

    // What a drawing throws to stop where it is. Its parts are kept, so the next try gets further
    const LATER = new Error("Kiwi JS: this drawing carries on in the next frame");

    function complete(draw) {
        whole = true;
        try {
            draw();
        } finally {
            whole = false;
        }
    }

    function paint(kind, pose, resolution) {
        const painter = detailed() ? new Painter(resolution) : new FlatPainter(resolution);
        painter.brow = pose.brow || 0;
        DRAW[kind](painter, pose);
        painter.wait();
        if (!PLAIN.includes(kind)) {
            painter.finish();
        }
        painter.late.forEach((draw) => draw());
        if (pose.heart) {
            painter.heart(42, 8 - pose.heart);
        }
        if (pose.sneeze) {
            painter.dots([[42, 29], [44, 27], [45, 30], [43, 32], [46, 28], [46, 33]], "#7fb8e8");
        }
        if (pose.drips) {
            painter.dots([[5, 20], [9, 14], [16, 10], [31, 9], [39, 13], [44, 19]].map(([x, y]) => [x, y + pose.drips]), "#6aa0d8");
        }
        if (pose.dirt) {
            painter.dots([[10, 38], [6, 34], [3, 37], [8, 31], [1, 32]].map(([x, y], i) => [x - pose.dirt * 1.2, y - Math.sin(pose.dirt * 0.8 + i) * 4]), "#5a4330");
        }
        return painter.main.canvas;
    }

    // Poses change in steps, so there are few enough of them to keep the latest.
    // Returns the last one again, or null if there isn't one, when there's no time left to draw
    function frame(kind, pose, size = 1, last = null) {
        const resolution = clamp(Math.ceil(options.scale * size * (window.devicePixelRatio || 1)), 2, 8);
        const key = `${options.style}${resolution}${kind}${JSON.stringify(pose)}`;
        let image = frames.get(key);
        if (image) {
            frames.delete(key);
        } else if (!whole && spent > MOST_SPENT) {
            return last;
        } else {
            const began = performance.now();
            try {
                image = paint(kind, pose, resolution);
            } catch (error) {
                if (error !== LATER) {
                    throw error;
                }
                return last;
            } finally {
                spent += performance.now() - began;
            }
            // About 120 megabytes of them at most
            const most = Math.min(1500, 1.2e8 / (4 * (SIZE * resolution) ** 2));
            while (frames.size >= most) {
                frames.delete(frames.keys().next().value);
            }
        }
        frames.set(key, image);
        return [key, image];
    }

    // ----- The world -----

    const LEDGES = "h1, h2, h3, h4, img, video, canvas, iframe, button, table, pre, blockquote, figure, hr, [data-ledge]";
    const GRAVITY = 1100;
    const FLOOR = { floor: true };
    const MOST = 40;

    const STYLE = `
        :host {
            all: initial !important;
            position: fixed !important;
            inset: 0 !important;
            z-index: 2147483647 !important;
            overflow: hidden !important;
            pointer-events: none !important;
        }
        canvas {
            position: absolute;
            inset: 0 auto auto 0;
            will-change: transform;
        }
        i {
            position: absolute;
            inset: 0 auto auto 0;
            pointer-events: auto;
            touch-action: none;
            cursor: grab;
            user-select: none;
            -webkit-user-select: none;
            -webkit-tap-highlight-color: transparent;
        }
        b {
            position: absolute;
            inset: 0 auto auto 0;
            background: radial-gradient(closest-side, rgb(10 6 10 / 0.5), rgb(10 6 10 / 0));
            will-change: transform;
        }
        i:active {
            cursor: grabbing;
        }
        @media print {
            :host {
                display: none !important;
            }
        }
    `;

    // Shadows on the ground that match the flat drawings
    const FLAT_STYLE = `
        b {
            border-radius: 50%;
            background: rgb(42 37 34 / 0.22);
        }
    `;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const random = (low, high) => low + Math.random() * (high - low);
    const chance = (odds) => Math.random() < odds;
    const pick = (list) => list[Math.floor(Math.random() * list.length)];

    // Drawing calls this for every point, and in WebKit, Math.min() and Math.max() are slower
    function clamp(value, low, high) {
        const most = value > high ? high : value;
        return most < low ? low : most;
    }


    let options = { style: "flat", scale: 2, ledges: LEDGES, mischief: true, events: true, speech: false, most: 4 };
    const detailed = () => options.style === "detailed";
    let host = null;
    let root = null;
    let sheet = null;
    let pets = [];
    let props = [];
    let ledges = [];
    let paused = false;
    let request = 0;
    let first = 0;
    let lastTime = 0;
    let lastScan = 0;
    let nextEvent = 0;
    let nextVisit = 0;
    let width = 0;
    let height = 0;

    // Where an element's top edge is. For a heading, that's its words, not the whole width of the page
    function measure(element) {
        if (!element.isConnected) {
            return null;
        }
        if (/^H[1-6]$/.test(element.tagName)) {
            const range = document.createRange();
            range.selectNodeContents(element);
            const box = range.getBoundingClientRect();
            const gap = parseFloat(getComputedStyle(element).fontSize) * 0.2;
            return { left: box.left, right: box.right, top: box.top + gap };
        }
        const box = element.getBoundingClientRect();
        return { left: box.left, right: box.right, top: box.top };
    }

    const roomy = (box) => box && box.right - box.left >= 24 * options.scale;

    function scan() {
        ledges = [];
        for (const element of [...document.querySelectorAll(options.ledges)].slice(0, 400)) {
            const box = measure(element);
            if (!roomy(box) || box.top < 24 * options.scale || box.top > height - 16
                || box.right < 0 || box.left > width) {
                continue;
            }
            // Leave out what's hidden, scrolled out of its box, or behind something else
            const top = document.elementFromPoint(clamp((box.left + box.right) / 2, 1, width - 1), box.top + 2);
            if (top && (top === host || element.contains(top) || top.contains(element))
                && (!element.checkVisibility || element.checkVisibility({ visibilityProperty: true, opacityProperty: true }))) {
                ledges.push({ element, ...box });
            }
        }
    }

    // ----- The animals -----

    // These parts of a pose go smoothly from one number to the next, in this many drawings for each 1
    const EASED = { hx: 2, hy: 2, sit: 8, puff: 4, flap: 4, tail: 4, heart: 2, brow: 4 };

    // These change its outline all at once
    const OUTLINES = ["upright", "back", "arch", "fly", "dangle", "probe", "tuck", "kick", "grip"];

    // Part of the way there: most of the way for a large share
    const toward = (from, to, share) => from + (to - from) * (1 - Math.exp(-share));

    function spring(part, to, dt, stiffness, friction) {
        part.moving += ((to - part.at) * stiffness - part.moving * friction) * dt;
        part.at += part.moving * dt;
    }

    class Sprite {
        constructor(kind) {
            this.kind = kind;
            this.x = 0;
            this.y = 0;
            this.dir = 1;
            this.angle = 0;
            this.size = 1;
            this.pose = {};
            this.canvas = document.createElement("canvas");
            this.context = this.canvas.getContext("2d");
            root.append(this.canvas);
        }

        // Show a pose, fading into it from one with a different outline
        show(pose, fade = 1) {
            const drawing = frame(this.kind, pose, this.size, this.shown);
            if (!drawing) {
                return;
            }
            const [key, image] = drawing;
            if (key === this.shown?.[0] && fade === 1 && !this.faded) {
                return;
            }
            const { context, canvas } = this;
            if (canvas.width !== image.width) {
                canvas.width = canvas.height = image.width;
            }
            canvas.style.width = canvas.style.height = `${SIZE * options.scale * this.size}px`;
            context.clearRect(0, 0, image.width, image.width);
            if (fade < 1 && this.before) {
                context.globalAlpha = 1 - fade * fade;
                context.drawImage(this.before, 0, 0, image.width, image.width);
                context.globalAlpha = Math.min(1, fade * 2);
            }
            context.drawImage(image, 0, 0);
            context.globalAlpha = 1;
            this.faded = fade < 1;
            this.shown = [key, image];
        }

        // Turned and stretched about a point that's this far down it
        moveCanvas(turn = 0, down = FEET, wide = 1, tall = 1) {
            const s = options.scale * this.size;
            const { style } = this.canvas;
            style.transformOrigin = `${MIDDLE * s}px ${down * s}px`;
            style.transform = `translate(${(this.x - MIDDLE * s).toFixed(2)}px, ${(this.y - FEET * s).toFixed(2)}px)`
                + ` rotate(${turn.toFixed(2)}deg) scale(${wide.toFixed(3)}, ${tall.toFixed(3)})`;
            style.visibility = this.hidden ? "hidden" : "visible";
        }

        render() {
            this.show(this.pose);
            this.moveCanvas(this.turn, this.hinge ?? (this.turn ? 26 : FEET), this.dir);
        }

        remove() {
            this.canvas.remove();
        }
    }

    class Pet extends Sprite {
        constructor(kind, x, y) {
            super(kind);
            this.x = x;
            this.y = y;
            this.dir = chance(0.5) ? 1 : -1;
            // How it's turned on a wall or the ceiling, and as it tumbles, and how far down it tumbles about
            this.angle = 0;
            this.spin = 0;
            this.pivot = 32;
            this.arriving = false;
            this.since = performance.now();
            this.support = null;
            this.dt = 0;
            this.mood = pick(MOODS);
            this.size = this.species.bigger ?? 1;
            if (COATS[kind]) {
                this.coat = Math.floor(random(0, COATS[kind].length));
            }
            this.still();
            this.shadow = document.createElement("b");
            root.prepend(this.shadow);
            this.handle = document.createElement("i");
            if (this.species.names) {
                this.handle.title = `${pick(this.species.names)}, a ${this.mood.name} ${this.species.label}`;
            }
            this.listen();
            root.append(this.handle);
            this.script = live(this);
        }

        get species() {
            return SPECIES[this.kind];
        }

        // Half its width, for keeping it on the screen
        get half() {
            return this.species.half * options.scale;
        }

        // Stop what it's doing, and do something else
        do(script) {
            const old = this.script;
            this.arriving = false;
            this.script = script;
            old.return();
        }

        say(words, seconds = 1.2) {
            if (options.speech) {
                this.words = words;
                this.wordsLeft = seconds;
            }
        }

        tick(dt) {
            this.dt = dt;
            const from = [this.x, this.y];
            this.follow();
            const carried = [this.x - from[0], this.y - from[1]];
            this.stepped = false;
            if (this.script.next().done && !this.gone) {
                this.script = live(this);
            }
            this.wordsLeft -= dt;
            if (this.wordsLeft <= 0) {
                this.words = null;
            }
            this.coast();
            // What it did itself, not what the page did to it
            this.animate(dt, this.x - from[0] - carried[0], this.y - from[1] - carried[1]);
        }

        // Settled in its pose, with nothing left to ease
        still() {
            this.push = 0;
            this.speed = 0;
            this.reach = 0;
            this.gait = 0;
            this.beat = 0;
            this.facing = this.dir;
            this.squash = { at: 0, moving: 0 };
            this.tilt = { at: 0, moving: 0 };
            this.fade = 1;
            this.outline = "";
            this.blink = random(1, 5);
            this.age = random(0, 10);
            this.eased = Object.fromEntries(Object.keys(EASED).map((name) => [name, Number(this.pose[name] || 0)]));
        }

        animate(dt, dx, dy) {
            const { pose, support, species } = this;
            const s = options.scale;
            const walking = pose.legs !== undefined && !pose.dangle && !pose.loose;
            const afoot = support || this.angle || this.leaving;
            const along = afoot ? Math.abs(this.angle) === 90 ? Math.abs(dy) : Math.abs(dx) : 0;
            this.age += dt;

            // Longer strides at a run, rather than only faster ones
            this.speed = toward(this.speed, along / (s * this.size * dt), dt * 10);
            this.reach = toward(this.reach, walking ? clamp(this.speed / 9, 0.6, 4) : 0, dt * 12);
            if (pose.dangle) {
                this.gait = (this.gait + dt * (pose.legs === undefined ? 0.5 : 1.8)) % 1;
            } else {
                this.gait = (this.gait + along / (s * this.size * 4 * Math.max(this.reach, 0.6))) % 1;
            }
            // Hard work going up, and gliding on the way down
            this.beat = (this.beat + dt * (species.beats || 4) * (dy > 0.4 * s ? 0.45 : 1.1)) % 1;

            for (const name of Object.keys(EASED)) {
                this.eased[name] = toward(this.eased[name], Number(pose[name] || 0), dt * 16);
            }
            spring(this.squash, pose.squash ? 1 : 0, dt, 320, 17);

            // Leaning into a run, and swinging as it falls or is carried
            const drift = dx / dt;
            let lean = (pose.lean || 0) * this.dir;
            if (support && walking) {
                lean += clamp((this.push - this.dir * this.speed * this.size) * 0.12, -7, 7);
                if (this.speed > 35) {
                    lean += Math.sin(this.gait * Math.PI * 2) * 2.5;
                }
            } else if (!support && !this.angle) {
                const most = pose.fly === undefined ? 28 : 12;
                lean += clamp(drift * 0.045, -most, most);
            }
            spring(this.tilt, this.angle || this.spin ? 0 : lean, dt, 150, this.grip ? 7 : 15);

            this.facing = clamp(this.facing + this.dir * dt * 10, -1, 1);
            this.fade = Math.min(1, this.fade + dt * 8);
            this.blink -= dt;
            if (this.blink < -0.13) {
                this.blink = random(2, 6);
            }
        }

        // The pose to draw, with in-between numbers in place of the script's sudden ones
        drawn() {
            const { squash, lean, shiver, legs, snore, ...pose } = this.pose;
            for (const [name, steps] of Object.entries(EASED)) {
                const value = Math.round(this.eased[name] * steps) / steps;
                if (value) {
                    pose[name] = value;
                } else {
                    delete pose[name];
                }
            }
            const reach = Math.round(this.reach * 2) / 2;
            if (pose.dangle) {
                pose.legs = Math.floor(this.gait * 8) * 2;
            } else if (reach) {
                pose.legs = Math.floor(this.gait * STEPS);
                pose.reach = reach;
            }
            if (pose.fly !== undefined) {
                pose.fly = Math.floor(this.beat * BEATS);
            }
            if (!pose.eye && this.blink < 0) {
                pose.eye = "shut";
            }
            if (this.coat !== undefined) {
                pose.coat = this.coat;
            }
            return pose;
        }

        // It doesn't stop dead
        coast() {
            if (this.stepped || !this.support || this.angle || Math.abs(this.push) < 0.5) {
                if (!this.stepped) {
                    this.push = 0;
                }
                return;
            }
            this.push *= Math.exp(-9 * this.dt);
            const next = this.x + this.push * options.scale * this.dt;
            const on = this.support;
            if (next > this.half && next < width - this.half && (on.floor || (next > on.left && next < on.right))) {
                this.x = next;
            } else {
                this.push = 0;
            }
        }

        // Move with what it's standing on, as the page scrolls or the element moves
        follow() {
            const on = this.support;
            if (!on) {
                return;
            }
            if (on.floor) {
                this.y = height;
                if (!this.leaving && !this.arriving) {
                    this.x = clamp(this.x, this.half, Math.max(this.half, width - this.half));
                }
                return;
            }
            const box = measure(on.element);
            if (!roomy(box) || box.top < 8) {
                this.do(fall(this));
                return;
            }
            this.x += box.left - on.left;
            this.y = box.top;
            Object.assign(on, box);
            if (box.top > height) {
                this.support = FLOOR;
                this.y = height;
            } else if (this.x < box.left - 2 || this.x > box.right + 2) {
                this.do(fall(this));
            }
        }

        // Take a step, and say what's in the way, if anything
        step(speed) {
            this.stepped = true;
            this.push = toward(this.push, this.dir * speed * this.mood.pace, this.dt * 7);
            const next = this.x + this.push * options.scale * this.dt;
            const ahead = this.dir > 0;
            const on = this.support;
            const wall = !(this.leaving && on?.floor);
            if (ahead !== this.push > 0) {
                // Still slowing down from going the other way
                const [low, high] = on?.element ? [on.left, on.right] : [this.half, width - this.half];
                this.x = clamp(next, Math.min(low, this.x), Math.max(high, this.x));
                return null;
            }
            if (wall && (ahead ? next > width - this.half : next < this.half)) {
                this.push = 0;
                return "wall";
            }
            if (on && on.element && (ahead ? next > on.right : next < on.left)) {
                this.push = 0;
                return "edge";
            }
            this.x = next;
            return null;
        }

        render() {
            const s = options.scale;
            const pose = this.drawn();
            const outline = OUTLINES.map((name) => (pose[name] === undefined ? "" : name)).join() + lying(pose);
            if (outline !== this.outline) {
                this.outline = outline;
                this.before = this.shown?.[1];
                this.fade = this.before && !still.matches ? 0 : 1;
            }
            this.show(pose, this.fade);

            // Breathing, crouching, and stretching out as it falls
            const breath = this.pose.legs === undefined ? Math.sin(this.age * (this.pose.snore === undefined ? 2.6 : 1.5)) : 0;
            const squash = clamp(this.squash.at, -0.7, 1.3);
            // Not so far around that it looks as thin as paper
            const wide = Math.sign(this.facing || this.dir) * Math.max(0.4, Math.abs(this.facing));
            const shiver = this.pose.shiver ? Math.sin(this.age * 55) * this.pose.shiver : 0;
            const about = this.spin ? this.pivot : this.grip ? FEET - this.species.size[1] * 0.7 / this.size : FEET;
            this.moveCanvas(
                this.spin || this.angle || this.tilt.at + shiver,
                about,
                wide * (1 + squash * 0.1),
                (1 - squash * 0.17) * (1 + breath * (this.pose.snore === undefined ? 0.008 : 0.022)),
            );
            const [w, h] = this.species.size;
            // On a wall or the ceiling, its body is to the side of its feet, or below them
            const turn = this.angle * Math.PI / 180;
            const cx = this.x + Math.sin(turn) * h / 2 * s;
            const cy = this.y - Math.cos(turn) * h / 2 * s;
            const sideways = Math.abs(this.angle) === 90;
            const [across, down] = sideways ? [h, w] : [w, h];
            this.speak(cx, cy + h / 2 * s);
            this.shade();
            const style = this.handle.style;
            style.width = `${across * s}px`;
            style.height = `${down * s}px`;
            style.transform = `translate(${Math.round(cx - across * s / 2)}px, ${Math.round(cy - down * s / 2)}px)`;
            style.display = this.hidden || this.leaving || paused || still.matches ? "none" : "block";
        }

        // Its shadow lies on whatever is below it, and fades as it goes up
        shade() {
            const s = options.scale;
            const { x, y } = this;
            const below = ledges.filter((ledge) => ledge.top > y - 2 && x > ledge.left && x < ledge.right).map(({ top }) => top);
            const ground = this.support ? y : Math.min(height, ...below);
            const near = 1 - (ground - y) / (110 * s);
            const { style } = this.shadow;
            if (this.hidden || this.angle || near <= 0 || y > height + 2) {
                style.display = "none";
                return;
            }
            const across = (this.kind === "egg" ? 18 : this.species.half * 2.2) * s * (0.5 + near / 2) * (0.7 + Math.abs(this.facing) * 0.3);
            style.display = "block";
            style.width = `${across.toFixed(1)}px`;
            style.height = `${(5 * s * this.size).toFixed(1)}px`;
            style.opacity = near.toFixed(2);
            style.transform = `translate(${(x - across / 2).toFixed(1)}px, ${(ground - 3.1 * s * this.size).toFixed(1)}px)`;
        }

        // Words and snores stay upright, and inside the window
        speak(x, y) {
            const { snore } = this.pose;
            if (this.hidden || (!this.words && snore === undefined)) {
                this.bubble?.remove();
                this.bubble = null;
                return;
            }
            if (!this.bubble) {
                this.bubble = new Sprite("words");
                this.bubble.size = this.size;
            }
            const s = options.scale * this.size;
            this.bubble.pose = this.words ? { say: this.words } : { snore, low: this.kind === "chick", side: this.dir };
            this.bubble.x = this.leaving || this.arriving ? x : clamp(x, 23 * s, Math.max(23 * s, width - 23 * s));
            this.bubble.y = Math.max(y, FEET * s);
            this.bubble.render();
        }

        listen() {
            let start = null;
            const move = (event) => {
                if (!start) {
                    return;
                }
                if (!start.held && Math.hypot(event.clientX - start.x, event.clientY - start.y) > 4) {
                    start.held = true;
                    this.grip = { x: event.clientX, y: event.clientY, vx: 0, vy: 0, time: event.timeStamp };
                    this.do(held(this));
                }
                if (start.held && this.grip) {
                    const grip = this.grip;
                    const gap = Math.max(event.timeStamp - grip.time, 1) / 1000;
                    grip.vx = grip.vx * 0.6 + (event.clientX - grip.x) / gap * 0.4;
                    grip.vy = grip.vy * 0.6 + (event.clientY - grip.y) / gap * 0.4;
                    Object.assign(grip, { x: event.clientX, y: event.clientY, time: event.timeStamp });
                }
            };
            const release = (event) => {
                if (start && !start.held && event.type === "pointerup") {
                    this.startle();
                } else if (this.grip) {
                    // Held still before letting go, so it drops rather than flies
                    if (event.timeStamp - this.grip.time > 100) {
                        this.grip.vx = this.grip.vy = 0;
                    }
                    this.grip.released = true;
                }
                start = null;
            };
            this.handle.addEventListener("pointerdown", (event) => {
                if (event.button === 0) {
                    start = { x: event.clientX, y: event.clientY };
                    this.handle.setPointerCapture(event.pointerId);
                    event.preventDefault();
                }
            });
            this.handle.addEventListener("pointermove", move);
            this.handle.addEventListener("pointerup", release);
            this.handle.addEventListener("pointercancel", release);
            this.handle.addEventListener("lostpointercapture", release);
            this.handle.addEventListener("dblclick", () => {
                this.leaving = true;
                this.do(leave(this));
            });
        }

        startle() {
            if (this.arriving) {
                return;
            }
            const { call: words, startle } = this.species;
            if (startle && free(this)) {
                this.do(startle(this));
                return;
            }
            if (words) {
                this.say(words);
            }
            if (this.support && this.kind !== "egg") {
                this.do(look(this, 1.2));
            }
        }

        remove() {
            this.gone = true;
            super.remove();
            this.bubble?.remove();
            this.shadow.remove();
            this.handle.remove();
        }
    }

    // ----- Behaviour -----

    // Each behaviour is a generator that runs once a frame. It can be stopped at any yield

    function* wait(pet, seconds, pose) {
        for (let t = 0; t < seconds; t += pet.dt) {
            pet.pose = typeof pose === "function" ? pose(t) : pose;
            yield;
        }
    }

    function* live(pet) {
        let last = null;
        while (!pet.gone) {
            if (pet.leaving || pet.going) {
                if (!pet.leaving && chance(0.35)) {
                    yield* dawdle(pet);
                }
                yield* leave(pet);
                return;
            }
            if (!pet.support) {
                yield* fall(pet);
            }
            if (pet.species.life) {
                yield* pet.species.life(pet);
                continue;
            }
            const choices = pet.species.actions
                .filter(([, action]) => action !== last)
                .map(([weight, action]) => [weight * (pet.mood.likes.get(action) ?? 1), action]);
            let ticket = random(0, choices.reduce((sum, [weight]) => sum + weight, 0));
            const [, action] = choices.find(([weight]) => (ticket -= weight) <= 0) || choices[0];
            last = action;
            yield* action(pet);
            yield* wait(pet, random(0.1, 0.6), {});
        }
    }

    function* fall(pet, vx = 0, vy = 0) {
        const s = options.scale;
        // From a wall or the ceiling, turn upright about its middle
        const from = pet.angle;
        const upright = Math.abs(from) > 90 ? 360 * Math.sign(from) : 0;
        const middle = (FEET - pet.pivot) * s * pet.size;
        pet.x += Math.sin(from * Math.PI / 180) * middle;
        pet.y += (1 - Math.cos(from * Math.PI / 180)) * middle;
        pet.support = null;
        pet.angle = 0;
        try {
            for (let t = 0; ; t += pet.dt) {
                vy = Math.min(vy + GRAVITY * pet.dt, pet.species.sink ?? 900);
                const before = pet.y;
                pet.y += vy * pet.dt;
                pet.x += vx * pet.dt;
                if (pet.x < pet.half || pet.x > width - pet.half) {
                    pet.x = clamp(pet.x, pet.half, Math.max(pet.half, width - pet.half));
                    vx *= -0.5;
                }
                pet.spin = from && t < 0.5 ? from + (upright - from) * ease(t / 0.5) : 0;
                pet.pose = pet.species.wings ? { fly: 0 } : { dangle: true, eye: "wide", flap: 1 + Math.floor(t * 12) % 2 };
                if (vy > 0) {
                    const under = ledges
                        .filter((ledge) => before <= ledge.top + 1 && pet.y >= ledge.top
                            && pet.x >= ledge.left && pet.x <= ledge.right)
                        .sort((a, b) => a.top - b.top)[0];
                    if (under || pet.y >= height) {
                        pet.squash.moving += vy / 55;
                        pet.push = vx / s * 0.5;
                        // Something heavy, or fast, makes a heading bounce
                        if (under && vy * pet.size > 700) {
                            nudge(under.element, ["translateY(4px)", "translateY(-1px)"], 260);
                        }
                        pet.support = under ? { ...under } : FLOOR;
                        pet.y = under ? under.top : height;
                        break;
                    }
                    if (pet.species.flies && t > 0.35 && !pet.leaving) {
                        pet.spin = 0;
                        yield* perch(pet);
                        return;
                    }
                }
                yield;
            }
        } finally {
            // If it's still turning, it wobbles the rest of the way
            if (pet.spin) {
                pet.tilt.at = (pet.spin + 540) % 360 - 180;
                pet.spin = 0;
            }
        }
        if (vy > 750 && !pet.species.nimble && pet.kind !== "egg") {
            yield* wait(pet, 0.7, { squash: true, eye: "dizzy" });
            yield* wait(pet, 0.5, { eye: "dizzy" });
            if (pet.species.actions && !pet.leaving && chance(0.5)) {
                pet.say(pick(["SHE'LL BE RIGHT", "GOOD AS GOLD", "NOT EVEN SORE"]), 1.8);
            }
        } else {
            yield* wait(pet, 0.15, { squash: true });
        }
    }

    function* held(pet) {
        pet.support = null;
        pet.angle = 0;
        for (let t = 0; !pet.grip.released; t += pet.dt) {
            pet.x = pet.grip.x;
            pet.y = pet.grip.y + pet.species.size[1] * 0.7 * options.scale;
            pet.pose = pet.species.wings ? { fly: 0 } : { dangle: true, legs: 0, eye: "wide", flap: 1 + Math.floor(t * 8) % 2 };
            yield;
        }
        const { vx, vy } = pet.grip;
        pet.grip = null;
        yield* fall(pet, clamp(vx, -700, 700), clamp(vy, -600, 900));
    }

    // Jump off the end of a ledge
    function* leap(pet) {
        const on = pet.support;
        yield* wait(pet, 0.25, { squash: true });
        pet.x = pet.dir > 0 ? on.right + 4 : on.left - 4;
        yield* fall(pet, pet.dir * random(40, 160), -random(150, 320));
    }

    function* travel(pet, seconds, speed, pose = {}) {
        for (let t = 0; t < seconds; t += pet.dt) {
            // Moving its legs is up to animate(), which knows how far it went
            pet.pose = { ...pose, legs: 0 };
            const obstacle = pet.step(speed);
            const bumped = speed <= pet.species.walk && bump(pet);
            if (bumped) {
                yield* apologise(pet, bumped);
                return;
            }
            if (obstacle === "edge") {
                if (chance(0.55)) {
                    yield* leap(pet);
                    return;
                }
                yield* wait(pet, 0.5, { hy: 3, eye: "wide" });
                pet.dir *= -1;
            } else if (obstacle === "wall") {
                if (pet.species.climbs && chance(0.5)) {
                    yield* climb(pet);
                    return;
                }
                if (speed > 40) {
                    yield* wait(pet, 0.5, { squash: true, eye: "dizzy" });
                }
                pet.dir *= -1;
            }
            yield;
        }
    }

    const walk = (pet) => travel(pet, random(2, 7), pet.species.walk);
    const run = (pet) => travel(pet, random(1.5, 4), pet.species.run, { eye: "wide" });

    const ease = (u) => (u >= 1 ? 1 : u <= 0 ? 0 : u * u * (3 - 2 * u));

    // Go around a corner, from one surface to another
    function* turn(pet, x, y, angle) {
        const from = [pet.x, pet.y, pet.angle];
        for (let t = 0; t < 0.45; t += pet.dt) {
            const [nx, ny, turned] = [x, y, angle].map((to, i) => from[i] + (to - from[i]) * ease(t / 0.45));
            Object.assign(pet, { x: nx, y: ny, angle: turned, pose: { legs: 0 } });
            yield;
        }
        Object.assign(pet, { x, y, angle });
    }

    // Up the side of the window, then along the top, upside down
    function* climb(pet) {
        const s = options.scale;
        const letGo = random(3, 14);
        const right = pet.dir > 0;
        pet.support = null;
        yield* turn(pet, right ? width : 0, pet.y - pet.half, -90 * pet.dir);
        let t = 0;
        for (; t < letGo && pet.y > pet.half; t += pet.dt) {
            pet.x = right ? width : 0;
            pet.y -= 18 * s * pet.dt;
            pet.pose = { legs: 0 };
            yield;
        }
        if (t >= letGo) {
            yield* fall(pet, -pet.dir * 60);
            return;
        }
        yield* turn(pet, right ? width - pet.half : pet.half, 0, -180 * pet.dir);
        const end = random(2, 8);
        for (t = 0; t < end && pet.x >= pet.half && pet.x <= width - pet.half; t += pet.dt) {
            pet.x -= pet.dir * 18 * s * pet.dt;
            pet.pose = { legs: 0 };
            yield;
        }
        yield* wait(pet, 0.6, { eye: "wide" });
        yield* fall(pet);
    }

    function* look(pet, seconds = random(1, 3)) {
        yield* wait(pet, seconds, (t) => (t % 1.6 > 1.45 ? { eye: "shut" } : { tail: Math.floor(t * 5) % 2 === 1 }));
    }

    function* call(pet) {
        pet.say(pet.species.call);
        yield* wait(pet, 1.2, (t) => (Math.floor(t * 5) % 2 ? { hy: -1 } : { mouth: "open", hy: -1 }));
    }

    function* sleep(pet) {
        if (pet.kind === "sheep") {
            yield* wait(pet, 0.9, { mouth: "open", eye: "shut", hy: -2 });
        }
        const pose = { sit: true, eye: "shut", ...pet.species.asleep };
        yield* wait(pet, 0.8, pose);
        yield* wait(pet, random(5, 14), (t) => ({ ...pose, snore: Math.floor(t * 1.5) % 3 }));
        yield* wait(pet, 0.6, { sit: true, eye: "wide" });
    }

    function* graze(pet) {
        const down = pet.species.eat;
        yield* wait(pet, 0.7, { flower: 2, eye: "wide" });
        yield* wait(pet, 0.6, { ...down, flower: 2 });
        yield* wait(pet, 0.8, (t) => ({ ...down, flower: 1, mouth: Math.floor(t * 6) % 2 ? "chew" : "" }));
        yield* wait(pet, 1.6, (t) => ({ mouth: Math.floor(t * 6) % 2 ? "chew" : "", eye: "shut" }));
    }

    function* sneeze(pet) {
        for (let i = 1; i <= 3; i++) {
            yield* wait(pet, 0.3, { hx: -i, hy: -i, eye: "shut", mouth: "open" });
            yield* wait(pet, 0.15, { hx: -i, hy: -i });
        }
        pet.say("ACHOO!", 0.9);
        yield* wait(pet, 0.4, { hx: 2, hy: 3, eye: "shut", sneeze: true });
        yield* wait(pet, 0.7, { eye: "wide" });
    }

    function* roll(pet) {
        try {
            for (let t = 0; t < 2; t += pet.dt) {
                pet.pose = { squash: true, eye: "shut", loose: true };
                // Never 0, which would mean it isn't rolling
                pet.spin = pet.dir * (1 + t * 360);
                if (pet.step(60)) {
                    break;
                }
                yield;
            }
        } finally {
            pet.spin = 0;
        }
        yield* wait(pet, 0.8, { eye: "dizzy" });
    }

    function* probe(pet) {
        for (let i = 0; i < 3; i++) {
            yield* wait(pet, 0.7, (t) => ({ probe: true, hx: 3, hy: 11 + Math.floor(t * 7) % 2 }));
            if (i < 2) {
                yield* travel(pet, 0.5, pet.species.walk, { hy: 4 });
                if (!pet.support) {
                    return;
                }
            }
        }
        if (chance(0.6)) {
            yield* wait(pet, 1, (t) => ({ hy: 4 - Math.floor(t * 3), worm: 3 - Math.floor(t * 2) }));
            yield* wait(pet, 0.6, { eye: "shut", hy: -2 });
        }
    }

    // A kiwi's egg is about a fifth of its weight, so this takes some effort
    function* lay(pet) {
        if (pets.length >= MOST || pets.some(({ kind }) => kind === "egg" || kind === "chick")) {
            return;
        }
        yield* wait(pet, 1.6, (t) => ({ sit: true, eye: "shut", hx: Math.floor(t * 14) % 2 }));
        const egg = new Pet("egg", pet.x, pet.y - 2);
        pets.push(egg);
        const goal = 20 * options.scale;
        const start = pet.x;
        for (let t = 0; t < 1.5 && Math.abs(pet.x - start) < goal && !pet.step(pet.species.walk); t += pet.dt) {
            pet.pose = { legs: 0 };
            yield;
        }
        pet.dir *= -1;
        yield* wait(pet, 1.5, { hy: 5, eye: "wide" });
    }

    function* hatch(egg) {
        const wobble = (crack) => (t) => ({ crack, lean: Math.sin(t * 16) * 9 });
        yield* wait(egg, random(6, 12), {});
        yield* wait(egg, 1, wobble(0));
        yield* wait(egg, 1.5, { crack: 1 });
        yield* wait(egg, 1, wobble(1));
        yield* wait(egg, 1, { crack: 2 });
        yield* wait(egg, 0.6, wobble(2));
        egg.kind = "chick";
        egg.say("PIP!");
        egg.born = performance.now();
        yield* look(egg, 1.5);
    }

    // A chick stays for a minute or so, then sets off on its own
    function* wander(chick) {
        if (performance.now() - chick.born > 75000) {
            yield* leave(chick);
        } else {
            yield* walk(chick);
        }
    }

    // Fly to a place that may move on the way there
    function* fly(pet, target) {
        const from = [pet.x, pet.y];
        const [x, y] = target();
        const seconds = Math.max(0.6, Math.hypot(x - pet.x, y - pet.y) / (110 * options.scale));
        const arc = Math.min(120, 40 + seconds * 40);
        pet.support = null;
        for (let t = 0; t < seconds; t += pet.dt) {
            const [tx, ty] = target();
            // Gathering speed, then slowing to land
            const u = ease(t / seconds);
            pet.dir = tx < from[0] ? -1 : 1;
            pet.x = from[0] + (tx - from[0]) * u;
            pet.y = from[1] + (ty - from[1]) * u - Math.sin(u * Math.PI) * arc;
            if (!pet.leaving) {
                pet.y = Math.max(pet.y, 34 * options.scale);
            }
            pet.pose = { fly: 0 };
            yield;
        }
        [pet.x, pet.y] = target();
    }

    function* perch(pet) {
        const others = ledges.filter(({ element }) => !pet.support || element !== pet.support.element);
        const ledge = chance(0.8) && pick(others);
        if (ledge) {
            const on = { ...ledge };
            const low = Math.max(on.left, pet.half);
            const share = (clamp(random(low, Math.min(on.right, width - pet.half)), on.left, on.right) - on.left) / (on.right - on.left);
            yield* fly(pet, () => {
                Object.assign(on, measure(on.element));
                return [on.left + (on.right - on.left) * share, on.top];
            });
            pet.support = on;
        } else {
            const x = random(pet.half, width - pet.half);
            yield* fly(pet, () => [x, height]);
            pet.support = FLOOR;
        }
        yield* wait(pet, 0.2, { squash: true });
    }

    // Move one of the page's own elements for a moment, which leaves no trace
    function nudge(element, transforms, duration) {
        if (options.mischief && element?.animate) {
            element.animate(["none", ...transforms, "none"].map((transform) => ({ transform })), { duration, composite: "add", easing: "ease-in-out" });
        }
    }

    // Kea take things apart. This one only rattles them
    function* peck(pet) {
        const { element } = pet.support;
        for (let i = 0; i < 6; i++) {
            yield* wait(pet, 0.18, { hx: 1, hy: 3 });
            nudge(element, [`translateY(1px) rotate(${pet.dir * 0.5}deg)`], 160);
            yield* wait(pet, 0.14, { hx: 5, hy: 15 });
        }
        yield* call(pet);
    }

    // Pull harder and harder, until it swings
    function* pry(pet) {
        const { element, left, right } = pet.support;
        if (!element) {
            yield* peck(pet);
            return;
        }
        const most = clamp(900 / (right - left), 0.3, 3);
        for (let i = 1; i <= 3; i++) {
            yield* wait(pet, 0.5, { hx: 4, hy: 14 });
            nudge(element, [`rotate(${-pet.dir * most * i / 5}deg)`], 500);
            yield* wait(pet, 0.5, { hx: 1, hy: 8, lean: -8, shiver: 1.5, eye: "shut" });
        }
        nudge(element, [1, -0.6, 0.35, -0.15].map((share) => `rotate(${pet.dir * most * share}deg)`), 1300);
        pet.say("OOPS!");
        yield* wait(pet, 1.3, { eye: "wide", hy: -2 });
        yield* pet.species.flies ? perch(pet) : run(pet);
    }

    function* nibble(pet) {
        yield* wait(pet, 1, (t) => ({ hx: 4, hy: 13 + Math.floor(t * 7) % 2 }));
        yield* wait(pet, 1.6, (t) => ({ hy: Math.floor(t * 5) % 2, eye: t > 1 ? "shut" : "" }));
    }

    // A pukeko pulls up a shoot, then holds it in one foot to eat, as a parrot does
    function* forage(pet) {
        yield* wait(pet, 0.9, (t) => ({ hx: 1, hy: 19 + Math.floor(t * 7) % 2 }));
        yield* wait(pet, 0.5, (t) => ({ hx: 1, hy: 16 - Math.floor(t * 8) * 3, shoot: true }));
        yield* wait(pet, 2.4, (t) => ({ grip: true, hy: Math.floor(t * 5) % 2 ? 3 : 0, hx: -1 }));
        yield* wait(pet, 0.6, { tail: true });
    }

    // A cat has heard you, and has decided against it
    function* snub(pet) {
        if (chance(0.5)) {
            pet.say(pet.species.call);
            yield* look(pet, 1.2);
            return;
        }
        yield* wait(pet, 0.8, { eye: "shut" });
        pet.dir *= -1;
        yield* wait(pet, 2, (t) => ({ upright: true, tail: t % 1 > 0.6 }));
    }

    function* preen(pet) {
        yield* wait(pet, 2.4, (t) => ({ back: true, hy: 3 + Math.floor(t * 6) % 2, eye: "shut" }));
    }

    function* hop(pet) {
        for (let i = 0; i < 4; i++) {
            const y = pet.y;
            const on = pet.support;
            for (let t = 0; t < 0.3; t += pet.dt) {
                if (pet.step(45)) {
                    pet.dir *= -1;
                }
                // Standing on something puts it back on its feet each frame, so lift it from there
                pet.y = (on.floor ? height : on.top ?? y) - Math.sin(t / 0.3 * Math.PI) * 9 * options.scale;
                pet.pose = { dangle: true };
                yield;
            }
            yield* wait(pet, 0.12, {});
        }
    }

    // Kea really do ride on sheep. The sheep don't enjoy it
    function* ride(pet) {
        const sheep = pick(pets.filter((other) => other.kind === "sheep" && other.support && !other.ridden && !other.leaving));
        if (!sheep) {
            yield* perch(pet);
            return;
        }
        sheep.ridden = true;
        const back = () => [sheep.x - sheep.dir * 3 * options.scale, sheep.y - 21 * options.scale];
        try {
            yield* fly(pet, back);
            if (sheep.support && !sheep.gone) {
                const script = travel(sheep, 5, sheep.species.run, { eye: "wide", mouth: "open" });
                sheep.do(script);
                sheep.say("BAA!");
                for (let t = 0; t < 5 && sheep.script === script && !sheep.angle; t += pet.dt) {
                    [pet.x, pet.y] = back();
                    pet.dir = sheep.dir;
                    pet.pose = { hy: Math.floor(t * 8) % 2, mouth: "open" };
                    yield;
                }
            }
        } finally {
            sheep.ridden = false;
        }
        pet.say(pet.species.call);
        yield* perch(pet);
    }

    // Go away for good: on foot, by air, or straight down
    function* leave(pet) {
        const s = options.scale;
        const away = SIZE * s * pet.size;
        pet.leaving = true;
        if (pet.kind !== "egg") {
            if (!pet.support) {
                yield* fall(pet);
            }
            if (pet.species.flies && chance(0.7)) {
                pet.dir = pet.x < width / 2 ? 1 : -1;
                const x = pet.dir > 0 ? width + away : -away;
                yield* fly(pet, () => [x, Math.min(pet.y, height * 0.3)]);
            } else if (chance(0.35)) {
                yield* drop(pet);
            } else {
                pet.dir = pet.x < width / 2 ? -1 : 1;
                pet.say(pick(["SEE YA!", "CATCH YA!", "HOORAY!"]));
                while (pet.x > -away && pet.x < width + away) {
                    if (!pet.support) {
                        yield* fall(pet);
                    }
                    if (pet.step(pet.species.walk * 1.4)) {
                        yield* leap(pet);
                    }
                    pet.pose = { legs: 0 };
                    yield;
                }
            }
        }
        dismiss(pet);
    }

    function dismiss(pet) {
        pets = pets.filter((other) => other !== pet);
        pet.remove();
    }

    // A last look down, then off the bottom of the window
    function* drop(pet) {
        yield* wait(pet, 0.8, { hx: 1, hy: 5, eye: "wide" });
        pet.say(pick(["WHOOPS!", "WHEEE!", "CATCH YA!"]), 1.5);
        yield* wait(pet, 0.3, { squash: true });
        pet.support = null;
        for (let vy = -330; pet.y < height + SIZE * options.scale * pet.size; vy += GRAVITY * pet.dt) {
            pet.y += vy * pet.dt;
            pet.x += pet.dir * 40 * pet.dt;
            pet.pose = pet.species.wings ? { fly: 0, eye: "wide" } : { dangle: true, eye: "wide", flap: 1 };
            yield;
        }
    }

    function* walkIn(pet) {
        const goal = pet.dir > 0 ? 0 : width;
        const far = Math.min(width / 2, random(50, 170) * options.scale);
        const speed = chance(0.25) ? pet.species.run * 0.8 : pet.species.walk * 1.2;
        try {
            while (Math.abs(pet.x - goal) < far || (pet.x < goal) === pet.dir > 0) {
                if (pet.step(speed)) {
                    break;
                }
                pet.pose = { legs: 0 };
                yield;
            }
        } finally {
            pet.arriving = false;
        }
        yield* chance(0.4) ? call(pet) : look(pet, 1);
    }

    // The kinds still to have a turn, so that everybody gets one
    let queue = [];

    const residents = () => pets.filter((pet) => pet.species.actions && !pet.leaving && !pet.going);

    // As many as there's space for, up to the page's limit
    const room = () => Math.min(options.most, Math.max(2, Math.floor(width / (90 * options.scale))));

    function invite() {
        const wanted = (kind) => pets.filter((pet) => pet.kind === kind).length < options[kind];
        if (!queue.some(wanted)) {
            queue = Object.keys(KINDS).map((kind) => [Math.random(), kind]).sort(([a], [b]) => a - b).map(([, kind]) => kind);
        }
        const place = queue.findIndex(wanted);
        if (place < 0 || pets.length >= MOST) {
            return false;
        }
        const [kind] = queue.splice(place, 1);
        const { flies, half } = SPECIES[kind];
        const s = options.scale;
        const pet = new Pet(kind, random(half * s, Math.max(half * s, width - half * s)), -10);
        pets.push(pet);
        const side = chance(0.5) ? 1 : -1;
        const outside = side > 0 ? -SIZE / 2 * s * pet.size : width + SIZE / 2 * s * pet.size;
        const way = Math.random();
        if (flies && way < 0.7) {
            pet.x = outside;
            pet.y = random(40 * s, Math.max(40 * s, height * 0.5));
            pet.script = perch(pet);
        } else if (way < 0.65) {
            Object.assign(pet, { x: outside, y: height, dir: side, facing: side, support: FLOOR, arriving: true });
            pet.script = walkIn(pet);
        }
        return true;
    }

    // They arrive one at a time. Once there are enough, one leaves now and then, and another takes its place
    function visit(time) {
        // Wait for whoever is still saying goodbye
        if (pets.filter((pet) => pet.species.actions && !pet.leaving).length > room()) {
            nextVisit = time + 3000;
            return;
        }
        const here = residents();
        if (here.length > room()) {
            nextVisit = time + random(8000, 15000);
        } else if (here.length < room()) {
            invite();
            nextVisit = time + (here.length + 1 >= room() ? random(20000, 40000) : here.length < 2 ? random(1500, 4000) : random(4000, 12000));
            return;
        } else {
            nextVisit = time + random(4000, 12000);
        }
        // It finishes what it's doing first. One of those who have been here longest
        const pet = pick(here.sort((a, b) => a.since - b.since).slice(0, 3));
        pet.going = true;
    }

    // ----- Company -----

    // Not in the middle of something that needs it, such as falling
    const free = (pet) => pet.support && !pet.gone && !pet.leaving && !pet.arriving && !pet.angle && !pet.ridden
        && pet.kind !== "egg" && pet.kind !== "chick";

    const alongside = (pet, other) => free(other) && pet.support?.element === other.support.element;

    const nearest = (pet, list) => list.sort((a, b) => Math.abs(a.x - pet.x) - Math.abs(b.x - pet.x))[0];

    const neighbour = (pet, test = () => true) => nearest(
        pet,
        pets.filter((other) => other !== pet && alongside(pet, other) && test(other)),
    );

    const face = (pet, other) => {
        pet.dir = other.x < pet.x ? -1 : 1;
    };

    // Go up to another animal, and say whether it got there
    function* approach(pet, other, speed, gap = 26, pose = {}) {
        for (let t = 0; t < 8 && alongside(pet, other); t += pet.dt) {
            face(pet, other);
            if (Math.abs(other.x - pet.x) < gap * options.scale) {
                return true;
            }
            if (pet.step(speed)) {
                return false;
            }
            pet.pose = { ...pose, legs: 0 };
            yield;
        }
        return false;
    }

    function* flee(pet, from) {
        yield* wait(pet, 0.2, { eye: "wide", squash: true });
        pet.dir = from.x < pet.x ? 1 : -1;
        yield* travel(pet, random(1.5, 2.5), pet.species.run, { eye: "wide" });
    }

    // Friendly ones make friends, and grumpy ones don't
    function* greet(pet) {
        const other = neighbour(pet);
        if (!other || !(yield* approach(pet, other, pet.species.walk * 1.3))) {
            yield* walk(pet);
            return;
        }
        if (pet.mood.name === "grumpy") {
            pet.say("HMPH!");
            other.do(look(other, 1.5));
            yield* wait(pet, 1, { hy: 1 });
            pet.dir *= -1;
            yield* walk(pet);
            return;
        }
        face(other, pet);
        other.do(adore(other));
        yield* adore(pet);
    }

    function* adore(pet) {
        yield* wait(pet, 2.2, (t) => ({ heart: Math.floor(t * 5) % 3 + 1, tail: Math.floor(t * 5) % 2 === 1, eye: t % 1 > 0.7 ? "shut" : "" }));
    }

    // Follow another animal around, a little way behind
    function* tagalong(pet) {
        const other = neighbour(pet);
        if (!other) {
            yield* walk(pet);
            return;
        }
        for (let t = 0; t < 8 && alongside(pet, other); t += pet.dt) {
            face(pet, other);
            const far = Math.abs(other.x - pet.x) > 30 * options.scale;
            if (far && pet.step(pet.species.walk * 1.3)) {
                return;
            }
            pet.pose = far ? { legs: 0 } : {};
            yield;
        }
    }

    // A cow finds everyone interesting
    function* stare(pet) {
        const other = neighbour(pet);
        if (!other || !(yield* approach(pet, other, pet.species.walk, 34))) {
            yield* chew(pet);
            return;
        }
        other.do(look(other, 2));
        yield* wait(pet, 4, (t) => ({ hx: 1, hy: 2, eye: t % 2 > 1.8 ? "shut" : "", tail: Math.floor(t * 1.5) % 2 === 1 }));
        pet.say("MOO?");
        yield* wait(pet, 1, { hx: 1, hy: 2 });
    }

    function* chew(pet) {
        yield* wait(pet, random(5, 9), (t) => ({ sit: true, mouth: Math.floor(t * 3) % 2 ? "chew" : "", eye: t % 3 > 2.4 ? "shut" : "", tail: t % 2 > 1.6 }));
    }

    // ----- Habits -----

    function* stretch(pet) {
        yield* wait(pet, 1.4, (t) => ({ hx: 2, hy: 6, lean: 9, tail: true, mouth: t > 0.7 ? "open" : "", eye: "shut" }));
        yield* wait(pet, 0.7, { hy: -2, lean: -3 });
    }

    function* shake(pet) {
        yield* wait(pet, 0.9, { shiver: 4, eye: "shut", tail: true });
        yield* wait(pet, 0.5, {});
    }

    function* scratch(pet) {
        yield* wait(pet, random(1.5, 3), (t) => ({ sit: true, lean: -5, hx: -2, hy: 4, eye: "shut", shiver: t % 1.2 < 0.8 ? 1.5 : 0 }));
        yield* wait(pet, 0.5, {});
    }

    // It's catching
    function* yawn(pet, delay = 0) {
        yield* wait(pet, delay, {});
        if (!delay) {
            pets.filter((other) => other !== pet && alongside(pet, other) && other.pose.snore === undefined && chance(0.6))
                .forEach((other) => other.do(yawn(other, random(0.8, 2.5))));
        }
        yield* wait(pet, 1.3, { mouth: "open", eye: "shut", hy: -3, lean: -5 });
        yield* wait(pet, 0.6, { eye: "shut" });
    }

    // Follow the pointer with its eyes
    function* watch(pet) {
        for (let t = 0; t < 4 && lively(); t += pet.dt) {
            if (Math.abs(pointer.x - pet.x) > 10 * options.scale) {
                face(pet, pointer);
            }
            const up = pet.y - pet.species.size[1] * options.scale - pointer.y;
            pet.pose = { hy: clamp(-up / (20 * options.scale), -3, 5), eye: up > 0 && t < 1 ? "wide" : "" };
            yield;
        }
        yield* look(pet, 1);
    }

    function* groove(pet, seconds) {
        yield* wait(pet, seconds, (t) => {
            const beat = Math.sin(t * 7.5);
            return { lean: beat * 9, hy: 2 - Math.abs(beat) * 3, tail: beat > 0, flap: 1 + Math.abs(beat), eye: t % 2 > 1.2 ? "shut" : "" };
        });
    }

    // Anyone close enough joins in
    function* dance(pet) {
        pet.say("\u266a \u266b", 4.5);
        yield* groove(pet, 1.5);
        pets.filter((other) => other !== pet && alongside(pet, other) && Math.abs(other.x - pet.x) < 110 * options.scale)
            .forEach((other) => other.do(groove(other, 3)));
        yield* groove(pet, 3);
    }

    // Round and round after its own tail
    function* whirl(pet) {
        for (let i = 0; i < 9; i++) {
            pet.dir *= -1;
            yield* wait(pet, 0.24, { hx: -2, hy: 3, tail: true, eye: "wide" });
        }
        yield* wait(pet, 0.9, (t) => ({ eye: "dizzy", lean: Math.sin(t * 9) * 6 }));
    }

    function* dig(pet) {
        yield* wait(pet, random(2, 3.5), (t) => ({ hx: 2, hy: 9, lean: 6, shiver: 1, tail: true, dirt: Math.floor(t * 10) % 4 + 1 }));
        pet.say(pick(["A BONE!", "YEAH, NAH", "NOTHING!"]));
        yield* wait(pet, 1, { hy: -1, eye: "wide" });
    }

    // Lie down next to someone who's already asleep
    function* snuggle(pet) {
        const sleeper = neighbour(pet, (other) => other.pose.snore !== undefined);
        if (sleeper) {
            yield* approach(pet, sleeper, pet.species.walk, 22);
        }
        yield* sleep(pet);
    }

    function* race(pet) {
        const other = neighbour(pet, ({ pose }) => pose.snore === undefined);
        if (!other || !(yield* approach(pet, other, pet.species.walk * 1.5))) {
            yield* run(pet);
            return;
        }
        pet.dir = pet.x < width / 2 ? 1 : -1;
        other.dir = pet.dir;
        pet.say("RACE YOU!");
        other.do(sprint(other));
        yield* sprint(pet);
    }

    function* sprint(pet) {
        yield* wait(pet, 0.9, { squash: true, eye: "wide" });
        yield* travel(pet, 3, pet.species.run * 1.2, { eye: "wide" });
        yield* wait(pet, 0.6, { mouth: "open", hy: 1 });
    }

    function* sneak(pet) {
        const other = neighbour(pet);
        if (!other || !(yield* approach(pet, other, pet.species.walk * 0.6, 28, { hy: 4, sit: 0.4, eye: "wide" }))) {
            yield* look(pet);
            return;
        }
        yield* wait(pet, 0.7, { sit: 0.5, hy: 4 });
        pet.say("BOO!");
        if (alongside(pet, other)) {
            other.say("!!");
            other.do(fall(other, pet.dir * 60, -330));
        }
        yield* wait(pet, 0.5, { hy: -3, mouth: "open", eye: "wide" });
        yield* wait(pet, 1, { shiver: 2, eye: "shut", mouth: "open" });
    }

    // Some animals don't budge
    function* butt(pet) {
        const other = neighbour(pet, ({ pose }) => pose.snore === undefined);
        if (!other) {
            yield* run(pet);
            return;
        }
        face(pet, other);
        yield* wait(pet, 0.9, (t) => ({ hx: -1, hy: 5, lean: -4, tail: t % 0.4 > 0.2 }));
        if (yield* approach(pet, other, pet.species.run, 24, { hx: 2, hy: 7 })) {
            pet.say("BONK!");
            if (other.kind === "moa" || other.kind === "cow") {
                other.do(look(other, 1.5));
                yield* fall(pet, -pet.dir * 150, -190);
                yield* wait(pet, 1, { eye: "dizzy" });
            } else {
                other.do(fall(other, pet.dir * 190, -230));
                yield* wait(pet, 0.8, { hy: -2 });
            }
        }
    }

    // Loop the loop, for those who can
    function* swoop(pet) {
        const s = options.scale;
        const from = [pet.x, pet.y];
        const wide = Math.min(130 * s, from[0] - pet.half, width - pet.half - from[0]);
        const tall = Math.min(70 * s, (from[1] - 40 * s) / 2);
        if (wide < 30 * s || tall < 12 * s) {
            yield* perch(pet);
            return;
        }
        yield* wait(pet, 0.3, { squash: true });
        pet.support = null;
        const way = pet.dir;
        const seconds = 3 + wide / (60 * s);
        for (let t = 0; t < seconds; t += pet.dt) {
            const round = ease(t / seconds) * Math.PI * 2;
            pet.x = from[0] + way * Math.sin(round) * wide;
            pet.y = from[1] - (1 - Math.cos(round)) * tall;
            pet.dir = Math.cos(round) < 0 ? -way : way;
            pet.pose = { fly: 0 };
            yield;
        }
        pet.say(pick(["MEAN AS!", "SWEET AS!", "CHOICE!"]));
        yield* perch(pet);
    }

    // ----- Manners -----

    const SAYINGS = [
        "YEAH, NAH", "NAH, YEAH", "SWEET AS", "CHUR", "NOT EVEN!", "CHOICE!", "GOOD AS GOLD", "TOO RIGHT", "HARD OUT",
        "BOX OF BIRDS", "HOW'S IT GOING?", "SHE'LL BE RIGHT", "NO WORRIES",
    ];

    function* chat(pet) {
        const other = neighbour(pet, ({ pose }) => pose.snore === undefined);
        const talk = (t) => ({ mouth: Math.floor(t * 6) % 2 ? "open" : "", hy: Math.floor(t * 3) % 2 });
        if (other) {
            face(pet, other);
        }
        pet.say(pick(SAYINGS), 1.8);
        yield* wait(pet, 1.8, talk);
        if (other && alongside(pet, other)) {
            face(other, pet);
            other.say(pick(SAYINGS), 1.8);
            other.do(wait(other, 1.8, talk));
            yield* wait(pet, 1.8, {});
        }
    }

    const raise = (pet, delay = 0) => wait(pet, delay + 1.1, (t) => ({ brow: t > delay && t < delay + 0.45, hy: t > delay && t < delay + 0.45 ? -2 : 0 }));

    // A complete conversation
    function* nod(pet) {
        const other = neighbour(pet, ({ pose }) => pose.snore === undefined);
        if (other) {
            face(pet, other);
            face(other, pet);
            other.do(raise(other, 0.8));
        }
        yield* raise(pet);
        yield* wait(pet, 1, {});
    }

    // Someone it has just walked into, now and then
    function bump(pet) {
        const now = performance.now();
        if (now < (pet.sorry || 0)) {
            return null;
        }
        const other = pets.find((one) => one !== pet && alongside(pet, one) && one.pose.legs !== undefined
            && Math.abs(one.x - pet.x) < 9 * options.scale);
        if (other) {
            pet.sorry = other.sorry = now + 25000;
        }
        return other;
    }

    // It's always your own fault
    function* apologise(pet, other) {
        face(pet, other);
        face(other, pet);
        other.do(wait(other, 4.4, { eye: "wide" }));
        const lines = [[pet, "SORRY!"], [other, "NAH, MY FAULT"], [pet, "NO NO, SORRY!"], [other, "SORRY!"]];
        for (const [speaker, words] of lines) {
            if (!alongside(pet, other)) {
                return;
            }
            speaker.say(words, 1.1);
            yield* wait(pet, 1.1, { hy: 3 });
        }
        pet.dir *= -1;
    }

    // It said it was leaving. That was only the start
    function* dawdle(pet) {
        const lines = ["RIGHT!", "BETTER BE OFF", "ANYWAY...", "WE SHOULD GET GOING", "WELL, THIS IS US", "RIGHT, THEN"];
        for (const words of lines) {
            if (pet.leaving || !pet.support) {
                return;
            }
            // A slap of the knees
            yield* wait(pet, 0.25, { squash: true });
            pet.say(words, 2);
            yield* wait(pet, 2, { hy: -1 });
            yield* pick([look, chat, nod, stroll])(pet);
            yield* wait(pet, random(2, 7), (t) => ({ tail: t % 2 > 1.5 }));
        }
    }

    const stroll = (pet) => travel(pet, 2, pet.species.walk);

    // Run a script, and do something else on each frame of it
    function* during(script, each) {
        try {
            while (!script.next().done) {
                each();
                yield;
            }
        } finally {
            script.return();
        }
    }

    // Go to a place on the same surface
    function* goTo(pet, x, speed = pet.species.walk * 1.5) {
        for (let t = 0; t < 12 && pet.support && Math.abs(x - pet.x) > 3 * options.scale; t += pet.dt) {
            pet.dir = x < pet.x ? -1 : 1;
            if (pet.step(speed)) {
                return;
            }
            pet.pose = { legs: 0 };
            yield;
        }
    }

    // Nobody can take the last biscuit
    function* offer(pet) {
        const other = neighbour(pet, ({ pose }) => pose.snore === undefined);
        if (!other || !(yield* approach(pet, other, pet.species.walk * 1.3, 42))) {
            yield* chat(pet);
            return;
        }
        const script = wait(other, 20, {});
        face(other, pet);
        other.do(script);
        const biscuit = new Sprite("biscuit");
        const between = () => {
            biscuit.x = (pet.x + other.x) / 2;
            biscuit.y = pet.y;
            biscuit.render();
        };
        const lines = [
            [pet, "YOU HAVE IT"], [other, "NAH, YOU"], [pet, "NO, GO ON"], [other, "I COULDN'T"], [pet, "I'M STUFFED"],
            [other, "SAME HERE"], [pet, "YOU SURE?"], [other, "YEAH, NAH"],
        ];
        try {
            for (const [speaker, words] of lines) {
                if (other.script !== script || !alongside(pet, other)) {
                    return;
                }
                speaker.say(words, 1.4);
                yield* during(wait(pet, 1.4, { hy: speaker === pet ? 2 : 0 }), between);
            }
            const goal = biscuit.x - pet.dir * pet.half;
            yield* during(goTo(pet, goal), () => biscuit.render());
            pet.dir = biscuit.x < pet.x ? -1 : 1;
            yield* during(wait(pet, 0.5, pet.species.eat), () => biscuit.render());
        } finally {
            biscuit.remove();
        }
        pet.say("OH, GO ON THEN");
        other.say("!!");
        yield* wait(pet, 1.6, (t) => ({ mouth: Math.floor(t * 6) % 2 ? "chew" : "", eye: "shut" }));
    }

    // ----- Mischief -----

    // Number 8 fencing wire fixes anything, for a while
    function* fix(pet) {
        const s = options.scale;
        if (!pet.support) {
            return;
        }
        if (!pet.support.element && pet.species.flies) {
            yield* perch(pet);
        }
        const element = pet.support?.element;
        if (!element) {
            yield* pry(pet);
            return;
        }
        const wire = new Sprite("wire");
        const beside = () => {
            [wire.x, wire.y, wire.dir] = [pet.x + pet.dir * 18 * s, pet.y, pet.dir];
            wire.render();
        };
        try {
            pet.say("NO. 8 WIRE!", 1.8);
            yield* during(wait(pet, 1.8, { hy: 1 }), beside);
            for (let i = 0; i < 6; i++) {
                nudge(element, ["translateY(1px)"], 130);
                yield* during(wait(pet, 0.18, { hx: 1, hy: 3 }), beside);
                yield* during(wait(pet, 0.16, { ...pet.species.eat, shiver: 1 }), beside);
            }
            pet.say("SHE'LL BE RIGHT", 2.2);
            yield* during(wait(pet, 3.2, { hy: -2 }), beside);
            pet.say("TWANG!", 0.9);
            if (pet.support?.element) {
                const { left, right } = pet.support;
                const most = clamp(900 / (right - left), 0.3, 3);
                nudge(element, [1, -0.7, 0.45, -0.25, 0.1].map((share) => `rotate(${pet.dir * most * share}deg)`), 1500);
            }
            for (let vy = -420, t = 0; t < 1.6 && wire.y < height + SIZE * s; vy += GRAVITY * pet.dt, t += pet.dt) {
                wire.x += pet.dir * 160 * pet.dt;
                wire.y += vy * pet.dt;
                wire.turn = (wire.turn || 0) + 700 * pet.dt;
                wire.render();
                pet.pose = { eye: "wide", hy: -2 };
                yield;
            }
        } finally {
            wire.remove();
        }
        pet.say("OH, BOTHER", 1.5);
        yield* wait(pet, 1.5, { hy: 4 });
    }

    const giggle = (pet) => wait(pet, 1, { shiver: 2, eye: "shut", mouth: "open" });

    // Lean on someone until they go over the edge
    function* shove(pet) {
        const other = pet.support.element && neighbour(pet, ({ size }) => size <= pet.size);
        if (!other || !(yield* approach(pet, other, pet.species.walk, 25))) {
            yield* tug(pet);
            return;
        }
        const script = wait(other, 6, { eye: "wide", lean: -7, legs: 0 });
        other.do(script);
        while (other.script === script && alongside(pet, other)) {
            if (pet.step(13)) {
                break;
            }
            pet.pose = { legs: 0, lean: 8, hy: 3 };
            other.dir = -pet.dir;
            other.x = pet.x + pet.dir * 25 * options.scale;
            yield;
        }
        if (!alongside(pet, other)) {
            other.say("HEY!");
            yield* wait(pet, 0.7, { hx: 1, hy: 5, eye: "wide" });
            yield* giggle(pet);
        }
    }

    // Pull a tail, then look as if it was someone else
    function* tug(pet) {
        const other = neighbour(pet);
        if (!other || !(yield* approach(pet, other, pet.species.walk * 0.7, 26, { hy: 4, sit: 0.3 }))) {
            yield* walk(pet);
            return;
        }
        yield* wait(pet, 0.4, { hx: 4, hy: 7, mouth: "open" });
        yield* wait(pet, 0.4, { hx: 0, hy: 6, lean: -7 });
        if (alongside(pet, other)) {
            other.say("YOUCH!");
            other.do(fall(other, pet.dir * 70, -270));
        }
        pet.dir *= -1;
        yield* wait(pet, 1.6, { hy: -3 });
        yield* giggle(pet);
    }

    // Stand behind someone, and do whatever they do
    function* mimic(pet) {
        const other = neighbour(pet);
        if (!other || !(yield* approach(pet, other, pet.species.walk * 1.3, 32))) {
            yield* walk(pet);
            return;
        }
        let words = null;
        for (let t = 0; t < 7 && alongside(pet, other); t += pet.dt) {
            pet.dir = other.dir;
            if (other.words !== words) {
                words = other.words;
                if (words) {
                    pet.say(words);
                }
            }
            const { legs, ...pose } = other.pose;
            pet.pose = pose;
            if (legs !== undefined && !pet.step(other.species.walk)) {
                pet.pose = { ...pose, legs };
            }
            yield;
        }
        if (alongside(pet, other)) {
            face(other, pet);
            other.say("STOP IT!");
            other.do(look(other, 1.5));
            yield* giggle(pet);
        }
    }

    // Put something in its mouth
    function carry(pet, thing) {
        const s = options.scale * pet.size;
        thing.dir = pet.dir;
        thing.x = pet.x + pet.dir * 13 * s;
        thing.y = pet.y - (pet.pose.fly === undefined ? 15 - (pet.pose.hy || 0) : 12) * s;
    }

    // Somebody is missing a jandal
    function* pinch(pet) {
        const s = options.scale;
        const jandal = new Sprite("jandal");
        const carry = (script) => during(script, () => {
            carry(pet, jandal);
            jandal.render();
        });
        try {
            pet.say("MINE!");
            yield* carry(pet.species.flies ? perch(pet) : travel(pet, 3, pet.species.run, { eye: "wide" }));
            yield* carry(wait(pet, 2.5, (t) => ({ hy: Math.floor(t * 4) % 2 * 4, eye: t % 1.2 > 0.8 ? "shut" : "" })));
            // It doesn't taste of much
            for (let vy = -260; jandal.y < height + SIZE * s; vy += GRAVITY * pet.dt) {
                jandal.x += pet.dir * 110 * pet.dt;
                jandal.y += vy * pet.dt;
                jandal.turn = (jandal.turn || 0) + 420 * pet.dt;
                jandal.render();
                pet.pose = { hy: -2, eye: "wide" };
                yield;
            }
        } finally {
            jandal.remove();
        }
    }

    // ----- Cats and dogs -----

    // Where the pointer last was
    const pointer = { x: 0, y: 0, time: -Infinity };

    window.addEventListener("pointermove", (event) => {
        Object.assign(pointer, { x: event.clientX, y: event.clientY, time: performance.now() });
    }, { passive: true });

    const lively = () => performance.now() - pointer.time < 6000;

    // Crouch, wiggle, and leap
    function* pounce(pet, target = lively() && Math.abs(pointer.x - pet.x) < 160 * options.scale ? pointer : null) {
        if (target) {
            face(pet, target);
        }
        yield* wait(pet, 1.1, (t) => ({ squash: true, hy: 3, eye: "wide", tail: Math.floor(t * 8) % 2 === 1 }));
        const up = target ? clamp(pet.y - target.y, 20, 260) : 40;
        const vy = -Math.sqrt(2 * GRAVITY * up);
        const vx = target ? clamp((target.x - pet.x) / (-vy / GRAVITY), -500, 500) : pet.dir * 160;
        if (Math.abs(vx) > 10) {
            pet.dir = vx < 0 ? -1 : 1;
        }
        yield* fall(pet, vx, vy);
        yield* wait(pet, 0.8, { hy: 2, eye: "wide", tail: true });
    }

    function* groom(pet) {
        yield* wait(pet, random(3, 6), (t) => ({ upright: true, hx: -1, hy: 6 + Math.floor(t * 4) % 2 * 2, eye: "shut" }));
        yield* wait(pet, 1, { upright: true });
    }

    function* gaze(pet) {
        yield* wait(pet, random(3, 7), (t) => ({ upright: true, tail: t % 2 > 1.3, eye: t % 4 > 3.5 ? "shut" : "" }));
    }

    // For no reason at all
    function* zoom(pet) {
        yield* wait(pet, 0.5, { squash: true, eye: "wide" });
        yield* travel(pet, random(2, 4), pet.species.run * 1.6, { eye: "wide", tail: true });
    }

    function* hiss(pet, other) {
        face(pet, other);
        pet.say("HSSS!");
        yield* wait(pet, 1.6, { arch: true, eye: "wide", mouth: "open" });
    }

    function* pant(pet) {
        yield* wait(pet, random(2, 5), (t) => ({ upright: true, mouth: "open", hy: Math.floor(t * 5) % 2 * 0.5, tail: Math.floor(t * 7) % 2 === 1 }));
    }

    // Come to the pointer, and wait to be noticed
    function* heel(pet) {
        for (let t = 0; t < 6 && lively() && Math.abs(pointer.x - pet.x) > 14 * options.scale; t += pet.dt) {
            face(pet, pointer);
            if (pet.step(pet.species.run * 0.8)) {
                break;
            }
            pet.pose = { legs: 0, mouth: "open", tail: Math.floor(t * 7) % 2 === 1 };
            yield;
        }
        yield* pant(pet);
    }

    // A working dog, whether or not there's work
    function* herd(pet) {
        const flock = neighbour(pet, ({ kind }) => kind === "sheep" || kind === "cow");
        if (!flock) {
            yield* heel(pet);
            return;
        }
        yield* wait(pet, 1, { squash: true, hy: 2, eye: "wide" });
        if (yield* approach(pet, flock, pet.species.run, 42)) {
            pet.say("WOOF!");
            flock.do(flee(flock, pet));
            yield* travel(pet, 2, flock.species.run * 0.9, { mouth: "open", tail: true });
            yield* pant(pet);
        }
    }

    function* chase(pet) {
        const cat = neighbour(pet, ({ kind }) => kind === "cat");
        if (!cat) {
            yield* zoom(pet);
            return;
        }
        pet.say("WOOF!");
        if (yield* approach(pet, cat, pet.species.run, 34)) {
            if (chance(0.5)) {
                cat.do(flee(cat, pet));
                yield* travel(pet, 1.5, pet.species.run, { mouth: "open" });
            } else {
                cat.do(hiss(cat, pet));
                yield* wait(pet, 0.7, { eye: "wide", squash: true });
                pet.say("YIPE!");
                yield* flee(pet, cat);
            }
        }
    }

    // ----- Birds -----

    // Kea can't leave anyone to sleep
    function* prank(pet) {
        const sleeper = neighbour(pet, (other) => other.pose.snore !== undefined);
        if (!sleeper || !(yield* approach(pet, sleeper, pet.species.walk))) {
            yield* peck(pet);
            return;
        }
        for (let i = 0; i < 2; i++) {
            yield* wait(pet, 0.25, { hx: 1, hy: 3 });
            yield* wait(pet, 0.15, { hx: 5, hy: 10 });
        }
        if (alongside(pet, sleeper)) {
            sleeper.say("!?");
            sleeper.do(look(sleeper, 2));
            pet.say("KEE-HEE!");
            yield* flee(pet, sleeper);
        }
    }

    // Every so often a kiwi finds a balloon, and is a flying bird for a while
    function* soar(pet) {
        const s = options.scale;
        const balloon = new Sprite("balloon");
        const top = Math.max(60 * s, pet.y - random(60, 130) * s);
        try {
            pet.support = null;
            pet.say("I CAN FLY!", 2.5);
            const from = pet.x;
            for (let t = 0; t < 7; t += pet.dt) {
                pet.y = Math.max(top, pet.y - 26 * s * pet.dt);
                pet.x = clamp(from + pet.dir * t * 9 * s + Math.sin(t * 2) * 4 * s, pet.half, Math.max(pet.half, width - pet.half));
                pet.pose = { dangle: true, flap: 1 + Math.floor(t * 8) % 2 };
                balloon.x = pet.x;
                balloon.y = pet.y - 18 * s;
                balloon.render();
                yield;
            }
        } finally {
            balloon.remove();
        }
        pet.say("POP!", 0.8);
        yield* fall(pet);
    }

    // A male kakapo puffs himself up, and booms through the night
    function* boom(pet) {
        yield* wait(pet, 1, (t) => ({ puff: Math.floor(t * 2), hy: 2 }));
        for (let i = 0; i < 4 && !pet.gone; i++) {
            pet.say("BOOM", 0.7);
            yield* wait(pet, 0.7, { puff: 2, hy: 4, eye: "shut" });
            yield* wait(pet, 0.7, { puff: 1, hy: 3 });
        }
    }

    // Its answer to all danger, which works on eagles
    function* freeze(pet) {
        yield* wait(pet, random(2.5, 4), { eye: "wide" });
        yield* wait(pet, 0.8, { eye: "shut" });
    }

    // On its belly
    function* slide(pet) {
        yield* wait(pet, 0.4, { hx: 2, hy: 2, flap: 1 });
        try {
            pet.pivot = 36;
            for (let speed = 95, t = 0; speed > 8; speed *= Math.exp(-0.7 * pet.dt), t += pet.dt) {
                pet.spin = pet.dir * (1 + 89 * ease(t / 0.25));
                pet.pose = { loose: true, flap: 1 + Math.floor(speed / 6) % 2 };
                if (pet.step(speed)) {
                    break;
                }
                yield;
            }
            for (let t = 0; t < 0.4; t += pet.dt) {
                pet.spin = pet.dir * (90 - 89 * ease(t / 0.4));
                yield;
            }
        } finally {
            pet.spin = 0;
            pet.pivot = 32;
        }
        yield* wait(pet, 0.7, (t) => ({ flap: 1 + Math.floor(t * 9) % 2 }));
    }

    function* trumpet(pet) {
        pet.say(pet.species.call, 1.8);
        yield* wait(pet, 1.8, (t) => ({ hy: -2, mouth: "open", flap: 1 + Math.floor(t * 7) % 2 }));
    }

    // It's not a pukeko, and it's tired of being asked
    function* bristle(pet) {
        const other = neighbour(pet, ({ kind }) => kind === "pukeko");
        if (!other) {
            yield* forage(pet);
            return;
        }
        if (yield* approach(pet, other, pet.species.run, 34)) {
            pet.say("NOT A P\u016aKEKO!", 2);
            other.do(flee(other, pet));
            yield* wait(pet, 2, (t) => ({ mouth: Math.floor(t * 5) % 2 ? "open" : "", hy: 2 }));
        }
    }

    // Everyone nearby leaves the ground
    function* stomp(pet) {
        for (let i = 0; i < 3 && pet.support; i++) {
            yield* wait(pet, 0.5, { lean: -9, hy: -4 });
            pet.say("THUD", 0.4);
            for (const other of pets) {
                if (other !== pet && alongside(pet, other) && Math.abs(other.x - pet.x) < 130 * options.scale) {
                    other.do(fall(other, 0, -160));
                }
            }
            nudge(pet.support?.element, ["translateY(3px)"], 200);
            yield* wait(pet, 0.5, { squash: true });
        }
    }

    function* boot(pet, eagle) {
        face(pet, eagle);
        pet.say("THWACK!");
        yield* wait(pet, 0.6, { kick: true, eye: "wide" });
        yield* wait(pet, 1, { hy: -1 });
    }

    // Taken for a ride, and always put back
    function* carried(pet, eagle) {
        pet.support = null;
        for (let t = 0; eagle.prey === pet && !eagle.gone; t += pet.dt) {
            pet.x = eagle.x;
            pet.y = eagle.y + (pet.species.size[1] - 6) * options.scale;
            pet.pose = { dangle: true, eye: "wide", flap: 1 + Math.floor(t * 8) % 2 };
            yield;
        }
        yield* fall(pet);
    }

    // It hunted moa, which weighed up to 15 times as much. Here, the moa have had time to practise
    function* hunt(pet) {
        const prey = pick(pets.filter((other) => other !== pet && other.kind !== "eagle" && free(other)));
        if (!prey) {
            yield* perch(pet);
            return;
        }
        const s = options.scale;
        // It stays in the window, even if its prey doesn't
        const above = () => clamp(prey.x, pet.half, Math.max(pet.half, width - pet.half));
        yield* fly(pet, () => [above(), 40 * s]);
        pet.say(pet.species.call);
        pets.filter((other) => other.kind === "kakapo" && other !== prey && free(other)).forEach((other) => other.do(freeze(other)));
        yield* fly(pet, () => [above(), prey.y - (prey.species.size[1] - 6) * s]);
        if (free(prey) && prey.kind === "moa") {
            prey.do(boot(prey, pet));
            pet.say("YEOW!");
            yield* fall(pet, prey.dir * 260, -220);
            return;
        }
        if (free(prey)) {
            try {
                pet.prey = prey;
                prey.do(carried(prey, pet));
                prey.say(prey.species.call);
                const spot = [random(pet.half, Math.max(pet.half, width - pet.half)), random(50 * s, Math.max(50 * s, height * 0.5))];
                yield* fly(pet, () => spot);
            } finally {
                pet.prey = null;
            }
        }
        yield* perch(pet);
    }

    // ----- Events -----

    // Now and then, something turns up. Each event returns whether it could happen

    // It settles on somebody's head in the end
    function* butterflyLife(bug) {
        const s = options.scale;
        const flutter = function* (target, seconds) {
            const from = [bug.x, bug.y];
            for (let t = 0; t < seconds; t += bug.dt) {
                const [x, y] = target();
                const u = t / seconds;
                bug.x = from[0] + (x - from[0]) * u + Math.sin(t * 5) * 7 * s;
                bug.y = from[1] + (y - from[1]) * u + Math.sin(t * 8) * 4 * s;
                bug.pose = { flap: Math.round(Math.abs(Math.cos(t * 13)) * 6) };
                yield;
            }
        };
        for (let i = 0; i < 5; i++) {
            const spot = [random(0, width), random(Math.min(height * 0.5, height - 60 * s), height - 20 * s)];
            yield* flutter(() => spot, 2.5);
            const cat = nearest(bug, pets.filter((pet) => pet.kind === "cat" && free(pet)));
            if (cat && Math.abs(cat.x - bug.x) < 140 * s) {
                cat.do(pounce(cat, { x: bug.x, y: bug.y - 20 * s }));
            }
        }
        const host = pick(pets.filter(free));
        if (host) {
            const head = () => [host.x + host.dir * 9 * s, host.y - (host.species.size[1] - 20) * s];
            yield* flutter(head, 2);
            if (free(host)) {
                host.do(gazeUp(host));
                for (let t = 0; t < 4 && free(host); t += bug.dt) {
                    [bug.x, bug.y] = head();
                    bug.pose = { flap: Math.round(Math.abs(Math.cos(t * 2)) * 6) };
                    yield;
                }
            }
        }
        yield* flutter(() => [bug.x < width / 2 ? -60 * s : width + 60 * s, -40 * s], 4);
    }

    function* gazeUp(pet) {
        yield* wait(pet, 4.5, (t) => ({ eye: t % 2 > 1.7 ? "shut" : "wide" }));
    }

    // Something that isn't an animal, with a life of its own
    class Prop extends Sprite {
        constructor(kind, life, start) {
            super(kind);
            Object.assign(this, start);
            this.dt = 0;
            this.script = life(this);
            props.push(this);
        }

        // Like an animal, it moves with what it's standing on
        follow() {
            if (this.on.floor) {
                this.y = height;
                return;
            }
            const box = measure(this.on.element);
            if (!roomy(box)) {
                this.on = FLOOR;
                return;
            }
            this.x += box.left - this.on.left;
            this.y = box.top;
            Object.assign(this.on, box);
        }

        tick(dt) {
            this.dt = dt;
            if (this.on) {
                this.follow();
            }
            if (this.script.next().done) {
                this.remove();
            }
        }

        remove() {
            this.gone = true;
            if (!this.ending) {
                this.ending = true;
                this.script.return();
            }
            props = props.filter((other) => other !== this);
            super.remove();
        }
    }

    // ----- Scenes -----

    // The most animals that are free in one place, in any order, if there are enough
    function group(least, test = () => true) {
        const places = new Map();
        for (const pet of pets.filter((one) => free(one) && test(one))) {
            const { element } = pet.support;
            places.set(element, [...places.get(element) || [], pet]);
        }
        const [most = []] = [...places.values()].sort((a, b) => b.length - a.length);
        return most.length >= least ? most.map((pet) => [Math.random(), pet]).sort(([a], [b]) => a - b).map(([, pet]) => pet) : null;
    }

    const copy = (on) => (on.floor ? FLOOR : { ...on });

    // Where it can stand, keeping clear of the ends
    function within(on, x, margin = 20) {
        const [left, right] = on.floor ? [0, width] : [Math.max(0, on.left), Math.min(width, on.right)];
        const gap = Math.min(margin * options.scale, (right - left) / 2);
        return clamp(x, left + gap, right - gap);
    }

    const middle = (list) => list.reduce((sum, { x }) => sum + x, 0) / list.length;

    function* pass(prop, seconds) {
        for (let t = 0; t < seconds; t += prop.dt) {
            yield;
        }
    }

    // Only one of these at a time
    const SCENES = ["jandal", "box", "cone"];
    const airborne = () => props.some(({ kind }) => kind === "skydiver");
    const busy = () => props.some(({ kind }) => SCENES.includes(kind)) || pets.some(({ mob }) => mob);

    // Gather round something, and wait
    function* attend(pet, prop, place) {
        if (!pet.support) {
            return;
        }
        const side = place % 2 ? 1 : -1;
        const x = within(pet.support, prop.x + side * (24 + Math.floor(place / 2) * 24) * options.scale);
        yield* goTo(pet, x);
        face(pet, prop);
        yield* wait(pet, 25, (t) => ({ hy: t % 3 > 2.5 ? 2 : 0 }));
    }

    // A jandal goes missing, and it wasn't the kea, honest
    function* jandalLife(jandal) {
        const { owner, thief } = jandal;
        const s = options.scale;
        const both = () => free(owner) && alongside(owner, thief);
        let held = false;
        // Give one of them something to do, and say whether they're both still here at the end
        const act = function* (pet, script) {
            pet.do(script);
            while (pet.script === script && both()) {
                if (held) {
                    carry(thief, jandal);
                }
                yield;
            }
            return both();
        };
        const story = function* () {
            const place = owner.support;
            let away = Math.sign(thief.x - owner.x) || 1;
            owner.dir = -away;
            owner.do(wait(owner, 40, { sit: true, eye: "shut", hy: 2 }));
            jandal.x = within(place, owner.x + away * 24 * s);
            if (!(yield* act(thief, goTo(thief, jandal.x + away * thief.half * 0.8)))) {
                return false;
            }
            face(thief, jandal);
            if (!(yield* act(thief, wait(thief, 0.5, thief.species.eat)))) {
                return false;
            }
            held = true;
            jandal.on = null;
            if (Math.abs(within(place, owner.x + away * 100 * s) - owner.x) < 60 * s) {
                away *= -1;
            }
            if (!(yield* act(thief, goTo(thief, within(place, owner.x + away * 100 * s), thief.species.run)))) {
                return false;
            }
            thief.dir = away;
            thief.do(wait(thief, 60, (t) => ({ hy: 2 + Math.floor(t * 5) % 2 * 2, eye: t % 3 > 2.4 ? "shut" : "" })));

            owner.say("WHERE'S MY JANDAL?", 2.2);
            if (!(yield* act(owner, wait(owner, 1.6, { eye: "wide" }))) || !(yield* act(owner, hop(owner)))) {
                return false;
            }
            owner.say("NOT HERE", 1.4);
            if (!(yield* act(owner, wait(owner, 1.4, (t) => ({ back: t % 1.4 > 0.7, hy: 2 }))))) {
                return false;
            }
            face(owner, thief);
            if (!(yield* act(owner, hop(owner))) || !(yield* act(owner, goTo(owner, thief.x - Math.sign(thief.x - owner.x) * 40 * s)))) {
                return false;
            }
            face(owner, thief);
            owner.say("OI! THAT'S MINE!", 1.7);
            if (!(yield* act(owner, wait(owner, 1.8, { eye: "wide" })))) {
                return false;
            }
            face(thief, owner);
            thief.say("WHAT JANDAL?", 1.7);
            if (!(yield* act(thief, wait(thief, 1.8, { eye: "wide" })))) {
                return false;
            }
            held = false;
            jandal.on = copy(thief.support);
            jandal.x = (owner.x + thief.x) / 2;
            jandal.pose = { bitten: true };
            thief.do(giggle(thief));
            owner.say("SHE'LL BE RIGHT", 2);
            return (yield* act(owner, wait(owner, 2, { hy: 4 }))) && (yield* act(owner, goTo(owner, jandal.x)));
        };
        if (yield* story()) {
            return;
        }
        // Somebody left in the middle of it, so it's lost for good
        jandal.on = null;
        for (let vy = -260; jandal.y < height + SIZE * s; vy += GRAVITY * jandal.dt) {
            jandal.y += vy * jandal.dt;
            jandal.turn = (jandal.turn || 0) + 420 * jandal.dt;
            yield;
        }
    }

    // How fast a mob of sheep goes
    const DROVE = 34;

    // Where one of the mob should be, counting back from the front
    const slot = ({ x, dir }, place) => x - dir * place * 25 * options.scale;

    // Whether it's off the far side of the window
    const past = ({ x, mob }) => (mob.dir > 0 ? x - width : -x) > SIZE * options.scale;

    // Hurry when it's behind its place, and stop when it's there and nobody is moving
    function keepUp(pet, goal) {
        const { mob } = pet;
        pet.dir = mob.dir;
        const speed = clamp((mob.waiting ? 0 : DROVE) + (goal - pet.x) * mob.dir / options.scale * 1.5, 0, 75);
        if (speed < 5) {
            return false;
        }
        pet.step(speed);
        return true;
    }

    function* mustered(sheep) {
        const { mob, place } = sheep;
        while (!past(sheep)) {
            if (sheep.astray) {
                sheep.dir = -mob.dir;
                sheep.step(sheep.species.run);
                sheep.pose = { legs: 0, eye: "wide", mouth: "open" };
            } else {
                sheep.pose = keepUp(sheep, slot(mob, place)) ? { legs: 0 } : sheep.species.eat;
            }
            yield;
        }
        dismiss(sheep);
    }

    // A dog brings the mob across, except for the one that always goes the wrong way
    function* muster(dog) {
        const { mob } = dog;
        const stray = mob.sheep[pick([1, 2])];
        let fetched = false;
        let bark = 2;
        for (let t = 0; !past(dog); t += dog.dt) {
            mob.x += mob.dir * DROVE * options.scale * dog.dt;
            keepUp(dog, slot(mob, mob.sheep.length + 0.6) + Math.sin(t * 1.4) * 9 * options.scale);
            dog.pose = { legs: 0, mouth: "open", tail: true };
            if (t > bark) {
                bark = t + random(2.5, 4.5);
                dog.say("WOOF!", 0.8);
            }
            if (!fetched && (mob.dir > 0 ? dog.x : width - dog.x) > width * 0.3) {
                fetched = true;
                yield* fetch(dog, stray);
            }
            yield;
        }
        dismiss(dog);
    }

    function* fetch(dog, stray) {
        const { mob } = dog;
        const s = options.scale;
        // How far ahead of the dog it is, on the way they should be going
        const ahead = () => (stray.x - dog.x) * mob.dir;
        mob.waiting = true;
        stray.astray = true;
        stray.say("NAH!", 1.2);
        while (ahead() > -35 * s) {
            dog.pose = { eye: "wide" };
            yield;
        }
        nearest(dog, pets.filter(free))?.say("GET IN BEHIND!", 2);
        while (ahead() < 24 * s) {
            dog.dir = -mob.dir;
            dog.step(120);
            dog.pose = { legs: 0, mouth: "open", eye: "wide" };
            yield;
        }
        stray.astray = false;
        dog.say("WOOF!", 1);
        while ((slot(mob, stray.place) - stray.x) * mob.dir > 10 * s) {
            dog.pose = keepUp(dog, stray.x - mob.dir * 28 * s) ? { legs: 0, mouth: "open" } : { mouth: "open" };
            yield;
        }
        mob.waiting = false;
    }

    // From one place to another in a hop, which works for a cone too
    function* bounce(prop, from, x, seconds = 0.45) {
        for (let t = 0; t < seconds; t += prop.dt) {
            const u = t / seconds;
            prop.x = from + (x - from) * u;
            prop.y = height - Math.sin(u * Math.PI) * 26 * options.scale;
            yield;
        }
        prop.x = x;
        prop.y = height;
    }

    // One cone is never enough. The first is in charge of the others
    function* roadworksLife(first) {
        const s = options.scale;
        const count = clamp(Math.floor(width / (55 * s)), 3, 9);
        const spot = (i) => width * (first.dir > 0 ? i + 1 : count - i) / (count + 1);
        for (let vy = 0; first.y < height; vy += GRAVITY * first.dt) {
            first.y = Math.min(height, first.y + vy * first.dt);
            yield;
        }
        first.on = FLOOR;
        new Prop("limit", limitLife, { x: within(FLOOR, spot(0) - first.dir * 20 * s), y: height, on: FLOOR, site: first });
        const cones = [first];
        yield* pass(first, 1.2);
        for (let i = 1; i < count; i++) {
            cones.push(new Prop("cone", coneLife, { x: spot(i - 1), y: height, on: FLOOR, goal: spot(i), site: first }));
            yield* pass(first, 0.9 - i * 0.06);
        }
        yield* pass(first, 1);
        const remark = function* (words) {
            pick(pets.filter(free))?.say(words, 2);
            yield* pass(first, 3);
        };
        yield* remark("WHO'S WORKING?");
        // Kea move road cones in Fiordland too
        const kea = pets.find((pet) => free(pet) && pet.kind === "kea" && pet.support.floor);
        if (kea) {
            kea.do(shift(kea, nearest(kea, cones.slice(1))));
        }
        yield* pass(first, 4);
        yield* remark("STILL 30?");
        yield* remark("DONE BY WINTER");
        // They go one at a time, and somebody always forgets the last
        for (const cone of cones.slice(1, -1)) {
            cone.packed = true;
            yield* pass(first, 0.25);
        }
        first.done = true;
        first.on = null;
        yield* tumble(first);
        first.hidden = true;
        yield* pass(first, 3);
        yield* remark("MISSED ONE");
        cones[cones.length - 1].packed = true;
    }

    function* coneLife(cone) {
        yield* bounce(cone, cone.x, cone.goal);
        while (!cone.packed && !cone.site.gone) {
            if (cone.holder) {
                carry(cone.holder, cone);
            }
            yield;
        }
        cone.on = null;
        yield* tumble(cone);
    }

    function* limitLife(limit) {
        while (!limit.site.done && !limit.site.gone) {
            yield;
        }
        limit.on = null;
        yield* tumble(limit);
    }

    // Up a little, then off the bottom of the window
    function* tumble(prop) {
        for (let vy = -300; prop.y < height + SIZE * options.scale; vy += GRAVITY * prop.dt) {
            prop.y += vy * prop.dt;
            prop.turn = (prop.turn || 0) + 260 * prop.dt;
            yield;
        }
    }

    // Move a cone to somewhere better
    function* shift(pet, cone) {
        const s = options.scale;
        const side = Math.sign(pet.x - cone.x) || 1;
        yield* goTo(pet, cone.x + side * 16 * s);
        face(pet, cone);
        yield* wait(pet, 0.5, pet.species.eat);
        if (cone.gone || cone.packed || !pet.support) {
            return;
        }
        cone.holder = pet;
        try {
            yield* goTo(pet, within(FLOOR, pet.x + (pet.x < width / 2 ? 1 : -1) * 80 * s, 40));
            yield* wait(pet, 0.3, pet.species.eat);
        } finally {
            cone.holder = null;
        }
        pet.say("MUCH BETTER", 1.6);
        yield* wait(pet, 1.6, { hy: -2 });
    }

    // Bird of the Year, with the usual irregularities
    function* boxLife(box) {
        const { birds } = box;
        const signs = birds.map((pet, i) => {
            const x = within(box.on, box.x + (i % 2 ? 1 : -1) * (44 + Math.floor(i / 2) * 46) * options.scale, 24);
            return new Prop("sign", signLife, { x, y: box.y, on: copy(box.on), box, name: SPECIES[pet.kind].label.replace("Haast's ", "").toUpperCase() });
        });
        birds.forEach((pet, i) => pet.do(attend(pet, signs[i], i)));
        yield* pass(box, 3);
        for (let i = 0; i < 4; i++) {
            const pet = birds[i % birds.length];
            if (free(pet)) {
                pet.say(pick(["VOTE FOR ME!", "PICK ME!", "I'M THE BEST", "NATIVE AS!"]), 1.6);
                pet.do(groove(pet, 6));
            }
            yield* pass(box, 1.3);
        }
        // Kea can't help themselves
        const cheat = birds.find(({ kind }) => kind === "kea") || birds[0];
        if (free(cheat)) {
            cheat.do(stuff(cheat, box));
        }
        yield* pass(box, 8.5);
        signs[birds.indexOf(cheat)].won = true;
        for (const pet of birds.filter((one) => one !== cheat && free(one))) {
            pet.say(pick(["RIGGED!", "RECOUNT!", "NOT EVEN!"]), 2);
            pet.do(wait(pet, 3, (t) => ({ hy: 2, shiver: t < 0.7 ? 2 : 0 })));
        }
        if (free(cheat)) {
            cheat.do(dance(cheat));
        }
        yield* pass(box, 4.5);
    }

    function* signLife(sign) {
        while (!sign.box.gone) {
            sign.pose = { name: sign.name, won: sign.won };
            yield;
        }
    }

    function* stuff(pet, box) {
        yield* goTo(pet, box.x - Math.sign(box.x - pet.x) * 20 * options.scale, pet.species.run);
        face(pet, box);
        for (const words of ["ONE VOTE", "TWO VOTES", "300 VOTES", "9,000 VOTES"]) {
            pet.say(words, 1.2);
            yield* wait(pet, 0.5, { hx: 2, hy: 6 });
            yield* wait(pet, 0.8, { hy: -1 });
        }
        yield* giggle(pet);
    }

    // It's spring, and it has a nest
    function* magpieLife(magpie) {
        const s = options.scale;
        const glide = function* (target, seconds, dip = 0) {
            const from = [magpie.x, magpie.y];
            for (let t = 0; t < seconds; t += magpie.dt) {
                const u = ease(t / seconds);
                const [x, y] = target();
                const before = [magpie.x, magpie.y];
                magpie.x = from[0] + (x - from[0]) * u;
                magpie.y = from[1] + (y - from[1]) * u + Math.sin(u * Math.PI) * dip;
                if (Math.abs(magpie.x - before[0]) > 0.5) {
                    magpie.dir = magpie.x < before[0] ? -1 : 1;
                }
                magpie.turn = clamp((magpie.y - before[1]) * 4, -35, 35) * magpie.dir || 0.1;
                magpie.pose = { flap: magpie.y > before[1] + 1 ? 1 : Math.floor(t * 24) % 6 };
                yield;
            }
        };
        for (let i = 0; i < 4; i++) {
            const target = pick(pets.filter(free));
            if (!target) {
                break;
            }
            const side = magpie.x < target.x ? 1 : -1;
            const above = () => [clamp(target.x - side * 90 * s, 0, width), Math.max(40 * s, target.y - 130 * s)];
            yield* glide(above, 1.1);
            yield* glide(() => [target.x, target.y - (target.species.size[1] - 14) * s], 0.7);
            if (free(target)) {
                target.say(pick(["OI!", "DUCK!", "WATCH IT!", "GET OFF!", "IT'S SPRING!"]));
                target.do(chance(0.5) ? flee(target, { x: target.x - side }) : wait(target, 1.5, { squash: true, sit: 0.6, eye: "shut", hy: 5 }));
            }
            yield* glide(() => [clamp(target.x + side * 90 * s, 0, width), Math.max(40 * s, target.y - 120 * s)], 0.8);
        }
        yield* glide(() => [magpie.dir > 0 ? width + 60 * s : -60 * s, 30 * s], 1.6);
    }

    // It isn't being friendly. Whoever's walking stirs up the insects
    function* fantailLife(bird) {
        const s = options.scale;
        let friend = bird.friend;
        const flit = function* (target, seconds) {
            const from = [bird.x, bird.y];
            for (let t = 0; t < seconds; t += bird.dt) {
                const u = ease(t / seconds);
                const [x, y] = target();
                const dx = x - from[0];
                bird.x = from[0] + dx * u;
                bird.y = from[1] + (y - from[1]) * u - Math.sin(u * Math.PI) * 7 * s;
                bird.dir = dx < 0 ? -1 : 1;
                bird.pose = { flap: Math.floor(t * 40) % 6 };
                yield;
            }
        };
        for (let i = 0; i < 26; i++) {
            if (!free(friend)) {
                friend = pets.find(free);
                if (!friend) {
                    break;
                }
            }
            const [behind, up] = [random(14, 34), random(8, 34)];
            const near = () => [friend.x - friend.dir * behind * s, friend.y - up * s];
            yield* flit(near, i ? random(0.35, 0.6) : 2);
            const stay = near();
            for (let t = random(0.1, 0.5); t > 0; t -= bird.dt) {
                [bird.x, bird.y] = stay;
                bird.dir = friend.x < bird.x ? -1 : 1;
                bird.pose = { flap: Math.floor(t * 20) % 6 };
                yield;
            }
            if (i === 4) {
                friend.do(travel(friend, 9, friend.species.walk));
            } else if (i === 14) {
                friend.say(pick(["AGAIN?", "HELLO, YOU", "STILL THERE?"]), 1.6);
                face(friend, bird);
                friend.do(look(friend, 1.8));
            }
        }
        yield* flit(() => [bird.x < width / 2 ? -40 * s : width + 40 * s, 40 * s], 2.5);
    }

    // Words for something that isn't an animal
    function* captionLife(caption) {
        const { owner, above } = caption;
        for (let t = 0; t < 1.6 && !owner.gone; t += caption.dt) {
            const s = options.scale;
            caption.x = clamp(owner.x, 23 * s, Math.max(23 * s, width - 23 * s));
            caption.y = Math.max(FEET * s, owner.y + above);
            yield;
        }
    }

    function shout(owner, say, above = 0) {
        if (options.speech) {
            new Prop("words", captionLife, { owner, above, pose: { say }, x: owner.x, y: owner.y });
        }
    }

    // Keep a canopy over whoever is hanging from it, from where its lines meet their harness
    function rig(flyer, canopy, heading, more) {
        const s = options.scale * flyer.size;
        // They turn about a point that's this far down their drawing
        const up = 26 - HARNESS[flyer.pose.way];
        const turn = flyer.turn * Math.PI / 180;
        canopy.x = flyer.x + Math.sin(turn) * up * s;
        canopy.y = flyer.y - (FEET - 26) * s - Math.cos(turn) * up * s;
        canopy.turn = flyer.turn;
        canopy.pose = { wing: canopy.wing, heading: Math.round(heading / 4) * 4, ...more };
        canopy.render();
    }

    // A wing, hinged where its lines meet
    function wingOf(kind, size) {
        const canopy = new Sprite("canopy");
        return Object.assign(canopy, { wing: kind, size, hinge: 43 });
    }

    const CHEERS = ["MEAN!", "GOOD ON YA!", "CHOICE!", "NOT EVEN SCARED", "YEAH, NAH"];

    function* skydiverLife(diver) {
        const s = options.scale;
        const canopy = wingOf("skydiver", 1.9);
        canopy.hidden = true;
        const open = Math.max(125 * s, height * 0.34);
        const swoop = Math.min(150 * s, width * 0.4);
        // It turns, but this is the way it ends up going
        const way = diver.dir;
        try {
            // From somewhere above the window, faster and faster, up to a point
            shout(diver, "SEND IT!", -8 * s);
            const top = diver.y;
            let [vx, vy] = [diver.dir * 80 * s, 0];
            for (let t = 0; diver.y < open; t += diver.dt) {
                vx *= Math.exp(-diver.dt * 1.1);
                vy += (85 * s - vy) * Math.min(1, diver.dt * 1.3);
                diver.x += vx * diver.dt;
                diver.y += vy * diver.dt;
                // One somersault on the way, and otherwise flat to the wind
                const flip = ease(((diver.y - top) / (open - top) - 0.3) / 0.4);
                diver.turn = diver.dir * flip * 360 + Math.sin(t * 7) * 5 * (flip % 1 ? 0 : 1) + 0.01;
                diver.pose = { way: "fall" };
                yield;
            }

            // The slider holds it to a narrow bundle, then comes down the lines as it fills, so that it slows them gently
            canopy.hidden = false;
            const level = height - 95 * s;
            const facing = diver.dir > 0 ? 36 : 144;
            const wayUp = (diver.turn % 360 + 540) % 360 - 180;
            for (let t = 0; t < 2.6; t += diver.dt) {
                const slide = ease((t - 0.7) / 1.5);
                const sink = Math.min(66 - 36 * slide, Math.max(8, (level - diver.y) / s * 2));
                vy += (sink * s - vy) * Math.min(1, diver.dt * 4);
                vx *= Math.exp(-diver.dt * 2);
                diver.x += vx * diver.dt;
                diver.y += vy * diver.dt;
                diver.turn = (wayUp - diver.dir * 70) * (1 - ease(t / 0.6)) + Math.sin(t * 9) * 5 * (1 - t / 2.6) + 0.01;
                diver.pose = { way: "hang" };
                // It flutters until it's down
                const flutter = slide < 0.1 ? Math.floor(t * 12) % 2 * 0.04 : 0;
                rig(diver, canopy, facing, { slide: Math.round((slide + flutter) * 25) / 25 });
                yield;
            }

            // A turn one way, then back the other, always towards you
            const seconds = Math.max(4, (level - diver.y) / (26 * s));
            const start = diver.y;
            const speed = Math.min(width * 0.3, 130 * s) * Math.PI * 2 / seconds;
            for (let t = 0; t < seconds; t += diver.dt) {
                const round = t / seconds * Math.PI * 2;
                const heading = 90 - way * 54 * Math.cos(round);
                const along = Math.cos(heading * Math.PI / 180);
                diver.x = clamp(diver.x + along * speed * diver.dt, 20 * s, Math.max(20 * s, width - 20 * s));
                diver.y = start + Math.max(0, level - start) * t / seconds;
                diver.dir = along < 0 ? -1 : 1;
                // Leaning into it, which shows most from the front
                diver.turn = -way * Math.sin(round) * 20 * (1 - Math.abs(along)) ** 0.5 + 0.01;
                diver.pose = { way: "hang", front: Math.abs(along) < 0.42 };
                rig(diver, canopy, heading, { brake: Math.abs(along) < 0.6 ? 0.25 : 0 });
                yield;
            }
            diver.dir = way;

            const [x, y] = [diver.x, diver.y];
            for (let t = 0; t < 1.9; t += diver.dt) {
                const u = t / 1.9;
                diver.x = x + diver.dir * swoop * (u * 1.5 - u ** 3 * 0.5);
                diver.y = y + (height - y) * Math.sin(Math.min(1, u * 1.35) * Math.PI / 2);
                // Diving, then level, then leaning back to stop, with the brakes on
                diver.turn = diver.dir * (Math.sin(Math.min(1, u * 1.4) * Math.PI) * 24 - ease((u - 0.6) / 0.4) * 12) + 0.01;
                diver.pose = { way: "hang" };
                buzz(diver, 26 * s);
                rig(diver, canopy, facing, { brake: Math.round(ease((u - 0.55) / 0.35) * 4) / 4 });
                yield;
            }
            shout(diver, "CHUR!", -8 * s);
            pets.filter(free).slice(0, 2).forEach((pet) => {
                face(pet, diver);
                pet.say(pick(CHEERS), 1.8);
                pet.do(look(pet, 2));
            });
            for (let t = 0; t < 1.5; t += diver.dt) {
                // Without wind in it, the canopy folds up and falls down behind
                const down = ease(t / 1.2);
                diver.y = height;
                diver.turn = 0;
                diver.pose = { way: "hang" };
                rig(diver, canopy, facing, { open: Math.round((1 - down * 0.6) * 12) / 12, brake: 1 });
                diver.pose = { way: "stand" };
                canopy.turn = -diver.dir * 92 * down;
                canopy.canvas.style.opacity = (1 - ease((t - 0.8) / 0.7)).toFixed(2);
                canopy.render();
                yield;
            }
        } finally {
            canopy.remove();
        }
        // Then they carry it home
        diver.turn = 0;
        while (diver.x > -SIZE * s && diver.x < width + SIZE * s) {
            diver.x += diver.dir * 32 * s * diver.dt;
            diver.y = height;
            diver.pose = { way: "walk", bundle: true, step: Math.floor(diver.x / (3.4 * s) * diver.dir + 6000) % 6 };
            yield;
        }
    }

    // Whoever is in the way gets down
    function buzz(flyer, near) {
        for (const pet of pets) {
            if (free(pet) && Math.abs(pet.x - flyer.x) < near && Math.abs(pet.y - flyer.y) < 60 * options.scale && !flyer.passed?.has(pet)) {
                flyer.passed = (flyer.passed || new Set()).add(pet);
                pet.say(pick(["TOO LOW!", "WATCH IT!", "MEAN!"]), 1.4);
                pet.do(wait(pet, 1.3, { squash: true, sit: 0.6, hy: 5, eye: "wide" }));
            }
        }
    }

    // A speed flyer skims the ground and rolls
    function* flyerLife(flyer) {
        const s = options.scale;
        const canopy = wingOf("speed", 1.9);
        const from = flyer.x;
        const to = width - from;
        const seconds = Math.max(4, Math.abs(to - from) / (125 * s));
        const top = Math.min(height * 0.5, 130 * s);
        const path = (u) => top + (height - 3 * s - top) * Math.sin(Math.min(1, u * 1.15) * Math.PI) ** 1.5;
        let cheered = false;
        try {
            for (let t = 0; t < seconds; t += flyer.dt) {
                const u = t / seconds;
                flyer.x = from + (to - from) * u;
                flyer.y = path(u);
                const slope = Math.atan2(path(u + 0.01) - path(u), Math.abs(to - from) * 0.01) * 180 / Math.PI;
                // A roll on the way back up
                const roll = -360 * ease((u - 0.66) / 0.2);
                flyer.turn = flyer.dir * (slope * 0.7 + roll) + Math.sin(t * 3) * 2 + 0.01;
                flyer.pose = { way: "sit", open: true };
                const heading = 38 + Math.sin(t * 0.8) * 8;
                rig(flyer, canopy, flyer.dir > 0 ? heading : 180 - heading);
                buzz(flyer, 24 * s);
                if (!cheered && u > 0.3) {
                    cheered = true;
                    shout(flyer, "YEEE-HA!", -14 * s);
                }
                yield;
            }
        } finally {
            canopy.remove();
        }
    }

    const EVENTS = {
        skydiver() {
            const dir = chance(0.5) ? 1 : -1;
            return !airborne()
                && Boolean(new Prop("skydiver", skydiverLife, { x: width * (dir > 0 ? 0.3 : 0.7), y: -10 * options.scale, dir, size: 1.1 }));
        },

        flyer() {
            const dir = chance(0.5) ? 1 : -1;
            const outside = SIZE * options.scale * 1.6;
            return !airborne()
                && Boolean(new Prop("skydiver", flyerLife, { x: dir > 0 ? -outside : width + outside, y: 0, dir, size: 1 }));
        },

        wire() {
            const pet = nearest({ x: width / 2 }, pets.filter((one) => free(one) && one.kind === "kea"))
                || pick(pets.filter((one) => free(one) && one.support.element));
            pet?.do(fix(pet));
            return Boolean(pet);
        },

        jandal() {
            const pairs = busy() ? [] : pets.filter((pet) => free(pet) && pets.some((other) => other !== pet && alongside(pet, other)));
            const thief = pairs.find(({ kind }) => kind === "kea") || pick(pairs);
            const owner = thief && neighbour(thief);
            return Boolean(owner && new Prop("jandal", jandalLife, { x: owner.x, y: owner.y, on: copy(owner.support), owner, thief }));
        },

        muster() {
            const count = 4;
            if (busy() || pets.length + count + 1 > MOST) {
                return false;
            }
            const dir = chance(0.5) ? 1 : -1;
            const outside = SIZE / 2 * options.scale;
            const mob = { dir, x: dir > 0 ? -outside : width + outside, sheep: [] };
            // They're only passing through, so nobody counts them as staying
            const join = (kind, place, life) => {
                const pet = new Pet(kind, slot(mob, place), height);
                Object.assign(pet, { dir, facing: dir, support: FLOOR, leaving: true, mob, place, mood: { ...pet.mood, pace: 1 } });
                pet.script = life(pet);
                pets.push(pet);
                return pet;
            };
            for (let i = 0; i < count; i++) {
                mob.sheep.push(join("sheep", i, mustered));
            }
            join("dog", count + 0.6, muster);
            return true;
        },

        cones() {
            const dir = chance(0.5) ? 1 : -1;
            return !busy() && Boolean(new Prop("cone", roadworksLife, { x: width * (dir > 0 ? 0.1 : 0.9), y: -10 * options.scale, dir }));
        },

        magpie() {
            return !props.some(({ kind }) => kind === "magpie") && pets.some(free)
                && Boolean(new Prop("magpie", magpieLife, { x: chance(0.5) ? -40 : width + 40, y: 60 * options.scale }));
        },

        vote() {
            const birds = !busy() && group(2, ({ species }) => !species.mammal)?.slice(0, 3);
            const place = birds && birds[0].support;
            return Boolean(birds && new Prop("box", boxLife, { x: within(place, middle(birds), 70), y: birds[0].y, on: copy(place), birds }));
        },

        fantail() {
            const friend = !props.some(({ kind }) => kind === "fantail") && pick(pets.filter(free));
            return Boolean(friend && new Prop("fantail", fantailLife, { x: chance(0.5) ? -40 : width + 40, y: 60 * options.scale, friend }));
        },

        butterfly() {
            return Boolean(new Prop("butterfly", butterflyLife, { x: chance(0.5) ? 0 : width, y: height / 2 }));
        },
    };

    // Which can happen by themselves, which an option of the same name changes
    const SURPRISES = {
        skydiver: false, flyer: false, muster: false, cones: false,
        wire: true, jandal: true, magpie: true, vote: true, fantail: true, butterfly: true,
    };

    // Try them in any order until one can happen
    function surprise() {
        const names = Object.keys(SURPRISES).filter((name) => options[name]);
        while (names.length && !EVENTS[names.splice(Math.floor(Math.random() * names.length), 1)[0]]()) {
            // That one needed somebody who isn't here
        }
    }

    // Speeds are in units a second. Each action has a weight: how likely it is
    const SPECIES = {
        sheep: {
            mammal: true,
            label: "sheep",
            names: ["Woolma", "Lambert", "Baabara", "Fleece", "Nugget"],
            size: [32, 26],
            half: 16,
            walk: 18,
            run: 60,
            call: "BAA!",
            climbs: true,
            eat: { hx: 2, hy: 11 },
            asleep: { hy: 3 },
            actions: [
                [10, walk], [2, run], [3, graze], [3, look], [2, sleep], [1.2, sneeze], [1.5, roll], [1.2, call],
                [1.5, greet], [2, tagalong], [2, butt], [1, yawn], [1, race], [1, scratch], [1.5, snuggle], [1, watch],
                [0.7, dance],
                [1, mimic],
                [2.5, chat], [1.5, nod], [1.5, offer],
            ],
        },
        kiwi: {
            label: "kiwi",
            names: ["Pip", "Manu", "Kiri", "Scruff", "Bean"],
            size: [32, 24],
            half: 16,
            walk: 16,
            run: 55,
            call: "KI-WI!",
            eat: { probe: true, hx: 3, hy: 11 },
            asleep: { tuck: true, hx: -3, hy: 3 },
            actions: [
                [9, walk], [3, run], [6, probe], [2, look], [2, sleep], [1.5, call], [0.6, lay], [0.6, soar],
                [1, greet], [1.5, sneak], [1.5, scratch], [1, shake], [1, dance], [1.5, race], [1, watch],
                [1.5, tug], [0.7, pinch],
                [2.5, chat], [1.5, nod], [1.5, offer],
            ],
        },
        kea: {
            label: "kea",
            names: ["Rascal", "Bandit", "Olive", "Nifty", "Trouble"],
            size: [28, 30],
            half: 14,
            walk: 14,
            run: 40,
            wings: true,
            flies: true,
            beats: 4,
            call: "KEE-AA!",
            eat: { hx: 5, hy: 15 },
            asleep: { back: true, hy: 3 },
            actions: [
                [5, walk], [4, hop], [6, perch], [3, peck], [2, preen], [2, look], [1.5, call], [1.2, sleep],
                [1.5, ride], [4, prank], [1, greet], [3, swoop], [2, dance], [2, sneak], [2, watch], [1, shake],
                [4, pry], [3, pinch], [2.5, tug], [2, shove], [2, mimic],
                [2.5, chat], [1.5, nod], [1.5, offer], [2.5, fix],
            ],
        },
        pukeko: {
            label: "p\u016bkeko",
            names: ["Puk", "Stilts", "Swampy", "Hemi", "Violet"],
            size: [30, 32],
            half: 15,
            walk: 20,
            run: 65,
            wings: true,
            call: "KWEE-OW!",
            sink: 260,
            beats: 7,
            eat: { hx: 1, hy: 19 },
            asleep: { back: true, hy: 5 },
            actions: [
                [9, walk], [4, run], [5, forage], [2, preen], [3, look], [2, call], [1.5, sleep], [1, perch],
                [1, greet], [1.5, dance], [1.5, race], [1, shake], [1, sneak], [1, watch],
                [2, pinch], [2, tug], [2, mimic],
                [2.5, chat], [1.5, nod], [1.5, offer],
            ],
        },
        cow: {
            mammal: true,
            label: "cow",
            names: ["Buttercup", "Daisy", "Clover", "Truffle", "Moana"],
            size: [38, 32],
            half: 20,
            walk: 13,
            run: 45,
            call: "MOO!",
            asleep: { hy: 5 },
            eat: { hx: 3, hy: 15 },
            actions: [
                [9, walk], [1, run], [5, graze], [5, chew], [4, stare], [2, look], [1.5, call], [2, sleep], [1, greet],
                [1, yawn], [0.7, dance], [1, scratch], [1, snuggle], [1, watch],
                [2.5, chat], [1.5, nod], [1.5, offer],
            ],
        },
        cat: {
            mammal: true,
            label: "cat",
            names: ["Whiskers", "Marmite", "Fig", "Duchess", "Socks"],
            size: [30, 28],
            half: 15,
            walk: 20,
            run: 75,
            nimble: true,
            call: "MEOW",
            asleep: { hy: 5 },
            eat: { hx: 1, hy: 12 },
            startle: snub,
            actions: [
                [7, walk], [1.5, zoom], [4, groom], [4, gaze], [4, pounce], [2, look], [1, call], [4, sleep],
                [1.5, greet], [3, stretch], [2.5, sneak], [1.5, yawn], [1.5, whirl], [2.5, watch], [2, snuggle],
                [1, scratch],
                [3, shove], [1.5, tug],
                [1, chat], [1.5, nod], [1.5, offer],
            ],
        },
        dog: {
            mammal: true,
            label: "dog",
            names: ["Tui", "Boss", "Biscuit", "Flash", "Mac"],
            size: [32, 30],
            half: 16,
            walk: 24,
            run: 80,
            call: "WOOF!",
            asleep: { hy: 5 },
            eat: { hx: 1, hy: 14 },
            actions: [
                [6, walk], [3, run], [4, herd], [2.5, chase], [4, heel], [3, pant], [1, zoom], [1.5, call],
                [1.5, sleep], [3, greet], [3, dig], [2, whirl], [1.5, stretch], [2, scratch], [1.5, shake], [2, race],
                [1.5, watch], [1, snuggle],
                [2, pinch], [1, tug],
                [2.5, chat], [1.5, nod], [1.5, offer],
            ],
        },
        kakapo: {
            label: "k\u0101k\u0101p\u014d",
            names: ["Fern", "Hugo", "Mossy", "Rimu", "Bumble"],
            size: [28, 32],
            half: 14,
            walk: 15,
            run: 42,
            wings: true,
            sink: 300,
            beats: 7,
            climbs: true,
            call: "SKRAARK!",
            asleep: { back: true, hy: 4 },
            eat: { hx: 5, hy: 14 },
            startle: freeze,
            actions: [
                [8, walk], [1.5, run], [4, boom], [3, freeze], [3, nibble], [2, preen], [2, look], [2, sleep],
                [3, greet], [2, dance], [1.5, scratch], [1.5, sneak], [1, yawn], [1.5, watch], [1, snuggle],
                [2, mimic], [1, tug],
                [2.5, chat], [1.5, nod], [1.5, offer],
            ],
        },
        penguin: {
            label: "penguin",
            names: ["Pebble", "Waddles", "Captain", "Sprat", "Tidey"],
            size: [22, 36],
            half: 12,
            walk: 13,
            run: 32,
            call: "HONK!",
            asleep: { hy: 2 },
            eat: { hx: 3, hy: 6 },
            startle: trumpet,
            actions: [
                [8, walk], [1.5, run], [4, slide], [4, tagalong], [2.5, trumpet], [2, look], [1.5, sleep], [2, greet],
                [3, dance], [2, race], [1.5, shake], [1.5, snuggle], [1.5, watch],
                [3, shove], [2, mimic],
                [2.5, chat], [1.5, nod], [1.5, offer],
            ],
        },
        takahe: {
            label: "takah\u0113",
            names: ["Bluff", "Beryl", "Mr Blue", "Te Anau", "Dot"],
            size: [32, 34],
            half: 16,
            walk: 15,
            run: 50,
            call: "KLOWP!",
            asleep: { back: true, hy: 5 },
            eat: { hx: 1, hy: 18 },
            actions: [
                [8, walk], [2, run], [6, forage], [4, bristle], [2, preen], [2, look], [1.5, call], [1.5, sleep],
                [1, greet], [1, dance], [1, shake], [1, race], [1, scratch], [1, watch],
                [2, shove], [1, tug],
                [2.5, chat], [1.5, nod], [1.5, offer],
            ],
        },
        moa: {
            label: "moa",
            names: ["Big Jean", "Stretch", "Doris", "Tiny", "Lofty"],
            size: [56, 62],
            half: 30,
            bigger: 1.5,
            walk: 22,
            run: 60,
            call: "WHOOO",
            asleep: { hy: 10 },
            eat: { hx: 4, hy: 32 },
            actions: [
                [9, walk], [2, run], [5, graze], [3, stomp], [3, look], [1.5, call], [1.5, sleep], [1.5, greet],
                [1, tagalong], [1, dance], [1, shake], [1, yawn], [1, race], [1, watch],
                [2, shove], [1, mimic],
                [2.5, chat], [1.5, nod], [1.5, offer],
            ],
        },
        eagle: {
            label: "Haast's eagle",
            names: ["Talon", "Empress", "Gust", "Shadow", "Kevin"],
            size: [38, 42],
            half: 20,
            bigger: 1.35,
            walk: 12,
            run: 40,
            wings: true,
            flies: true,
            beats: 2.2,
            call: "SKREEE!",
            asleep: { back: true, hy: 3 },
            eat: { hx: 5, hy: 16 },
            actions: [
                [2, walk], [6, perch], [4, hunt], [3, look], [3, preen], [1.5, call], [1.5, sleep], [0.5, greet],
                [3, swoop], [1, shake], [1, stretch], [2, watch],
                [1.5, tug], [1.5, pinch],
                [2.5, chat], [1.5, nod], [1.5, offer],
            ],
        },
        egg: { size: [14, 16], half: 8, life: hatch },
        chick: { size: [20, 14], half: 10, walk: 24, run: 45, call: "PIP!", life: wander },
    };

    // Each animal has a temperament, which makes some things more likely, and others less
    const MOODS = [
        { name: "cheeky", pace: 1.1, likes: [[pry, 3], [shove, 3], [tug, 3], [pinch, 3], [mimic, 3], [prank, 2], [sneak, 3], [sleep, 0.4]] },
        { name: "sleepy", pace: 0.8, likes: [[sleep, 4], [chew, 2], [look, 1.5], [run, 0.3], [zoom, 0.2], [yawn, 4], [snuggle, 3], [stretch, 2]] },
        { name: "lively", pace: 1.25, likes: [[run, 3], [zoom, 3], [slide, 2], [hop, 2], [pounce, 2], [sleep, 0.3], [race, 3], [dance, 2], [whirl, 2], [swoop, 2]] },
        { name: "friendly", pace: 1, likes: [[nod, 3], [chat, 2], [offer, 2], [greet, 5], [tagalong, 3], [heel, 2], [stare, 2], [bristle, 0.3], [chase, 0.4], [snuggle, 2], [dance, 2], [watch, 2], [butt, 0.2]] },
        { name: "chatty", pace: 1, likes: [[chat, 5], [nod, 2], [call, 5], [trumpet, 3], [boom, 2.5], [greet, 1.5]] },
        { name: "grumpy", pace: 0.9, likes: [[greet, 2], [bristle, 3], [chase, 2], [stare, 1.5], [tagalong, 0.3], [butt, 4], [dance, 0.2]] },
        { name: "hungry", pace: 1, likes: [[offer, 3], [graze, 4], [probe, 3], [forage, 3], [nibble, 3], [peck, 2], [hunt, 2]] },
    ].map((mood) => ({ ...mood, likes: new Map(mood.likes) }));

    // ----- Running it -----

    function measureWindow() {
        width = host.clientWidth;
        height = host.clientHeight;
    }

    function draw(time) {
        request = requestAnimationFrame(draw);
        // A slow drawing holds up others for a frame or two
        spent = Math.max(0, spent - MOST_SPENT);
        // After a pause, or in a slow frame, carry on from where they were
        const dt = Math.min((time - lastTime) / 1000, 0.05);
        lastTime = time;
        measureWindow();
        if (time - lastScan > 300) {
            lastScan = time;
            scan();
        }
        if (options.events && time > nextEvent) {
            nextEvent = time + random(40000, 90000);
            surprise();
        }
        if (options.most && time > nextVisit) {
            visit(time);
        }
        for (const sprite of [...pets, ...props]) {
            if (!sprite.gone) {
                sprite.tick(dt);
            }
        }
        // Each frame starts with a different one, so that they all get time to draw
        const sprites = [...pets, ...props];
        first = (first + 1) % (sprites.length || 1);
        for (const sprite of [...sprites.slice(first), ...sprites.slice(0, first)]) {
            sprite.render();
        }
    }

    // For someone who asks for less movement, they're asleep at the bottom of the window
    function rest() {
        measureWindow();
        props.forEach((prop) => prop.remove());
        pets.filter(({ mob }) => mob).forEach(dismiss);
        while (residents().length < room() && invite()) {
            // Nobody walks in, so they're here already
        }
        pets.forEach((pet, i) => {
            pet.do(live(pet));
            pet.x = width * (i + 1) / (pets.length + 1);
            pet.y = height;
            pet.angle = 0;
            pet.support = FLOOR;
            pet.words = null;
            pet.pose = { sit: true, eye: "shut", ...pet.species.asleep };
            pet.still();
            complete(() => pet.render());
        });
    }

    const dress = () => sheet.replaceSync(detailed() ? STYLE : STYLE + FLAT_STYLE);

    function refresh() {
        cancelAnimationFrame(request);
        if (!host) {
            return;
        }
        if (still.matches) {
            rest();
        } else if (paused) {
            complete(() => [...pets, ...props].forEach((sprite) => sprite.render()));
        } else {
            lastTime = performance.now();
            request = requestAnimationFrame(draw);
        }
    }

    still.addEventListener("change", refresh);
    window.addEventListener("resize", () => {
        if (host && still.matches) {
            rest();
        }
    });

    // What can appear, and how many of each at once, which an option of the same name changes
    const KINDS = {
        kiwi: 1, kea: 1, pukeko: 1, kakapo: 1, penguin: 1, takahe: 1,
        moa: 0, eagle: 0, sheep: 0, cow: 0, cat: 0, dog: 0,
    };

    const STYLES = ["flat", "detailed"];

    const api = {
        start(changes = {}) {
            api.stop();
            options = { ...options, ...changes };
            host = document.createElement("kiwi-js");
            host.setAttribute("aria-hidden", "true");
            root = host.attachShadow({ mode: "closed" });
            sheet = new CSSStyleSheet();
            dress();
            root.adoptedStyleSheets = [sheet];
            document.body.append(host);
            measureWindow();
            scan();
            queue = [];
            nextVisit = performance.now() + 700;
            nextEvent = performance.now() + random(25000, 45000);
            refresh();
        },

        stop() {
            cancelAnimationFrame(request);
            for (const pet of pets) {
                pet.script.return();
                pet.remove();
            }
            pets = [];
            props.forEach((prop) => prop.remove());
            host?.remove();
            host = null;
            paused = false;
        },

        // Drop one in from the top of the window
        add(kind) {
            if (!Object.hasOwn(KINDS, kind)) {
                throw new TypeError(`KiwiJS.add: kind must be one of ${Object.keys(KINDS).join(", ")}`);
            }
            if (!host || pets.length >= MOST) {
                return false;
            }
            const half = SPECIES[kind].half * options.scale;
            pets.push(new Pet(kind, random(half, Math.max(half, width - half)), -random(0, 200)));
            if (still.matches) {
                rest();
            }
            return true;
        },

        // Make something happen now, and say whether it could
        happen(event) {
            if (!Object.hasOwn(EVENTS, event)) {
                throw new TypeError(`KiwiJS.happen: event must be one of ${Object.keys(EVENTS).join(", ")}`);
            }
            return Boolean(host) && !paused && !still.matches && EVENTS[event]();
        },

        pause() {
            paused = true;
            refresh();
        },

        resume() {
            paused = false;
            refresh();
        },

        get paused() {
            return paused;
        },

        get style() {
            return detailed() ? "detailed" : "flat";
        },

        // Everyone stays where they are, and is drawn again
        set style(style) {
            if (!STYLES.includes(style)) {
                throw new TypeError(`KiwiJS.style: must be one of ${STYLES.join(", ")}`);
            }
            options.style = style;
            if (host) {
                dress();
                refresh();
            }
        },
    };

    window.KiwiJS = api;

    const data = document.currentScript?.dataset ?? {};
    const number = (value, fallback, low, high) => {
        const parsed = parseFloat(value);
        return Number.isFinite(parsed) ? clamp(parsed, low, high) : fallback;
    };
    for (const [kind, count] of Object.entries(KINDS)) {
        options[kind] = Math.floor(number(data[kind], count, 0, 10));
    }
    for (const [event, on] of Object.entries(SURPRISES)) {
        options[event] = on ? data[event] !== "off" : data[event] === "on";
    }
    options.most = Math.floor(number(data.most, 4, 0, 20));
    options.style = data.style === "detailed" ? "detailed" : "flat";
    options.scale = number(data.scale, 2, 1, 6);
    options.ledges = data.ledges || LEDGES;
    options.mischief = data.mischief !== "off";
    options.events = data.events !== "off";
    options.speech = data.speech === "on";

    if (data.autostart !== "off") {
        if (document.body) {
            api.start();
        } else {
            document.addEventListener("DOMContentLoaded", () => api.start());
        }
    }
})();
