// The Clockmaker's Study — a one-room escape game.
// Chain: count four things in plain sight → keypad drawer → brass key →
// padlocked cabinet → crank + riddle → door dials → wind the crank → dawn.
import { drawRoom, HOTSPOTS, W, H } from "./room-art.js";
import { buildKeypad, buildDials, DIAL_ANSWER } from "./locks.js";
import { Inventory, ITEMS } from "./inventory.js";
import { sfx, setMuted, isMuted } from "./audio.js";

const canvas = document.getElementById("room");
const ctx = canvas.getContext("2d");
const messageEl = document.getElementById("message");
const hoverLabel = document.getElementById("hoverLabel");
const toastEl = document.getElementById("toast");
const overlay = document.getElementById("overlay");
const modalBody = document.getElementById("modalBody");
const hintBtn = document.getElementById("hintBtn");

const freshState = () => ({
  drawerOpen: false, keyTaken: false,
  cabinetOpen: false, crankTaken: false, bookRead: false,
  dials: [2, 0, 3], dialsSolved: false, crankFitted: false, doorOpen: false,
  steps: 0, wrong: 0, startedAt: Date.now(), elapsedOffset: 0,
  lastProgress: Date.now(), finished: false,
});
let state = freshState();
let hoverId = null;
let modalKeyHandler = null;

const inventory = new Inventory(document.getElementById("inventory"), (id) => {
  say(`<b>${ITEMS[id].icon} ${ITEMS[id].name}</b> — ${ITEMS[id].blurb}`);
  sfx.click();
});

function say(html) { messageEl.innerHTML = html; }
function toast(text) {
  toastEl.textContent = text;
  toastEl.hidden = false;
  setTimeout(() => { toastEl.hidden = true; }, 2600);
}
function progress() { state.lastProgress = Date.now(); }
function locksOpened() {
  return (state.drawerOpen ? 1 : 0) + (state.cabinetOpen ? 1 : 0) + (state.doorOpen ? 1 : 0);
}
function elapsedSeconds() {
  return Math.floor((Date.now() - state.startedAt) / 1000) + state.elapsedOffset;
}
function fmtTime(s) {
  return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
}

function refreshHud() {
  document.getElementById("clockStat").textContent = "⏱ " + fmtTime(elapsedSeconds());
  document.getElementById("stepStat").textContent = `👣 ${state.steps} steps`;
  document.getElementById("lockStat").textContent =
    `${state.doorOpen ? "🔓" : "🔒"} ${locksOpened()} / 3 locks`;
  const stuckFor = (Date.now() - state.lastProgress) / 1000;
  const hintReady = stuckFor > 40 || state.wrong >= 2;
  hintBtn.textContent = hintReady ? "💡 Hint ready! (H)" : "💡 Hint (H)";
  hintBtn.style.opacity = hintReady ? "1" : "0.75";
}
setInterval(refreshHud, 500);

// ---------- modal plumbing ----------
function openModal(html) {
  modalBody.innerHTML = html;
  overlay.hidden = false;
  modalKeyHandler = null;
}
function closeModal() {
  overlay.hidden = true;
  modalKeyHandler = null;
}
document.getElementById("modalClose").addEventListener("click", () => { sfx.click(); closeModal(); });
overlay.addEventListener("click", (e) => { if (e.target === overlay) closeModal(); });

function inspect(icon, title, bodyHtml) {
  sfx.inspect();
  openModal(`<div class="big-icon">${icon}</div><h2>${title}</h2>${bodyHtml}
    <p><button type="button" onclick="document.getElementById('modalClose').click()">Keep looking</button></p>`);
}

