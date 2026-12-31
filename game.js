/* BOOMER-RANG: game rules. Change the numbers in CONFIG to tune the difficulty. */

const CONFIG = {
  voicemailsMin: 5, voicemailsMax: 10,   // waiting each morning
  answerChance: 0.33,                    // they pick up when you call
  callbackChance: 0.5,                   // someone else rings during a conversation
  callbackWindow: 2,                     // ...but only with this many correct replies left, or fewer
  ringSeconds: 15,                       // how long an incoming call rings
  repliesMin: 2, repliesMax: 5,          // correct replies needed on a perfect call
  streakToEnd: 2,                        // correct replies in a row needed to finish
  redialWait: 4,                         // pause before redialing when only one person is left
  typeSpeed: 70                          // letters per second
};

const $ = id => document.getElementById(id);
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const fill = (s, c) => s.replace("{name}", c.name).replace("{first}", c.first);
const clock = s => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");

/* Hands out items in random order and only repeats once all have been used. */
function deck(items) {
  let pile = [];
  return () => {
    if (!pile.length) pile = items.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    return pile.pop();
  };
}
const nextProblem = deck(PROBLEMS), nextExtra = deck(EXTRAS), nextTangent = deck(TANGENTS), nextF = deck(FIRST_F), nextM = deck(FIRST_M), nextLast = deck(LAST);
const nextNoAnswer = deck(NO_ANSWER), nextBye = deck(BYE);

/* ---------- Saving (falls back to not saving if the browser blocks it) ---------- */
const store = {
  get() { try { return JSON.parse(localStorage.getItem("boomer-rang")) || {}; } catch { return {}; } },
  set(o) { try { localStorage.setItem("boomer-rang", JSON.stringify({ ...store.get(), ...o })); } catch { /* fine */ } }
};

/* ---------- Sound ---------- */
let audio = null, muted = !!store.get().muted;
function beep(freq, dur = .08, type = "square", vol = .05, delay = 0) {
  if (muted || !audio) return;
  const o = audio.createOscillator(), v = audio.createGain(), at = audio.currentTime + delay;
  o.type = type; o.frequency.value = freq; v.gain.setValueAtTime(vol, at); v.gain.exponentialRampToValueAtTime(.0001, at + dur);
  o.connect(v).connect(audio.destination); o.start(at); o.stop(at + dur);
}
const sfx = {
  dial() { for (let i = 0; i < 7; i++) beep(pick([697, 770, 852, 941]), .07, "square", .03, i * .09); },
  ring() { for (let i = 0; i < 10; i++) beep(i % 2 ? 960 : 760, .05, "square", .035, i * .05); },
  right() { beep(523, .08); beep(784, .14, "square", .05, .08); },
  wrong() { beep(220, .12, "sawtooth"); beep(155, .22, "sawtooth", .05, .1); },
  done() { [523, 659, 784, 1047].forEach((f, i) => beep(f, .12, "square", .05, i * .09)); },
  none() { beep(480, .25, "square", .03); beep(620, .25, "square", .03); },
  tape() { beep(1000, .3, "sine", .06); },
  night() { [392, 330, 262, 196].forEach((f, i) => beep(f, .3, "triangle", .09, i * .28)); },
  talk() { beep(rnd(150, 230), .03, "square", .018); }
};
document.addEventListener("pointerdown", wakeAudio); document.addEventListener("keydown", wakeAudio);
function wakeAudio() {
  try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === "suspended") audio.resume(); } catch { audio = null; }
}

/* ---------- State ---------- */
let S = { mode: "title", day: store.get().day || 1, helped: store.get().helped || 0, tickets: [], unheard: [], night: 0 };
let time = 0;

function newCaller() {
  const f = Math.random() < .5, first = f ? nextF() : nextM();
  return { first, name: first + " " + nextLast(), number: "555-01" + String(rnd(0, 99)).padStart(2, "0"), look: makeLook(f) };
}
function newTicket(caller) {
  const again = !!caller, c = caller || newCaller(), problem = nextProblem();
  return { caller: c, problem, done: false, tried: false, message: fill(pick(again ? VM_AGAIN : VM_OPEN), c) + " " + problem[0] + " " + fill(pick(VM_CLOSE), c) };
}

function startDay() {
  Object.assign(S, {
    mode: "idle", tickets: [], unheard: [], night: 0, note: null, talk: null, dial: null, heard: null,
    incoming: null, blocked: null, cooldown: 0, endWait: 0,
    stats: { calls: 0, noAnswer: 0, missed: 0, fastest: null, wrong: 0, talkTime: 0 }
  });
  for (let i = rnd(CONFIG.voicemailsMin, CONFIG.voicemailsMax); i > 0; i--) S.unheard.push(newTicket());
  store.set({ day: S.day, helped: S.helped });
  render();
}

