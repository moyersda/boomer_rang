/* BOOMER-RANG: pixel art. Everything is drawn with rectangles, so there are no image files. */

const SKIN = [["#f6d3b3", "#d9a07c"], ["#eab98d", "#c48a5e"], ["#c98d5f", "#9c6540"], ["#8d5a3b", "#68402a"], ["#5f3b28", "#43281b"]];
const HAIR = ["#eceae4", "#cfcfd6", "#a7a7b3", "#c9b6e4", "#a9cbe8", "#8a7f78", "#e8d9b0"];
const SHIRT = ["#c93a28", "#17706b", "#e08a2e", "#6b4fa0", "#3f7fbf", "#c25b8c", "#5b8c3e", "#8c6239"];
const WALLPAPER = [["#d9a5a0", "#cf938e"], ["#a9bf8f", "#9ab07f"], ["#d8b465", "#cba552"], ["#9db4cf", "#8ea6c3"], ["#c3a6cf", "#b696c4"]];

const pick = a => a[Math.floor(Math.random() * a.length)];

function makeLook(female) {
  return {
    skin: pick(SKIN), hair: pick(HAIR), shirt: pick(SHIRT), shirt2: pick(SHIRT), wall: pick(WALLPAPER),
    style: female ? pick([0, 1, 2, 3]) : pick([4, 5, 6, 7]),
    glasses: Math.random() < .65 ? pick(["#2a1f3d", "#c93a28", "#8c6239", "#17706b"]) : null,
    beard: female ? 0 : pick([0, 0, 1, 2]), pearls: female && Math.random() < .5, collar: Math.random() < .5
  };
}
const CLERK = { skin: SKIN[1], hair: "#6b3a1e", shirt: "#c93a28", shirt2: "#f2b63c", style: 8, glasses: null, beard: 0, headset: true, collar: true, young: true };