// ---------- the clue chain ----------
const INSPECTS = {
  window: () => inspect("🪟", "The Window", `
    <p>Rain-washed rooftops, a sleeping street — and across the way,
    <b class="clue" style="display:block">exactly <b>2 panes</b> still glow warm amber.</b></p>
    <p>Someone else is awake tonight. The glass is cold; there is no latch on this side.</p>`),
  painting: () => inspect("🖼️", "“Three Moons over the Moor”", `
    <p>A moor, a cottage, one lit window — and a sky no astronomer would sign:
    <b class="clue" style="display:block"><b>3 crescent moons</b>, hanging in a row.</b></p>
    <p>The clockmaker painted it himself. He was not a man for accidents.</p>`),
  clock: () => inspect("🕖", "The Stopped Clock", `
    <p>The pendulum hangs mid-swing, frozen. Both hands agree on the moment it died:
    <b class="clue" style="display:block">seven o'clock sharp — the hour is <b>7</b>.</b></p>
    <p>Not a tick since. Even the cat refuses to look at it.</p>`),
  books: () => inspect("📚", "The Bookshelf", `
    <p>Treatises on escapements, gear ratios, lunar tables… Most spines are teal, blue or green,
    but the red ones carry a little gold star:
    <b class="clue" style="display:block">there are <b>5 red books</b> on the shelves.</b></p>`),
  note: () => inspect("📜", "The Pinned Note", `
    <p class="clue">🕖 clock &nbsp;→&nbsp; ☾ moons &nbsp;→&nbsp; 📕 red books &nbsp;→&nbsp; 🪟 lit panes</p>
    <p>Underneath, in a careful hand: <i>“Count what is in plain sight, in this order,
    and the drawer will remember you.”</i></p>`),
};

function openKeypad() {
  openModal("");
  modalKeyHandler = buildKeypad(modalBody, {
    onSolved() {
      state.drawerOpen = true;
      progress();
      sfx.unlock();
      closeModal();
      toast("🔓 Drawer unlocked!");
      say("The keypad chirps and the drawer slides open. Inside, on green felt, lies a <b>🗝️ brass key</b>. Click the drawer to take it.");
      refreshHud();
    },
    onWrong() {
      state.wrong++;
      say("❌ The keypad buzzes — wrong code. Recount: <b>clock hour, moons, red books, lit panes</b>. Each clue is one digit.");
    },
  });
}

function openDialDialog() {
  openModal("");
  modalKeyHandler = buildDials(modalBody, state.dials, {
    riddleKnown: state.bookRead,
    onTurn() { state.steps++; refreshHud(); },
    onSolved() {
      state.dialsSolved = true;
      progress();
      sfx.unlock();
      closeModal();
      toast("✅ Dials aligned — SUN · LEAF · MOON");
      say(inventory.has("crank")
        ? "The dials align with a deep <i>clunk</i>. Now fit the <b>⚙️ crank handle</b> into the socket — click the door."
        : "The dials align with a deep <i>clunk</i> — but the door still needs winding. The square socket below the dials wants a <b>crank handle</b>.");
      refreshHud();
    },
  });
}

function win() {
  state.doorOpen = true;
  state.finished = true;
  progress();
  sfx.crank();
  setTimeout(() => { sfx.creak(); sfx.win(); }, 900);
  refreshHud();
  const secs = elapsedSeconds();
  const stars = secs <= 240 && state.steps <= 40 ? "★★★" : secs <= 480 ? "★★☆" : "★☆☆";
  setTimeout(() => {
    openModal(`
      <div class="big-icon">🌅</div>
      <h2>You Escaped at Dawn!</h2>
      <div class="win-stars">${stars}</div>
      <p>The crank winds, gears sing, and the study door swings open on a wet, golden street.
      Behind you, the stopped clock gives one small, satisfied <i>tick</i>.</p>
      <p class="clue">⏱ Time <b>${fmtTime(secs)}</b> &nbsp;·&nbsp; 👣 <b>${state.steps} steps</b>
      &nbsp;·&nbsp; 🔓 <b>3 / 3 locks</b></p>
      <p><button type="button" id="againBtn" style="font-size:19px;padding:10px 22px">↺ Play again</button></p>`);
    document.getElementById("againBtn").addEventListener("click", restart);
  }, 1100);
}

