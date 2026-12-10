// ---------- Built-in lineup ----------
// To add a permanent game, copy one of these lines. Logos are fetched automatically from the site.
const BUILT_IN = [
  { id: "krunker", title: "Krunker.io", url: "https://krunker.io/", emoji: "🔫", tagline: "Pixel bullets. Real feelings.", type: "game", sticker: "HOT" },
  { id: "agar", title: "Agar.io", url: "https://agar.io/", emoji: "🦠", tagline: "Eat dots. Become a large, angry dot.", type: "game" },
  { id: "slither", title: "Slither.io", url: "https://slither.io/", emoji: "🐍", tagline: "Be long. Never turn into anyone.", type: "game", sticker: "CLASSIC" },
  { id: "shellshock", title: "Shell Shockers", url: "https://shellshock.io/", emoji: "🥚", tagline: "Eggs with guns. Yolk's on you.", type: "game" },
  { id: "diep", title: "Diep.io", url: "https://diep.io/", emoji: "🛡️", tagline: "Shoot squares. Feel powerful.", type: "game" },
  { id: "2048", title: "2048", url: "https://play2048.co/", emoji: "🔢", tagline: "Math, but make it addictive.", type: "game" },
  { id: "littlealchemy", title: "Little Alchemy 2", url: "https://littlealchemy2.com/", emoji: "⚗️", tagline: "Combine water + fire. Profit?", type: "game" },
  { id: "paperio", title: "Paper.io 2", url: "https://paper-io.com/", emoji: "🟥", tagline: "Claim land. Trust no one.", type: "game", sticker: "NEW" },
  { id: "youtube", title: "YouTube", url: "https://www.youtube.com/", emoji: "📺", tagline: "Just one video. (Lies.)", type: "app" },
  { id: "discord", title: "Discord", url: "https://discord.com/app", emoji: "💬", tagline: "Tell the squad you're online.", type: "app" },
  { id: "chatgpt", title: "ChatGPT", url: "https://chatgpt.com/", emoji: "🤖", tagline: "Ask it how to beat level 3.", type: "app" },
  { id: "drive", title: "Google Drive", url: "https://drive.google.com/", emoji: "📁", tagline: "Where homework goes to hide.", type: "app" },
];

const ACCENTS = ["#ff3d7f", "#ffd23f", "#3df5b0", "#45c7ff", "#b98bff", "#ff8a3d"];
const EMOJIS = ["🎮", "👾", "🚀", "🧟", "🏎️", "⚽", "🐸", "🍕", "💥", "🧩", "🐉", "🏹"];
const KICKERS = [
  "Homework can wait. Probably.",
  "Certified boredom destroyer™",
  "Warning: may cause 'one more game' syndrome.",
  "Your teacher is not looking. Go.",
  "Scientifically proven to be more fun than a spreadsheet.",
  "Now with 0% educational content!",
];
const LOADING = ["Warming up the pixels…", "Inserting imaginary coin…", "Blowing on the cartridge…", "Feeding the hamsters…", "Loading fun.exe…"];

const $ = (s) => document.querySelector(s);
const grid = $("#grid");
const state = { added: [], filter: "all", q: "" };

const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { localStorage.setItem(k, JSON.stringify(v)); },
};
const myTokens = () => store.get("sn-tokens", {});
const localPlays = () => store.get("sn-plays", {});

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const hash = (s) => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);
const domainOf = (url) => { try { return new URL(url).hostname; } catch { return ""; } };
const logoFor = (url) => `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domainOf(url))}&sz=128`;

function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.remove("show"), 2600);
}

function allItems() {
  const lp = localPlays();
  const tokens = myTokens();
  const builtIns = BUILT_IN.map((g) => ({ ...g, key: g.id, plays: lp[g.id] || 0, builtIn: true }));
  const added = state.added.map((g) => ({
    ...g, key: `db-${g.id}`, type: "game", mine: Boolean(tokens[g.id]),
    sticker: Date.now() - new Date(g.createdAt).getTime() < 3 * 864e5 ? "FRESH" : undefined,
  }));
  return [...added, ...builtIns];
}

function visibleItems() {
  const q = state.q.toLowerCase();
  return allItems().filter((g) => {
    if (state.filter === "mine" && !g.mine) return false;
    if ((state.filter === "game" || state.filter === "app") && g.type !== state.filter) return false;
    return !q || `${g.title} ${g.tagline}`.toLowerCase().includes(q);
  });
}