/* A 16x16 portrait drawn at (X, Y), with each pixel s units wide. */
function drawAvatar(c, X, Y, s, a, talking, t) {
  const u = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(X + x * s, Y + y * s, w * s, h * s); };
  const [sk, sd] = a.skin, ink = "#2a1f3d", h = a.hair;
  if (a.style === 2) u(3, 5, 10, 6, h);
  u(3, 12, 10, 1, a.shirt); u(2, 13, 12, 3, a.shirt);
  u(6, 11, 4, 2, sd);
  if (a.collar) { u(5, 13, 2, 1, a.shirt2); u(9, 13, 2, 1, a.shirt2); u(7, 13, 2, 3, a.shirt2); }
  if (a.pearls) { u(5, 12, 1, 1, "#fff"); u(6, 13, 1, 1, "#fff"); u(7, 13, 1, 1, "#ddd"); u(8, 13, 1, 1, "#fff"); u(9, 13, 1, 1, "#ddd"); u(10, 12, 1, 1, "#fff"); }
  u(4, 4, 8, 7, sk); u(5, 3, 6, 9, sk); u(3, 7, 1, 2, sd); u(12, 7, 1, 2, sd);
  if (!a.young) { u(4, 10, 1, 1, sd); u(11, 10, 1, 1, sd); }
  const blink = (t + X * .37) % 3.4 < .14;
  if (a.glasses) { u(5, 6, 2, 1, a.glasses); u(9, 6, 2, 1, a.glasses); u(5, 9, 2, 1, a.glasses); u(9, 9, 2, 1, a.glasses); [4, 11].forEach(x => u(x, 7, 1, 2, a.glasses)); u(7, 7, 2, 1, a.glasses); u(5, 7, 2, 2, "#e4f6f5"); u(9, 7, 2, 2, "#e4f6f5"); }
  const ey = a.glasses ? 8 : 7; u(6, ey, 1, 1, blink ? sd : ink); u(9, ey, 1, 1, blink ? sd : ink);
  if (!a.glasses) { u(5, 5, 2, 1, a.young ? h : sd); u(9, 5, 2, 1, a.young ? h : sd); }
  u(7, 9, 2, 1, sd);
  if (a.beard === 2) { u(4, 9, 1, 2, h); u(11, 9, 1, 2, h); u(4, 10, 8, 2, h); u(5, 12, 6, 1, h); }
  const open = talking && Math.floor(t * 9) % 2;
  u(6, 10, 4, open ? 2 : 1, "#8a2f2a");
  if (a.beard === 1) u(5, 9, 6, 1, h), u(7, 9, 2, 1, h);
  switch (a.style) {
    case 0: u(4, 2, 8, 2, h); u(3, 3, 1, 5, h); u(12, 3, 1, 5, h); u(6, 0, 4, 2, h); u(7, 1, 2, 1, sd); break;
    case 1: u(3, 1, 10, 3, h); u(2, 2, 2, 7, h); u(12, 2, 2, 7, h); u(4, 2, 1, 1, "#0002"); u(7, 1, 1, 1, "#0002"); u(10, 2, 1, 1, "#0002"); u(2, 5, 1, 1, "#0002"); u(13, 6, 1, 1, "#0002"); break;
    case 2: u(4, 2, 8, 2, h); u(3, 3, 1, 8, h); u(12, 3, 1, 8, h); u(4, 4, 3, 1, h); break;
    case 3: u(5, -1, 6, 1, h); u(4, 0, 8, 4, h); u(3, 2, 1, 5, h); u(12, 2, 1, 5, h); u(4, 1, 8, 1, "#0002"); break;
    case 4: u(3, 5, 1, 3, h); u(12, 5, 1, 3, h); u(6, 3, 2, 1, "#fff5"); break;
    case 5: u(4, 3, 8, 1, h); u(5, 2, 5, 1, h); u(3, 4, 1, 4, h); u(12, 4, 1, 4, h); break;
    case 6: u(4, 2, 8, 2, a.shirt2); u(3, 4, 10, 1, "#2a1f3d"); u(7, 2, 2, 1, "#fff"); u(3, 5, 1, 3, h); u(12, 5, 1, 3, h); break;
    case 7: u(4, 1, 8, 3, h); u(3, 3, 1, 4, h); u(12, 3, 1, 4, h); break;
    case 8: u(4, 1, 8, 3, h); u(3, 2, 1, 4, h); u(12, 2, 1, 4, h); u(5, 0, 2, 1, h); u(9, 0, 2, 1, h); u(5, 4, 2, 1, h); break;
  }
  if (a.headset) { u(3, 1, 1, 2, ink); u(12, 1, 1, 2, ink); u(4, 0, 8, 1, ink); u(2, 6, 2, 4, ink); u(12, 6, 2, 4, ink); u(3, 10, 1, 1, ink); u(4, 11, 2, 1, ink); }
}

const cv = document.getElementById("scene"), g = cv.getContext("2d");
const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
function T(str, x, y, c, size = 8) { g.font = size + 'px "Press Start 2P", monospace'; g.textBaseline = "top"; g.fillStyle = c; g.fillText(str, Math.round(x), Math.round(y)); }

/* view: { mode, progress 0..1, night 0..1, unread, ringing, look, talking } */
function drawScene(v, t) {
  if (v.mode === "talk") return drawCall(v, t);
  drawShop(v, t);
  if (v.mode === "title") drawTitle(t);
}

function drawShop(v, t) {
  const night = Math.round(v.night * 5) / 5;
  R(0, 0, 320, 144, "#2f8079");
  for (let x = 0; x < 320; x += 16) R(x, 0, 8, 104, "#2a746e");
  R(0, 84, 320, 20, "#1f5a55"); R(0, 83, 320, 2, "#e8c98a");
  // shelves
  R(222, 0, 98, 84, "#5b3a29"); R(225, 0, 92, 82, "#3d2419");
  [27, 54, 81].forEach(y => R(222, y, 98, 3, "#8c5a3a"));
  gadgets();
  // clerk and counter
  if (night < .6) drawAvatar(g, 134, 54, 3, CLERK, v.mode === "dialing", t);
  R(0, 102, 320, 42, "#a8683a"); R(0, 102, 320, 4, "#d08f52"); R(0, 116, 320, 2, "#7d4926");
  for (let x = 10; x < 320; x += 52) { R(x, 122, 42, 18, "#965a30"); R(x, 122, 42, 1, "#c17e48"); }
  register();
  phone(v, t);
  if (night > 0) { g.globalAlpha = night * .8; R(0, 0, 320, 144, "#0b0820"); g.globalAlpha = 1; }
  windowView(v.progress, night);
  sign(v, night, t);
}