function clickHotspot(id) {
  if (state.finished && id !== "door") return;
  state.steps++;
  refreshHud();
  if (INSPECTS[id]) { INSPECTS[id](); return; }
  if (id === "desk") {
    if (!state.drawerOpen) { sfx.click(); openKeypad(); return; }
    if (!state.keyTaken) {
      state.keyTaken = true;
      inventory.add("brassKey");
      progress();
      sfx.pickup();
      toast("🗝️ Brass Key taken");
      say("You pocket the <b>🗝️ Brass Key</b>. It is heavy, and the glass cabinet's padlock looks exactly its size.");
      return;
    }
    say("The drawer holds only green felt and the ghost of a key.");
    return;
  }
  if (id === "cabinet") {
    if (!state.cabinetOpen) {
      if (inventory.has("brassKey")) {
        state.cabinetOpen = true;
        progress();
        sfx.unlock();
        toast("🔓 Cabinet unlocked!");
        say("The brass key turns like it was oiled yesterday. Inside: a <b>⚙️ crank handle</b> and a slim book. Click the cabinet to take the crank.");
        refreshHud();
      } else {
        sfx.wrong();
        inspect("🔐", "The Glass Cabinet", `
          <p>Padlocked. Behind the glass: clock parts, a compass, a bell —
          and on the middle shelf, a <b>⚙️ crank handle</b> with a square socket.</p>
          <p>You need its key first. Something in this room must open…</p>`);
      }
      return;
    }
    if (!state.crankTaken) {
      state.crankTaken = true;
      state.bookRead = true;
      inventory.add("crank");
      progress();
      sfx.pickup();
      toast("⚙️ Crank Handle taken");
      inspect("📖", "The Slim Book", `
        <p>You take the <b>⚙️ crank handle</b>. Tucked under it, a book falls open at a marked page:</p>
        <p class="clue">“First the <b>☀ sun</b> that wakes the shop,<br>
        then the <b>❀ leaf</b> that falls at dusk,<br>
        last the <b>☾ moon</b> that locks the door.”</p>
        <p>Three dials. Three symbols. The door, surely.</p>`);
      return;
    }
    INSPECTS && inspect("📖", "The Slim Book", `
      <p class="clue">“First the <b>☀ sun</b> that wakes the shop, then the <b>❀ leaf</b>
      that falls at dusk, last the <b>☾ moon</b> that locks the door.”</p>`);
    return;
  }
  if (id === "door") {
    if (state.doorOpen) { say("Dawn, wet pavement, freedom. 🌅"); return; }
    if (!state.dialsSolved) { sfx.click(); openDialDialog(); return; }
    if (!inventory.has("crank")) {
      sfx.wrong();
      say("The dials are aligned, but the square socket is empty — this door is <b>wound</b> open, not pushed. Find the <b>⚙️ crank handle</b>.");
      return;
    }
    state.crankFitted = true;
    say("You fit the crank and wind…");
    win();
  }
}

// ---------- hints (only once you're actually stuck) ----------
function showHint() {
  const stuckFor = (Date.now() - state.lastProgress) / 1000;
  if (stuckFor <= 40 && state.wrong < 2 && !state.finished) {
    say("💡 The room rewards looking first. Click the <b>clock, painting, bookshelf, window</b> and the <b>pinned note</b> — a hint will ripen if you get stuck.");
    sfx.click();
    return;
  }
  let hint;
  if (!state.drawerOpen) hint = "Count in the note's order: the clock stopped at <b>7</b>, the painting has <b>3</b> moons, there are <b>5</b> red books, <b>2</b> panes glow. The drawer code is those four digits.";
  else if (!state.keyTaken) hint = "The drawer is open — click it again to take the <b>🗝️ brass key</b>.";
  else if (!state.cabinetOpen) hint = "The <b>🗝️ brass key</b> fits the glass cabinet's padlock. Click the cabinet.";
  else if (!state.crankTaken) hint = "Click the open cabinet to take the <b>⚙️ crank handle</b> — and read the slim book under it.";
  else if (!state.dialsSolved) hint = "The book's riddle, in order: <b>☀ SUN → ❀ LEAF → ☾ MOON</b>. Click the door and turn each dial.";
  else if (!state.doorOpen) hint = "Dials aligned. Click the door once more to fit the <b>⚙️ crank</b> and wind it open.";
  else hint = "You're out. The cat, presumably, is still asleep. 🐱";
  inspect("💡", "A Nudge", `<p>${hint}</p>`);
}
hintBtn.addEventListener("click", showHint);

document.getElementById("soundBtn").addEventListener("click", (e) => {
  setMuted(!isMuted());
  e.currentTarget.textContent = isMuted() ? "🔇 Muted" : "🔊 Sound";
  if (!isMuted()) sfx.click();
});

function restart() {
  state = freshState();
  inventory.held = [];
  inventory.selected = null;
  inventory.render();
  closeModal();
  say("You wake in the clockmaker's study. The door is locked — three locks, one quiet room. Click anything that catches your eye.");
  refreshHud();
}
document.getElementById("restartBtn").addEventListener("click", () => { sfx.click(); restart(); });