function card(g, i) {
  const el = document.createElement("article");
  el.className = "card";
  el.tabIndex = 0;
  el.setAttribute("role", "button");
  el.setAttribute("aria-label", `Play ${g.title}`);
  const h = hash(g.key);
  el.style.setProperty("--tilt", `${(h % 5) - 2}deg`);
  el.style.setProperty("--accent", ACCENTS[Math.abs(h) % ACCENTS.length]);
  el.style.animationDelay = `${Math.min(i, 16) * 35}ms`;

  if (g.sticker) {
    const s = document.createElement("span");
    s.className = "sticker";
    s.textContent = g.sticker;
    el.append(s);
  }
  if (g.mine) {
    const r = document.createElement("button");
    r.className = "remove";
    r.type = "button";
    r.title = "Remove this game";
    r.setAttribute("aria-label", `Remove ${g.title}`);
    r.textContent = "🗑";
    r.addEventListener("click", (e) => { e.stopPropagation(); removeGame(g); });
    el.append(r);
  }

  const wrap = document.createElement("div");
  wrap.className = "logo-wrap";
  const img = document.createElement("img");
  img.className = "logo";
  img.alt = "";
  img.loading = "lazy";
  img.src = logoFor(g.url);
  const fallback = () => {
    const e = document.createElement("span");
    e.className = "logo-emoji logo";
    e.textContent = g.emoji || "🎮";
    img.replaceWith(e);
  };
  img.addEventListener("error", fallback);
  // Google returns a tiny default globe for unknown sites — treat that as "no logo".
  img.addEventListener("load", () => { if (img.naturalWidth && img.naturalWidth < 32) fallback(); });
  wrap.append(img);

  const title = document.createElement("h3");
  title.textContent = g.title;
  const tag = document.createElement("p");
  tag.textContent = g.tagline || "No description. Pure mystery. Click it.";

  const meta = document.createElement("div");
  meta.className = "meta";
  const kind = document.createElement("span");
  kind.className = "tag";
  kind.textContent = g.builtIn ? (g.type === "app" ? "📱 App" : "🕹️ Game") : g.mine ? "⭐ Yours" : "🧑‍🚀 Player pick";
  meta.append(kind);
  if (g.plays) {
    const p = document.createElement("span");
    p.className = "tag hot";
    p.textContent = `▶ ${g.plays.toLocaleString()} ${g.builtIn ? "by you" : "plays"}`;
    meta.append(p);
  }

  el.append(wrap, title, tag, meta);
  const go = () => play(g);
  el.addEventListener("click", go);
  el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
  return el;
}

function render() {
  const items = visibleItems();
  grid.replaceChildren(...items.map(card));
  if (state.filter !== "app" && !state.q) {
    const add = document.createElement("button");
    add.className = "card add-card";
    add.type = "button";
    add.innerHTML = `<div><div class="plus">＋</div><h3>Add a game</h3><p>Got a banger? Share it.</p></div>`;
    add.addEventListener("click", openAdd);
    grid.append(add);
  }
  $("#empty").hidden = items.length > 0;
}

// ---------- Player ----------
const player = $("#player");
const frame = $("#frame");
function play(g) {
  $("#playerName").textContent = g.title;
  $("#playerLogo").src = logoFor(g.url);
  $("#newTabBtn").href = g.url;
  $("#loadingText").textContent = pick(LOADING);
  $("#loading").hidden = false;
  frame.src = g.url;
  player.hidden = false;
  document.body.style.overflow = "hidden";
  history.replaceState(null, "", `#play=${encodeURIComponent(g.key)}`);

  if (g.builtIn) {
    const lp = localPlays();
    lp[g.id] = (lp[g.id] || 0) + 1;
    store.set("sn-plays", lp);
  } else {
    g.plays = (g.plays || 0) + 1;
    const src = state.added.find((x) => x.id === g.id);
    if (src) src.plays = g.plays;
    fetch(`/api/games/${g.id}/play`, { method: "POST" }).catch(() => {});
  }
}
frame.addEventListener("load", () => { if (frame.src) setTimeout(() => ($("#loading").hidden = true), 400); });
function closePlayer() {
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  player.hidden = true;
  frame.removeAttribute("src");
  document.body.style.overflow = "";
  history.replaceState(null, "", location.pathname + location.search);
  render();
}
$("#closeBtn").addEventListener("click", closePlayer);
$("#fsBtn").addEventListener("click", () => {
  (frame.requestFullscreen ? frame.requestFullscreen() : player.requestFullscreen()).catch(() => toast("Fullscreen got blocked 😤"));
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !player.hidden && !document.fullscreenElement) closePlayer(); });