function gadgets() {
  // top shelf: TVs
  R(228, 8, 24, 19, "#8f8f9c"); R(230, 10, 15, 13, "#8fd6c8"); R(247, 11, 3, 3, "#2a1f3d"); R(247, 16, 3, 3, "#2a1f3d");
  R(257, 12, 26, 15, "#2a1f3d"); R(259, 14, 22, 10, "#4f86c6"); R(259, 20, 22, 4, "#5b8c3e");
  R(289, 6, 11, 21, "#d9c696"); R(291, 8, 7, 7, "#5a4a6b"); R(293, 18, 3, 3, "#c93a28"); R(304, 13, 9, 14, "#e08a2e"); R(306, 15, 5, 7, "#fffaf0");
  // middle: radio, boxes, laptop
  R(228, 40, 28, 14, "#c93a28"); R(231, 43, 7, 7, "#2a1f3d"); R(246, 43, 7, 7, "#2a1f3d"); R(240, 43, 4, 3, "#f2b63c"); R(232, 36, 20, 2, "#8f8f9c"); R(232, 36, 1, 4, "#8f8f9c"); R(251, 36, 1, 4, "#8f8f9c");
  R(262, 41, 20, 11, "#8f8f9c"); R(264, 43, 16, 8, "#f2b63c"); R(260, 52, 24, 2, "#cfcfd6");
  R(290, 34, 10, 20, "#6b4fa0"); R(292, 37, 6, 10, "#fffaf0"); R(301, 38, 10, 16, "#3f7fbf"); R(303, 41, 6, 8, "#fffaf0");
}

function register() {
  R(28, 84, 44, 22, "#6d6d7d"); R(28, 84, 44, 3, "#9a9aab"); R(34, 74, 26, 11, "#4c4c5a"); R(36, 76, 22, 6, "#16332b"); T("0", 49, 76, "#6fe0a0", 6);
  for (let i = 0; i < 8; i++) R(33 + (i % 4) * 7, 90 + (i >> 2) * 6, 5, 4, i === 7 ? "#c93a28" : "#e9e2cf");
  // coffee mug
  R(92, 95, 10, 11, "#fffaf0"); R(102, 97, 3, 6, "#fffaf0"); R(94, 98, 6, 4, "#c93a28");
}

function phone(v, t) {
  const hot = v.unread > 0, shake = v.ringing && Math.floor(t * 16) % 2 ? 1 : 0;
  // answering machine
  R(232, 93, 36, 18, "#e6dcc0"); R(232, 109, 36, 3, "#b5a67c"); R(235, 96, 14, 9, "#2a1f3d");
  T(String(v.unread), v.unread > 9 ? 234 : 238, 97, hot ? "#ff5a42" : "#5a4a6b");
  R(253, 96, 5, 5, hot && Math.floor(t * 3) % 2 ? "#ff3b22" : "#6d2118");
  for (let i = 0; i < 3; i++) R(253 + i * 5, 104, 3, 3, "#8c8063");
  // phone
  const px = 196 + shake;
  R(px + 2, 96, 28, 15, "#c93a28"); R(px, 104, 32, 8, "#a22a1a");
  R(px + 10, 98, 12, 10, "#f3e6c4"); for (let i = 0; i < 9; i++) R(px + 11 + (i % 3) * 4, 99 + Math.floor(i / 3) * 3, 2, 2, "#2a1f3d");
  const up = v.ringing ? shake * 2 : 0;
  R(px - 2, 90 - up, 36, 4, "#e2543f"); R(px - 3, 91 - up, 9, 6, "#c93a28"); R(px + 26, 91 - up, 9, 6, "#c93a28");
  if (v.ringing) { R(px - 8, 86, 3, 2, "#f2b63c"); R(px - 9, 92, 3, 2, "#f2b63c"); R(px + 38, 84, 3, 2, "#f2b63c"); }
  if (hot && v.mode === "idle") { // arrow
    const y = 66 + (Math.floor(t * 3) % 2) * 3;
    R(224, y, 8, 9, "#f2b63c"); R(220, y + 9, 16, 3, "#f2b63c"); R(223, y + 12, 10, 3, "#f2b63c"); R(226, y + 15, 4, 3, "#f2b63c");
  }
}