// ---------- pointer + keyboard ----------
function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
    px: event.clientX - rect.left,
    py: event.clientY - rect.top,
  };
}
function hotspotAt(x, y) {
  // smallest matching hotspot wins, so the note beats the desk behind it
  const hits = HOTSPOTS.filter((s) => x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h);
  hits.sort((a, b) => a.w * a.h - b.w * b.h);
  return hits[0] || null;
}
canvas.addEventListener("mousemove", (event) => {
  const p = canvasPoint(event);
  const spot = hotspotAt(p.x, p.y);
  hoverId = spot ? spot.id : null;
  if (spot) {
    hoverLabel.textContent = spot.label;
    hoverLabel.style.left = p.px + "px";
    hoverLabel.style.top = p.py + "px";
    hoverLabel.hidden = false;
  } else {
    hoverLabel.hidden = true;
  }
});
canvas.addEventListener("mouseleave", () => { hoverId = null; hoverLabel.hidden = true; });
canvas.addEventListener("click", (event) => {
  const p = canvasPoint(event);
  const spot = hotspotAt(p.x, p.y);
  if (spot) clickHotspot(spot.id);
  else { state.steps++; sfx.click(); say("Just lamplight and dust. The interesting things are the ones that look back at you — try the <b>note by the lamp</b>."); refreshHud(); }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") { closeModal(); return; }
  if (!overlay.hidden && modalKeyHandler && modalKeyHandler(event)) { event.preventDefault(); return; }
  if (event.key.toLowerCase() === "h") showHint();
});

// ---------- render loop ----------
function frame(t) {
  drawRoom(ctx, state, hoverId, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
refreshHud();

// ---------- screenshot presets (?shot=room|keypad|inventory|win) ----------
const shot = new URLSearchParams(location.search).get("shot");
if (shot === "room") {
  state.elapsedOffset = 134;
  state.steps = 6;
  hoverId = "desk";
  refreshHud();
} else if (shot === "keypad") {
  state.elapsedOffset = 187;
  state.steps = 9;
  openKeypad();
  for (const d of ["7", "3"]) {
    [...modalBody.querySelectorAll(".keypad-grid button")]
      .find((b) => b.textContent === d)?.click();
  }
  say("Four digits: <b>🕖 clock → ☾ moons → 📕 red books → 🪟 lit panes</b>. Counted them? Type the code.");
  refreshHud();
} else if (shot === "inventory") {
  Object.assign(state, {
    drawerOpen: true, keyTaken: true, cabinetOpen: true, crankTaken: true,
    bookRead: true, dials: [DIAL_ANSWER[0], DIAL_ANSWER[1], 2],
    elapsedOffset: 326, steps: 17,
  });
  inventory.add("brassKey");
  inventory.add("crank");
  hoverId = "door";
  say("Two locks down. The book said <b>☀ SUN → ❀ LEAF → ☾ MOON</b> — set the door dials, then wind the <b>⚙️ crank</b>.");
  refreshHud();
} else if (shot === "win") {
  Object.assign(state, {
    drawerOpen: true, keyTaken: true, cabinetOpen: true, crankTaken: true,
    bookRead: true, dials: [...DIAL_ANSWER], dialsSolved: true,
    crankFitted: true, doorOpen: true, finished: true,
    elapsedOffset: 402, steps: 23,
  });
  inventory.add("brassKey");
  inventory.add("crank");
  say("🌅 Dawn. You are out — and the cat never even woke up.");
  refreshHud();
  openModal(`
    <div class="big-icon">🌅</div>
    <h2>You Escaped at Dawn!</h2>
    <div class="win-stars">★★★</div>
    <p>The crank winds, gears sing, and the study door swings open on a wet, golden street.
    Behind you, the stopped clock gives one small, satisfied <i>tick</i>.</p>
    <p class="clue">⏱ Time <b>06:42</b> &nbsp;·&nbsp; 👣 <b>23 steps</b> &nbsp;·&nbsp; 🔓 <b>3 / 3 locks</b></p>
    <p><button type="button" style="font-size:19px;padding:10px 22px">↺ Play again</button></p>`);
}