const openTickets = () => S.tickets.filter(t => !t.done);

/* ---------- Answering machine ---------- */
function openMachine() {
  if (S.mode !== "idle" && S.mode !== "machine") return;
  if (!S.unheard.length) { S.mode = "idle"; S.heard = null; S.note = null; return render(); }
  const t = S.unheard.shift();
  S.tickets.push(t); S.heard = t; S.typed = 0; S.mode = "machine"; S.note = null;
  sfx.tape(); render();
}
function skipMachine() {
  S.tickets.push(...S.unheard); S.unheard = []; S.heard = null; S.mode = "idle"; render();
}

/* ---------- Dialing ---------- */
function canDial(t) {
  if (t.done || (S.mode !== "idle" && S.mode !== "machine")) return false;
  if (S.incoming && S.incoming.ticket.caller === t.caller) return false;
  if (S.blocked !== t.caller) return true;
  // You must try someone else first, unless there is nobody else to try.
  return S.cooldown <= 0 && !openTickets().some(o => o.caller !== t.caller);
}
function dial(t) {
  if (!canDial(t)) return;
  S.mode = "dialing"; S.dial = { ticket: t, left: 1.8 }; S.blocked = null; S.note = null; S.heard = null; S.stats.calls++;
  sfx.dial(); render();
}
function finishDial() {
  const t = S.dial.ticket; S.dial = null;
  if (Math.random() < CONFIG.answerChance) return startTalk(t, false);
  t.tried = true; S.stats.noAnswer++; S.blocked = t.caller; S.cooldown = CONFIG.redialWait;
  S.mode = "idle"; S.note = { kind: "none", who: t.caller, text: nextNoAnswer() };
  sfx.none(); render();
}

/* ---------- Incoming calls ---------- */
function startRing() {
  // Prefer people you already tried: that's the boomerang.
  const pool = openTickets().filter(t => !(S.talk && S.talk.ticket.caller === t.caller) && !(S.dial && S.dial.ticket.caller === t.caller));
  const tried = pool.filter(t => t.tried);
  const ticket = tried.length ? pick(tried) : pool.length ? pick(pool) : newTicket();
  S.incoming = { ticket, left: CONFIG.ringSeconds, fresh: !S.tickets.includes(ticket), beat: 0 };
  render();
}
function pickUp() {
  if (!S.incoming || S.mode === "talk") return;
  const { ticket, fresh } = S.incoming; S.incoming = null; S.dial = null; S.heard = null;
  if (fresh) S.tickets.push(ticket);
  S.blocked = null;
  startTalk(ticket, true);
}
function missRing() {
  const { ticket, fresh } = S.incoming; S.incoming = null; S.stats.missed++;
  S.unheard.push(fresh ? ticket : newTicket(ticket.caller));
  sfx.tape(); render();
}

/* ---------- Conversation ---------- */
function startTalk(ticket, theyCalled) {
  S.mode = "talk"; S.note = null;
  S.talk = { ticket, target: rnd(CONFIG.repliesMin, CONFIG.repliesMax), right: 0, streak: 0, time: 0, you: "", last: null };
  // Decide now whether someone will call back, and whether it is on the next-to-last question or the last one.
  S.talk.ringAt = Math.random() < CONFIG.callbackChance ? rnd(1, CONFIG.callbackWindow) : 0;
  nextLine(pick(theyCalled ? HELLO_BACK : HELLO), true);
}
const repliesLeft = k => Math.max(k.target - k.right, CONFIG.streakToEnd - k.streak);