function lerpHex(a, b, k) {
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b);
  return "rgb(" + A.map((x, i) => Math.round(x + (B[i] - x) * k)).join() + ")";
}

/* The sky outside goes from morning to sunset as you clear the list. */
function windowView(p, night) {
  R(12, 14, 88, 62, "#e8c98a"); R(15, 17, 82, 56, "#7cc4e8");
  const stops = ["#f7c9a0", "#7cc4e8", "#7cc4e8", "#ef8354"], k = Math.min(2.999, Math.round(p * 8) / 8 * 3), i = Math.floor(k);
  g.fillStyle = night > .5 ? "#141033" : lerpHex(stops[i], stops[i + 1], k - i); g.fillRect(15, 17, 82, 56);
  const dark = night > .5;
  if (dark) { R(78, 23, 9, 9, "#f3e6c4"); R(75, 21, 8, 8, "#141033"); [[22, 24], [38, 20], [50, 30], [64, 22], [30, 34]].forEach(s => R(s[0], s[1], 1, 1, "#fff")); }
  else R(22 + p * 58, 22 + Math.pow(p * 2 - 1, 2) * 14, 9, 9, "#fff1b8");
  const b = dark ? ["#241d47", "#1c1639"] : ["#b9785a", "#8f5a50"];
  R(15, 46, 20, 27, b[0]); R(35, 38, 16, 35, b[1]); R(51, 50, 22, 23, b[0]); R(73, 42, 24, 31, b[1]);
  [[19, 50], [27, 50], [19, 58], [39, 43], [45, 43], [39, 51], [55, 55], [63, 55], [78, 47], [87, 47], [78, 55], [87, 55]].forEach((w, n) => R(w[0], w[1], 3, 4, dark && n % 3 ? "#0f0b26" : "#f2d98a"));
  R(15, 66, 82, 7, dark ? "#110d28" : "#6d6d7d");
  R(54, 17, 3, 56, "#e8c98a");
  const s = dark ? "CLOSED" : "OPEN", w = s.length * 8 + 6;
  R(55 - w / 2, 58, w, 12, "#2a1f3d"); T(s, 58 - w / 2, 60, dark ? "#ff7a5c" : "#8ff0b0");
}

function sign(v, night, t) {
  const flick = night > 0 && night < 1 && Math.floor(t * 14) % 3 === 0, on = night < .8 && !flick;
  R(112, 10, 98, 30, "#2a1f3d"); R(114, 12, 94, 26, on ? "#c93a28" : "#3b1520");
  T("TECH-ALERT", 121, 17, on ? "#fffaf0" : "#5e3440");
  R(121, 29, 80, 2, on ? "#f2b63c" : "#4d3036"); R(121, 33, 80, 1, on ? "#f2b63c" : "#4d3036");
}

