// The three locks: a 4-digit keypad on the desk drawer, a padlock on the
// cabinet (opened with the brass key), and the door's three symbol dials
// plus its crank socket. This module builds the keypad and dial dialogs.
import { sfx } from "./audio.js";

export const KEYPAD_CODE = "7352"; // clock hour · moons · red books · lit panes
export const DIAL_SYMBOLS = [
  { glyph: "☀", name: "SUN" },
  { glyph: "☾", name: "MOON" },
  { glyph: "★", name: "STAR" },
  { glyph: "❀", name: "LEAF" },
];
export const DIAL_ANSWER = [0, 3, 1]; // SUN → LEAF → MOON

/**
 * Fill `body` with a working keypad. Calls onSolved() once the right code
 * is entered; onWrong() after each failed 4-digit attempt.
 * Returns a key handler so the physical keyboard can drive it too.
 */
export function buildKeypad(body, { onSolved, onWrong }) {
  let entered = "";
  body.innerHTML = `
    <div class="big-icon">🗄️</div>
    <h2>Desk Drawer — Keypad Lock</h2>
    <p>Four digits. The pinned note said: <b>🕖 clock → ☾ moons → 📕 red books → 🪟 lit panes</b>.<br>
    Count each one in the room, in that order.</p>
    <div class="keypad-display" id="kpDisplay">····</div>
    <div class="keypad-grid" id="kpGrid"></div>
    <p style="font-size:15px;opacity:.8">Type on your keyboard too — Backspace erases, Esc closes.</p>`;
  const display = body.querySelector("#kpDisplay");
  const grid = body.querySelector("#kpGrid");

  function render() {
    display.textContent = (entered + "····").slice(0, 4);
  }
  function press(digit) {
    if (entered.length >= 4) return;
    entered += digit;
    sfx.key();
    render();
    if (entered.length === 4) {
      if (entered === KEYPAD_CODE) {
        display.textContent = entered;
        setTimeout(onSolved, 350);
      } else {
        sfx.wrong();
        display.classList.remove("shake");
        void display.offsetWidth; // restart the shake animation
        display.classList.add("shake");
        onWrong();
        entered = "";
        setTimeout(render, 450);
      }
    }
  }
  function erase() {
    entered = entered.slice(0, -1);
    sfx.click();
    render();
  }
  for (const label of ["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", "C"]) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = label;
    btn.addEventListener("click", () => {
      if (label === "⌫") erase();
      else if (label === "C") { entered = ""; sfx.click(); render(); }
      else press(label);
    });
    grid.appendChild(btn);
  }
  render();
  return (event) => {
    if (/^[0-9]$/.test(event.key)) { press(event.key); return true; }
    if (event.key === "Backspace") { erase(); return true; }
    return false;
  };
}

/**
 * Fill `body` with the door's three symbol dials. `dials` is the live
 * state array (mutated in place). onSolved fires when the combination
 * matches; the player still needs the crank afterwards.
 */
export function buildDials(body, dials, { onSolved, onTurn, riddleKnown }) {
  const riddle = riddleKnown
    ? `<p>Click a dial to turn it (or press 1 · 2 · 3). The cabinet book's riddle:<br>
    <span class="clue">“First the <b>☀ sun</b> that wakes the shop,<br>
    then the <b>❀ leaf</b> that falls at dusk,<br>
    last the <b>☾ moon</b> that locks the door.”</span></p>`
    : `<p>Click a dial to turn it (or press 1 · 2 · 3). Four symbols, three dials —
    guessing would take a while. Somewhere in this room, the order is written down…</p>`;
  body.innerHTML = `
    <div class="big-icon">🚪</div>
    <h2>The Door — Three Symbol Dials</h2>
    ${riddle}
    <div class="dial-row" id="dialRow"></div>
    <p id="dialStatus" style="font-size:17px"></p>`;
  const row = body.querySelector("#dialRow");
  const status = body.querySelector("#dialStatus");
  const faces = [];

  function render() {
    dials.forEach((d, i) => {
      faces[i].face.textContent = DIAL_SYMBOLS[d].glyph;
      faces[i].name.textContent = DIAL_SYMBOLS[d].name;
    });
    const solved = dials.every((d, i) => d === DIAL_ANSWER[i]);
    status.innerHTML = solved
      ? "✅ <b>The dials click into alignment!</b> Now the socket below wants its crank."
      : "The mechanism hums, waiting for the right order…";
    return solved;
  }

  dials.forEach((_, i) => {
    const wrap = document.createElement("div");
    wrap.className = "dial";
    const face = document.createElement("button");
    face.type = "button";
    face.className = "dial-face";
    face.setAttribute("aria-label", `Dial ${i + 1}, click to turn`);
    const name = document.createElement("div");
    name.className = "dial-name";
    face.addEventListener("click", () => {
      dials[i] = (dials[i] + 1) % DIAL_SYMBOLS.length;
      sfx.dial();
      onTurn();
      if (render()) setTimeout(onSolved, 600);
    });
    wrap.append(face, name);
    row.appendChild(wrap);
    faces.push({ face, name });
  });
  render();
  return (event) => {
    if (["1", "2", "3"].includes(event.key)) {
      faces[Number(event.key) - 1].face.click();
      return true;
    }
    return false;
  };
}