// ---------- Add / remove ----------
const modal = $("#addModal");
const form = $("#addForm");
let chosenEmoji = EMOJIS[0];
function buildEmojiPicker() {
  const box = $("#emojiPick");
  box.replaceChildren(...EMOJIS.map((em) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = em;
    b.className = em === chosenEmoji ? "on" : "";
    b.addEventListener("click", () => { chosenEmoji = em; buildEmojiPicker(); });
    return b;
  }));
}
function openAdd() {
  form.reset();
  chosenEmoji = pick(EMOJIS);
  buildEmojiPicker();
  $("#formError").hidden = true;
  $("#addPreview").hidden = true;
  modal.showModal();
  form.title.focus();
}
form.url.addEventListener("input", () => {
  let v = form.url.value.trim();
  if (v && !/^https?:\/\//i.test(v)) v = "https://" + v;
  const d = domainOf(v);
  $("#addPreview").hidden = !d.includes(".");
  if (d.includes(".")) $("#previewLogo").src = logoFor(v);
});
$("#cancelAdd").addEventListener("click", () => modal.close());
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = $("#submitAdd");
  btn.disabled = true;
  btn.textContent = "Adding…";
  try {
    const res = await fetch("/api/games", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: form.title.value, url: form.url.value, tagline: form.tagline.value, emoji: chosenEmoji }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Something went sideways. Try again!");
    const { deleteToken, ...game } = data;
    const tokens = myTokens();
    tokens[game.id] = deleteToken;
    store.set("sn-tokens", tokens);
    state.added.unshift(game);
    modal.close();
    render();
    toast(`${game.title} is in the arcade! 🎉`);
  } catch (err) {
    const fe = $("#formError");
    fe.textContent = err.message;
    fe.hidden = false;
  } finally {
    btn.disabled = false;
    btn.textContent = "Add it! 🚀";
  }
});

async function removeGame(g) {
  if (!confirm(`Kick ${g.title} out of the arcade?`)) return;
  const tokens = myTokens();
  const res = await fetch(`/api/games/${g.id}`, { method: "DELETE", headers: { "x-delete-token": tokens[g.id] || "" } });
  if (res.ok || res.status === 404) {
    delete tokens[g.id];
    store.set("sn-tokens", tokens);
    state.added = state.added.filter((x) => x.id !== g.id);
    render();
    toast(`${g.title} has left the building 👋`);
  } else {
    const data = await res.json().catch(() => ({}));
    toast(data.error || "Couldn't remove that one.");
  }
}

// ---------- Toolbar ----------
$("#copyBtn").addEventListener("click", async () => {
  const link = location.origin + "/";
  try {
    await navigator.clipboard.writeText(link);
    toast(`Copied ${link} — paste it in the address bar or send it to friends 🔗`);
  } catch {
    prompt("Copy this link:", link);
  }
});
$("#addBtn").addEventListener("click", openAdd);
$("#emptyAdd").addEventListener("click", openAdd);
$("#search").addEventListener("input", (e) => { state.q = e.target.value.trim(); render(); });
document.querySelectorAll(".chip").forEach((c) =>
  c.addEventListener("click", () => {
    document.querySelectorAll(".chip").forEach((x) => x.classList.toggle("active", x === c));
    state.filter = c.dataset.filter;
    render();
  })
);
$("#randomBtn").addEventListener("click", () => {
  const games = allItems().filter((g) => g.type === "game");
  const g = pick(games);
  toast(`The dice have spoken: ${g.title} 🎲`);
  setTimeout(() => play(g), 500);
});

// ---------- Boot ----------
$("#year").textContent = new Date().getFullYear();
$("#kicker").textContent = pick(KICKERS);
const params = new URLSearchParams(location.search);
if (["game", "app", "mine"].includes(params.get("filter"))) {
  state.filter = params.get("filter");
  document.querySelectorAll(".chip").forEach((x) => x.classList.toggle("active", x.dataset.filter === state.filter));
}
render();

try {
  const res = await fetch("/api/games");
  if (res.ok) state.added = await res.json();
} catch {
  /* offline or API unavailable — built-ins still work */
}
render();

const deep = decodeURIComponent((location.hash.match(/^#play=(.+)$/) || [])[1] || "");
if (deep) {
  const g = allItems().find((x) => x.key === deep);
  if (g) play(g);
}