function nextLine(prefix, newQuestion) {
  const k = S.talk, p = k.ticket.problem;
  if (newQuestion) k.qa = k.right === 0 ? p.slice(1, 4) : k.right === 1 ? p.slice(4, 7) : nextExtra();
  const [ask, good, bad] = k.qa, [story, close, bait] = nextTangent();
  k.line = prefix + " " + story + " " + (newQuestion ? "" : "Now, ") + (newQuestion ? ask : /^(I |I'|Facebook|Wi-Fi)/.test(ask) ? ask : ask[0].toLowerCase() + ask.slice(1));
  // Only one reply both answers the question AND closes the topic.
  const fixFirst = Math.random() < .5, say = (a, b) => fixFirst ? b + " " + a : a + " " + b;
  const wrong = [
    { text: say(bait, good), why: "bait" },
    { text: say(close, bad), why: "bad" },
    { text: say(bait, bad), why: "bait" }
  ];
  wrong.splice(Math.random() < .6 ? 2 : rnd(0, 1), 1);
  k.options = [{ text: say(close, good), why: "right" }, ...wrong].map(o => [Math.random(), o]).sort((a, b) => a[0] - b[0]).map(o => o[1]);
  S.typed = 0; k.ready = false;
  render();
}
function choose(i) {
  const k = S.talk; if (!k || !k.ready || !k.options[i]) return;
  const o = k.options[i]; k.you = o.text; k.last = o.why;
  if (o.why === "right") {
    k.right++; k.streak++;
    if (repliesLeft(k) <= 0) return endTalk();
    sfx.right(); nextLine(pick(PRE_RIGHT), true);
  } else {
    k.streak = 0; S.stats.wrong++; sfx.wrong();
    nextLine(pick(o.why === "bait" ? PRE_BAIT : PRE_BAD), false);
  }
}
function endTalk() {
  const k = S.talk, st = S.stats;
  k.ticket.done = true; S.helped++; st.talkTime += k.time;
  if (st.fastest === null || k.time < st.fastest.time) st.fastest = { time: k.time, who: k.ticket.caller.name };
  S.note = { kind: "bye", who: k.ticket.caller, text: nextBye(), time: k.time };
  S.talk = null; S.mode = "idle"; S.endWait = 3.5;
  sfx.done(); render();
}

/* ---------- End of the day ---------- */
function endDay() {
  S.mode = "night"; S.night = 0; S.note = null; sfx.night();
  store.set({ day: S.day + 1, helped: S.helped }); render();
}

/* ---------- Drawing the panels ---------- */
function render() {
  const live = !["title", "night"].includes(S.mode);
  $("hudDay").textContent = S.day;
  $("hudLeft").textContent = live ? openTickets().length + S.unheard.length : 0;
  $("hudDone").textContent = S.helped;
  $("mute").textContent = muted ? "SOUND OFF" : "SOUND ON"; $("mute").setAttribute("aria-pressed", muted);
  $("phoneBtn").disabled = !(S.mode === "idle" && S.unheard.length);
  renderConsole(); renderList(); renderLine2();
}

function sayBox(text) { return `<div class="say" id="say"><span id="ty"></span><span class="un" id="un">${text}</span></div>`; }

let drawnLine = null;
function renderConsole() {
  const el = $("console");
  // Leave an ongoing conversation alone when something else changes (a call on line 2, the sound button).
  if (S.mode === "talk" && drawnLine === S.talk.options) return;
  drawnLine = S.mode === "talk" ? S.talk.options : null;
  if (S.mode === "title") {
    const cont = S.day > 1;
    el.innerHTML = `<h2>"Help! I've clicked and I can't go back!"</h2>
      <p>You work the phones at Tech-Alert. Check the machine each morning and call everyone back. When they pick up, choose the reply that <b class="good">fixes the problem</b> and <b class="good">closes the small talk</b>. Ask about the deck and you'll be there all day.</p>
      <button class="big" data-do="start">${cont ? "CONTINUE: DAY " + S.day : "START DAY 1"}</button>${cont ? '<button class="big alt" data-do="reset">NEW GAME</button>' : ""}`;
  } else if (S.mode === "machine") {
    const n = S.unheard.length;
    el.innerHTML = `<div class="label"><span>&#9654; ${S.heard.caller.name} &middot; ${S.heard.caller.number}</span><span>${n} MORE</span></div>${sayBox(S.heard.message)}
      <button class="big" data-do="machine">${n ? "NEXT MESSAGE" : "DONE"}</button>${n ? '<button class="big alt" data-do="skip">SKIP TO THE LIST</button>' : ""}`;
    showTyped(S.heard.message);
  } else if (S.mode === "dialing") {
    el.innerHTML = `<div class="label"><span>DIALING ${S.dial.ticket.caller.number}</span></div><p>Calling ${S.dial.ticket.caller.name}...</p><p>Ring... ring...</p>`;
  } else if (S.mode === "talk") {
    const k = S.talk, left = repliesLeft(k);
    const pips = '<i class="pip on"></i>'.repeat(k.right) + '<i class="pip"></i>'.repeat(left);
    const verdict = !k.last ? "" : k.last === "right" ? '<b class="good">Nice.</b> ' : k.last === "bait" ? '<b class="bad">You got them talking.</b> ' : '<b class="bad">That was no help.</b> ';
    el.innerHTML = `<div class="label"><span>${k.ticket.caller.name} <span id="timer">0:00</span></span><span class="pips" title="Correct replies needed to end the call">${left} TO GO ${pips}</span></div>
      ${k.you ? `<p class="you">${verdict}You: ${k.you}</p>` : ""}${sayBox(k.line)}<div class="opts" id="opts"></div>`;
  } else if (S.mode === "night") {
    if (S.night < 1) { el.innerHTML = `<h2>LIGHTS OUT</h2><p>The last receiver goes down. You flip the sign.</p>`; return; }
    const s = S.stats, n = S.tickets.length;
    el.innerHTML = `<h2>DAY ${S.day} IS DONE</h2><dl>
      <dt>Problems solved</dt><dd>${n}</dd><dt>Calls placed</dt><dd>${s.calls} (${s.noAnswer} unanswered)</dd>
      <dt>Call-backs missed</dt><dd>${s.missed}</dd><dt>Fastest call</dt><dd>${clock(s.fastest.time)}, ${s.fastest.who}</dd>
      <dt>Time on the phone</dt><dd>${clock(s.talkTime)}</dd></dl>
      <button class="big" data-do="next">OPEN UP: DAY ${S.day + 1}</button>`;
  } else {
    const n = S.note, unread = S.unheard.length;
    let h = "";
    if (n) h += `<div class="label"><span class="${n.kind === "bye" ? "good" : "bad"}">${n.kind === "bye" ? "CALL CLOSED IN " + clock(n.time) : "NO ANSWER"} &middot; ${n.who.name}</span></div><div class="say" style="cursor:default">${n.text}</div>`;
    if (unread) h += `<p>The machine is blinking: <b>${unread} new message${unread > 1 ? "s" : ""}</b>. Click the phone on the counter.</p><button class="big" data-do="machine">PLAY MESSAGES</button>`;
    else if (openTickets().length) h += `<p>${n && n.kind === "none" ? (openTickets().some(t => t.caller !== n.who) ? "Move on to the next number. You can try them again after that." : "They're the last one. Give it a few seconds and redial.") : "Pick someone from the call-back list to dial."}</p>`;
    else h += `<p>That's everyone. Quick, before it rings again...</p>`;
    el.innerHTML = h;
  }
}

function renderList() {
  const el = $("list");
  if (S.mode === "title") {
    el.innerHTML = `<p>1. Click the phone to hear your messages.</p><p>2. Click a name to call back. They only pick up about a third of the time.</p><p>3. No answer? Try someone else first.</p><p>4. Near the end of a call, someone else may ring for ${CONFIG.ringSeconds} seconds. Wrap up in time to grab it, or it becomes another voicemail.</p><p>Keys 1, 2 and 3 pick replies.</p>`;
    return;
  }
  const top = el.scrollTop, rows = [...openTickets(), ...S.tickets.filter(t => t.done)];
  el.innerHTML = rows.length ? "" : "<p>Nobody yet. Check the machine first.</p>";
  for (const t of rows) {
    const b = document.createElement("button"), on = canDial(t);
    let st = on ? "CALL" : "WAITING", cls = "";
    if (t.done) { st = "FIXED"; cls = "done"; }
    else if ((S.talk && S.talk.ticket === t) || (S.dial && S.dial.ticket === t)) { st = "ON LINE"; cls = "live"; }
    else if (S.incoming && S.incoming.ticket.caller === t.caller) { st = "CALLING YOU"; cls = "live"; }
    else if (S.blocked === t.caller && !on) { st = "NO ANSWER"; cls = "no"; }
    else if (t.tried && on) st = "TRY AGAIN";
    b.type = "button"; b.className = "row " + cls; b.disabled = !on;
    b.innerHTML = `<canvas width="16" height="16"></canvas><span><span class="nm">${t.caller.name}</span><br><span class="pb">${t.problem[1]}</span></span><span class="st">${st}</span>`;
    b.onclick = () => dial(t);
    drawAvatar(b.firstChild.getContext("2d"), 0, 0, 1, t.caller.look, false, 1);
    el.append(b);
  }
  el.scrollTop = top;
}

function renderLine2() {
  const el = $("line2"), inc = S.incoming;
  el.className = inc ? "" : "quiet";
  if (!inc) { // same size as a ringing line, so nothing jumps while you are choosing a reply
    el.innerHTML = `<div class="top"><span>LINE 2</span></div><div>All quiet. For now.</div><div class="bar"></div><button type="button" disabled>NOBODY CALLING</button>`;
    return;
  }
  const busy = S.mode === "talk";
  el.innerHTML = `<div class="top"><span>LINE 2: ${inc.fresh ? "NEW CALL" : "CALL-BACK"}</span><span id="ringS"></span></div><div>${inc.ticket.caller.name}</div><div class="bar"><i id="ringBar"></i></div>
    <button type="button" data-do="pickup" ${busy ? "disabled" : ""}>${busy ? "FINISH THIS CALL" : "PICK UP"}</button>`;
  updateRing();
}
function updateRing() {
  $("ringS").textContent = Math.ceil(S.incoming.left) + "s"; $("ringBar").style.width = S.incoming.left / CONFIG.ringSeconds * 100 + "%";
}

/* ---------- Main loop. It pauses by itself when the tab is hidden. ---------- */
function showTyped(text) {
  const n = Math.floor(S.typed); $("ty").textContent = text.slice(0, n); $("un").textContent = text.slice(n);
  return n;
}
function type(text, dt, voice) {
  if (S.typed >= text.length) return true;
  const before = Math.floor(S.typed); S.typed = Math.min(text.length, S.typed + dt * CONFIG.typeSpeed);
  const n = showTyped(text);
  if (voice && Math.floor(before / 5) !== Math.floor(n / 5)) sfx.talk();
  return S.typed >= text.length;
}
function showOptions() {
  const k = S.talk; k.ready = true;
  $("opts").innerHTML = k.options.map((o, i) => `<button type="button" class="opt" data-pick="${i}"><b>${i + 1}</b><span>${o.text}</span></button>`).join("");
}
function update(dt) {
  time += dt;
  if (S.incoming) {
    S.incoming.left -= dt; S.incoming.beat -= dt;
    if (S.incoming.beat <= 0) { sfx.ring(); S.incoming.beat = 2; }
    if (S.incoming.left <= 0) missRing(); else updateRing();
  } else if (S.talk && repliesLeft(S.talk) <= S.talk.ringAt) { S.talk.ringAt = 0; startRing(); }
  if (S.cooldown > 0) { S.cooldown -= dt; if (S.cooldown <= 0) renderList(); }

  if (S.mode === "dialing") { S.dial.left -= dt; if (S.dial.left <= 0) finishDial(); }
  else if (S.mode === "machine") type(S.heard.message, dt, true);
  else if (S.mode === "talk") {
    S.talk.time += dt; $("timer").textContent = clock(S.talk.time);
    if (!S.talk.ready && type(S.talk.line, dt, true)) showOptions();
  } else if (S.mode === "idle") {
    if (S.tickets.length && !openTickets().length && !S.unheard.length && !S.incoming) { S.endWait -= dt; if (S.endWait <= 0) endDay(); }
  } else if (S.mode === "night" && S.night < 1) { S.night = Math.min(1, S.night + dt / 2.5); if (S.night === 1) renderConsole(); }

  const total = S.tickets.length + S.unheard.length;
  drawScene({
    mode: S.mode, night: S.night, unread: S.unheard.length, ringing: !!S.incoming,
    progress: total ? S.tickets.filter(t => t.done).length / total : 0,
    look: S.talk && S.talk.ticket.caller.look, talking: S.talk && !S.talk.ready
  }, time);
}
let last = 0;
function frame(now) { update(Math.min(.1, (now - last) / 1000)); last = now; requestAnimationFrame(frame); }

/* ---------- Input ---------- */
const actions = {
  start: startDay, machine: openMachine, skip: skipMachine, pickup: pickUp,
  next() { S.day++; startDay(); },
  reset() { S.day = 1; S.helped = 0; startDay(); }
};
document.addEventListener("click", e => {
  const b = e.target.closest("[data-do],[data-pick],#say"); if (!b) return;
  if (b.id === "say") hurry(); else if (b.dataset.pick) choose(+b.dataset.pick); else actions[b.dataset.do]();
});
function hurry() { if (S.mode === "talk" || S.mode === "machine") S.typed = Math.max(S.typed, (S.talk ? S.talk.line : S.heard.message).length - 1); }
document.addEventListener("keydown", e => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if ("123".includes(e.key)) choose(e.key - 1);
  else if (e.key === " " && e.target === document.body && (S.mode === "talk" || S.mode === "machine")) { e.preventDefault(); hurry(); }
});
$("phoneBtn").onclick = openMachine;
$("mute").onclick = () => { muted = !muted; store.set({ muted }); render(); };

render();
requestAnimationFrame(t => { last = t; frame(t); });