const HANDSET = ["11110000011110", "11111000111111", "11111111111111", "01111111111110", "00011111111000"];
function drawTitle(t) {
  g.globalAlpha = .62; R(0, 0, 320, 144, "#1b1530"); g.globalAlpha = 1;
  // a phone handset flies like a boomerang
  const a = t * 1.5, cx = 160 + Math.cos(a) * 128, cy = 72 + Math.sin(a) * 50, r = Math.round(t * 14) * Math.PI / 6;
  const co = Math.cos(r), si = Math.sin(r);
  for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) {
    const sx = Math.round(x * co + y * si + 6.5), sy = Math.round(-x * si + y * co + 2);
    if (HANDSET[sy] && HANDSET[sy][sx] === "1") R(cx + x * 2, cy + y * 2, 2, 2, sy === 0 ? "#ff7a5c" : "#e2543f");
  }
  T("BOOMER", 88 + 3, 34 + 3, "#c93a28", 24); T("BOOMER", 88, 34, "#f2b63c", 24);
  T("-RANG", 100 + 3, 64 + 3, "#17706b", 24); T("-RANG", 100, 64, "#fffaf0", 24);
  T("NOW ON DUTY: YOU", 96, 124, "#f3e6c4");
}

/* Split screen: you on the left, the caller at home on the right. */
function drawCall(v, t) {
  const L = v.look;
  R(0, 0, 112, 144, "#2f8079"); for (let x = 0; x < 112; x += 16) R(x, 0, 8, 144, "#2a746e");
  R(10, 10, 86, 18, "#c93a28"); T("TECH-ALERT", 13, 15, "#fffaf0");
  drawAvatar(g, 18, 56, 5, CLERK, false, t); R(0, 134, 112, 10, "#a8683a"); R(0, 134, 112, 2, "#d08f52");
  R(112, 0, 208, 144, L.wall[0]);
  for (let y = 4; y < 144; y += 14) for (let x = 118 + (y / 14 % 2 | 0) * 8; x < 320; x += 16) { R(x, y, 4, 4, L.wall[1]); R(x + 1, y - 1, 2, 6, L.wall[1]); }
  // family photo, lamp, window-sill cat
  R(128, 18, 30, 24, "#8c5a3a"); R(131, 21, 24, 18, "#f3e6c4"); R(135, 27, 6, 6, "#c98d5f"); R(134, 33, 8, 6, "#3f7fbf"); R(145, 28, 5, 5, "#eab98d"); R(144, 33, 7, 6, "#c25b8c");
  R(287, 60, 22, 14, "#f2d98a"); R(284, 70, 28, 5, "#f2d98a"); R(296, 75, 4, 44, "#8c5a3a"); R(278, 116, 42, 28, "#7d4926"); R(278, 116, 42, 3, "#b97a48");
  const tail = Math.floor(t * 2) % 2;
  R(130, 110, 18, 16, "#4c4c5a"); R(132, 101, 13, 11, "#4c4c5a"); R(132, 98, 3, 4, "#4c4c5a"); R(142, 98, 3, 4, "#4c4c5a"); R(135, 105, 2, 2, "#f2b63c"); R(140, 105, 2, 2, "#f2b63c"); R(148, 104 + tail * 4, 3, 18 - tail * 4, "#4c4c5a");
  R(120, 126, 40, 18, "#7d4926"); R(120, 126, 40, 3, "#b97a48");
  // armchair and caller
  R(166, 52, 108, 92, "#6b3a4a"); R(172, 58, 96, 86, "#83495c"); R(158, 104, 20, 40, "#6b3a4a"); R(262, 104, 20, 40, "#6b3a4a");
  drawAvatar(g, 172, 48, 6, L, v.talking, t);
  // receiver held to the ear
  R(245, 84, 7, 32, "#e9e2cf"); R(241, 82, 9, 9, "#e9e2cf"); R(241, 109, 9, 9, "#e9e2cf"); R(247, 100, 14, 11, L.skin[0]); R(252, 111, 14, 33, L.shirt);
  for (let y = 0; y < 144; y += 12) { R(108, y, 4, 12, "#1b1530"); R(y / 12 % 2 ? 112 : 104, y, 4, 12, "#1b1530"); }
  if (v.talking) for (let i = 0; i < 3; i++) if (Math.floor(t * 6) % 3 >= i) R(118 + (2 - i) * 7, 68 - (2 - i) * 2, 3, 8 + (2 - i) * 4, "#fffaf0");
}
