/* Whose Room Is It? Dashboard: a module for the Toolkit platform.
   Same shape as the Discipline module. Entries save on this device first, then platform.js syncs "my data"
   to the signed-in account. The Dani example stays on this device only and is never synced. */
(function () {
  "use strict";
  var REG = window.ToolkitDashboards = window.ToolkitDashboards || {};
  var SHELL =
    '<header class="top">' +
    '<div class="brand"><div class="brand-kicker">WHOSE ROOM <span>Is It?</span></div><h1 id="appTitle">Dashboard</h1><p id="appSub" class="sub"></p></div>' +
    '<div class="top-right"><span id="saveState" class="save-state" aria-live="polite"></span><a class="top-link" href="#/home">My toolkits</a></div>' +
    "</header>" +
    '<div id="exampleBanner" class="example-banner" hidden><strong>EXAMPLE DATA:</strong> Dani Reyes, the composite from the book. Entries come from the book\u2019s worked examples; dates, and any marks the book doesn\u2019t print, are illustrations. They stay on this device and are never saved to your account. Your own entries are kept separately and are not changed. ' +
    '<button type="button" class="btn small light" data-action="clearExample">Clear example</button></div>' +
    '<div id="backupBanner" class="backup-banner" role="status" hidden><span>Your entries sync to your account. An exported backup is a good extra copy, and it has been a while since your last one.</span>' +
    '<span class="btn-row"><button type="button" class="btn small gold-dark" data-action="export">Export now</button><button type="button" class="btn small light" data-action="snoozeBackup">Remind me later</button></span></div>' +
    '<div class="layout"><nav class="side" id="sideNav" aria-label="Sections"></nav><main id="view" tabindex="-1"></main></div>' +
    '<nav class="bottom" id="bottomNav" aria-label="Sections"></nav>' +
    '<div id="toast" class="toast" role="status" aria-live="polite" hidden></div>' +
    '<input type="file" id="importFile" accept="application/json,.json" hidden>';
  var VIEWS = ["today", "dashboard", "recordings", "plan", "measures", "banks", "relapse", "howto", "data", "more"];

  REG["whose-room"] = { views: VIEWS, create: create };

  function create(ctx) {
  var L = window.WRLogic, REF = L.REF;
  var KEY_MINE = "mine", KEY_EX = "example", KEY_MODE = "mode";
  var KEY_LASTBK = "lastBackupAt", KEY_FIRST = "firstEntryAt", KEY_SNOOZE = "backupSnoozeUntil";
  var DAY_MS = 86400000, REMIND_DAYS = 30, SNOOZE_DAYS = 7;
  var FOOT = "\u00a9 2026 Nathan Hansen. A companion to Whose Room Is It? Licensed for one person\u2019s use.";
  var store = ctx.store, root = ctx.root;
  function H(v) { return ctx.base + v; }
  root.innerHTML = SHELL;
  root.classList.add("wr");

  var mode = store.getItem(KEY_MODE) === "example" && store.getItem(KEY_EX) ? "example" : "mine";
  var state = load(mode);
  var view = "today", openKey = null, showAll = {};
  var alive = true, rendering = false;

  function load(m) {
    var raw = store.getItem(m === "example" ? KEY_EX : KEY_MINE);
    if (!raw) return L.blankData();
    try { return L.normalize(JSON.parse(raw)); } catch (e) { return L.blankData(); }
  }
  var saveTimer = null;
  function save(now) {
    clearTimeout(saveTimer); saveTimer = null;
    var doIt = function () {
      saveTimer = null;
      store.setItem(mode === "example" ? KEY_EX : KEY_MINE, JSON.stringify(state));
      store.setItem(KEY_MODE, mode);
      if (mode === "mine") { noteFirstEntry(); ctx.changed(state); }
      setSaveState();
    };
    if (now) doIt(); else { setText("saveState", "Saving\u2026"); saveTimer = setTimeout(doIt, 300); }
  }
  function setSaveState() {
    if (!alive) return;
    setText("saveState", store.memoryOnly ? "Not saved on this device: storage is off in this browser" : (mode === "example" ? "Example data (this device only)" : ctx.syncLabel()));
  }

  /* ---------- backup reminder and saved storage (same as Discipline) ---------- */
  var BLANK_JSON = JSON.stringify(L.normalize(L.blankData()));
  function hasUserData(d) { try { return JSON.stringify(L.normalize(JSON.parse(JSON.stringify(d)))) !== BLANK_JSON; } catch (e) { return false; } }
  function readTime(k) { var v = +store.getItem(k); return v > 0 ? v : null; }
  function noteFirstEntry() {
    if (readTime(KEY_FIRST) || !hasUserData(mineData())) return;
    store.setItem(KEY_FIRST, String(Date.now()));
    requestPersist();
  }
  function backupDue() {
    if (mode !== "mine" || store.memoryOnly || !hasUserData(state)) return false;
    var now = Date.now(), since = readTime(KEY_LASTBK) || readTime(KEY_FIRST), snooze = readTime(KEY_SNOOZE);
    if (!since || (snooze && now < snooze)) return false;
    return now - since >= REMIND_DAYS * DAY_MS;
  }
  function renderBackupBanner() { var b = $("backupBanner"); if (b) b.hidden = !backupDue(); }
  var persisted = null;
  function persistLine() {
    return persisted ? "Saved storage on this device: protected." : "Saved storage on this device: standard. Your account keeps the main copy.";
  }
  function showPersist() { var e = $("persistLine"); if (e) e.textContent = persistLine(); }
  function requestPersist() {
    try {
      if (!(navigator.storage && navigator.storage.persist && navigator.storage.persisted)) return;
      navigator.storage.persisted().then(function (p) { return p ? true : navigator.storage.persist(); })
        .then(function (p) { persisted = !!p; showPersist(); }, function () {});
    } catch (e) { /* fail silently */ }
  }

  /* ---------- helpers ---------- */
  function $(id) { return document.getElementById(id); }
  function setText(id, t) { var e = $(id); if (e) e.textContent = t; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function parseDate(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function fmt(d, o) { return d.toLocaleDateString("en-US", o || { month: "short", day: "numeric", year: "numeric" }); }
  function short(s) { var d = parseDate(s); return d ? fmt(d, { month: "short", day: "numeric" }) : ""; }
  function set(obj, path, v) { var p = path.split("."), o = obj; for (var i = 0; i < p.length - 1; i++) o = o[p[i]]; o[p[p.length - 1]] = v; }
  function get(obj, path) { return path.split(".").reduce(function (o, k) { return o == null ? "" : o[k]; }, obj); }
  function toast(t) { var e = $("toast"); e.textContent = t; e.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function () { e.hidden = true; }, 2600); }
  function pct(x) { return x == null ? "\u2013" : Math.round(x * 100) + "%"; }
  function ttpText(v) { return v == null ? "\u2013" : (typeof v === "number" ? v + " s" : v); }
  function n(v) { var t = String(v == null ? "" : v).trim(); if (t === "") return null; var x = Number(t); return isFinite(x) ? x : null; }

  var ICONS = {
    today: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 20V5.5A1.5 1.5 0 0 1 5.5 4h9L20 9.5V20z"/><path d="M8 12.5l2 2 4-4M8 17.5h8"/></svg>',
    dashboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/></svg>',
    recordings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>',
    plan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/><path d="M9 14.5l2 2 4-4"/></svg>',
    measures: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/></svg>',
    banks: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 3.5h9l3.5 3.5v13.5H6z"/><path d="M9 11h6M9 14.5h6M9 18h4"/></svg>',
    relapse: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 12a8 8 0 1 0 2.3-5.6"/><path d="M4 4v4h4"/></svg>',
    howto: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.6M12 17v.2"/></svg>',
    data: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>',
    more: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="5.5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18.5" cy="12" r="1.3"/></svg>'
  };
  var NAV = [["today", "Rooms", "Room Log"], ["dashboard", "Dashboard", "Dashboard"], ["recordings", "Record", "Recordings"], ["plan", "Plan", "30-Day Plan"],
             ["measures", "", "My Measures"], ["banks", "", "Tools and Banks"], ["relapse", "", "If It Comes Back"], ["howto", "", "How to Use"], ["data", "", "Your data"]];
  function renderNav() {
    var cur = view, moreCur = ["more", "measures", "banks", "relapse", "howto", "data"].indexOf(cur) >= 0;
    $("bottomNav").innerHTML = NAV.slice(0, 4).map(function (x) {
      return '<a href="' + H(x[0]) + '"' + (cur === x[0] ? ' aria-current="page"' : "") + ">" + ICONS[x[0]] + "<span>" + x[1] + "</span></a>";
    }).join("") + '<a href="' + H("more") + '"' + (moreCur ? ' aria-current="page"' : "") + ">" + ICONS.more + "<span>More</span></a>";
    $("sideNav").innerHTML = NAV.map(function (x) {
      return '<a href="' + H(x[0]) + '"' + (cur === x[0] ? ' aria-current="page"' : "") + ">" + ICONS[x[0]] + "<span>" + x[2] + "</span></a>";
    }).join("");
  }
  function renderHeader(t) {
    var name = (state.start.name || "").trim(), sub;
    if (!name) sub = "Your rooms, your recordings, and your 30-day plan.";
    else sub = name + "  \u00b7  " + (t.roomsLogged ? t.roomsLogged + (t.roomsLogged === 1 ? " room" : " rooms") + " logged" : "No rooms logged yet");
    setText("appTitle", "Whose Room Is It? Dashboard");
    setText("appSub", sub);
    $("exampleBanner").hidden = mode !== "example";
    renderBackupBanner();
    setSaveState();
  }
  function footer() { return '<footer class="foot">' + esc(FOOT) + "</footer>"; }
  function privacyNote() {
    return '<div class="privacy"><b>Private to your account.</b> Your entries save on this device first, then sync to your own account, so they follow you when you sign in on another phone or computer. Only you can see them. For an extra copy, use <a href="' + H("data") + '">Export a backup</a> now and then.</div>';
  }

  /* ---------- fields and list editors ---------- */
  // f = { k, label, type: text|area|date|num|select|marks, opts, hint, max }
  function input(path, f) {
    var v = get(state, path), id = "f_" + path.replace(/\./g, "_");
    var lab = '<span>' + esc(f.label) + (f.hint ? " <small>" + esc(f.hint) + "</small>" : "") + "</span>";
    if (f.type === "marks") {
      return '<div class="field"><span>' + esc(f.label) + '</span><div class="marks" role="group" aria-label="' + esc(f.label) + '">' + L.MARKS.map(function (m, i) {
        return '<button type="button" class="mk mk' + i + '" data-action="mark" data-path="' + path + '" data-v="' + m + '" aria-pressed="' + (v === m) + '">' + m + "<small>" + ["did it", "partly", "didn\u2019t"][i] + "</small></button>";
      }).join("") + "</div></div>";
    }
    if (f.type === "select") {
      return '<label class="field">' + lab + '<select data-bind="' + path + '"><option value=""></option>' + f.opts.map(function (o) {
        return '<option value="' + esc(o) + '"' + (v === o ? " selected" : "") + ">" + esc(o) + "</option>";
      }).join("") + "</select></label>";
    }
    if (f.type === "area") return '<label class="field">' + lab + '<textarea data-bind="' + path + '" rows="2" maxlength="600">' + esc(v) + "</textarea></label>";
    var type = f.type === "date" ? "date" : "text";
    return '<label class="field' + (f.type === "num" ? " numf" : "") + '">' + lab + '<input type="' + type + '" data-bind="' + path + '" value="' + esc(v) + '"' +
      (f.type === "num" ? ' inputmode="decimal"' : "") + ' maxlength="' + (f.max || 300) + '"></label>';
  }
  var YN = ["Yes", "No"];
  var SCHEMA = {
    rooms: { title: "Room", add: "Log a room", fields: [
      { k: "date", label: "Date", type: "date" }, { k: "room", label: "Room", type: "text", hint: "who, what about" },
      { k: "type", label: "Type", type: "select", opts: L.ROOM_TYPES },
      { k: "r", label: "R \u00b7 Raise the point first", type: "marks" }, { k: "o1", label: "O \u00b7 Omit the cushions", type: "marks" },
      { k: "o2", label: "O \u00b7 Own the silence", type: "marks" }, { k: "m", label: "M \u00b7 Make it a moment", type: "marks" },
      { k: "ttp", label: "Time to point (sec)", type: "num", hint: "decision and big rooms only" }, { k: "wait", label: "Wait time after my question (sec)", type: "num" },
      { k: "follow", label: "Follow-up questions", type: "num" }, { k: "hard", label: "Hard questions", type: "num" },
      { k: "direct", label: "Answered in the first sentence", type: "num" }, { k: "slides", label: "Slides or sections in the middle", type: "num" },
      { k: "note", label: "Note", type: "area" }],
      sum: function (x) { return [short(x.date), x.room || "(no name yet)", [x.r, x.o1, x.o2, x.m].map(function (m) { return m || "\u00b7"; }).join(" ")]; } },
    recordings: { title: "Recording", add: "Add a recording", fields: [
      { k: "date", label: "Date", type: "date" },
      { k: "label", label: "Label", type: "select", opts: L.MONTHS.concat(["Time-to-Point Audit", "Pause Map", "Other"]) },
      { k: "topic", label: "Topic", type: "text" }, { k: "len", label: "Length (sec)", type: "num" },
      { k: "ttp", label: "Time to point (sec)", type: "num", hint: "the second a stranger would understand what you want" },
      { k: "reached", label: "Reached the point?", type: "select", opts: ["Yes", "Not reached"] },
      { k: "forThem", label: "\u201cFor them\u201d moment?", type: "select", opts: YN }, { k: "forThemAt", label: "For them at (sec)", type: "num" },
      { k: "couldStop", label: "Could have stopped at (sec)", type: "num" }, { k: "stopped", label: "Actually stopped at (sec)", type: "num" },
      { k: "cushions", label: "Cushions", type: "num" }, { k: "fillers", label: "Fillers", type: "num" },
      { k: "diag", label: "Diagnosis: a listener would miss\u2026", type: "area" }],
      sum: function (x) { var v = L.ttpOf(x); return [short(x.date), x.label || x.topic || "(no label yet)", v == null ? "" : "point: " + ttpText(v)]; },
      extra: function (x) {
        var len = n(x.len), c = n(x.cushions), f = n(x.fillers), v = L.ttpOf(x), out = [];
        if (v != null) out.push(["Time to point", typeof v === "number" ? v + " s \u00b7 " + (v <= 20 ? "under 20 s" : "over 20 s") : "not reached"]);
        if (len && c != null) out.push(["Cushions per minute", (c / (len / 60)).toFixed(1)]);
        if (len && f != null) { var fm = f / (len / 60); out.push(["Fillers per minute", fm.toFixed(1) + " \u00b7 " + (fm <= 5 ? "5 or fewer" : "over 5")]); }
        return out;
      } },
    tally: { title: "Tally day", add: "Add a tally day", fields: function () {
      var w = state.start.words; return [{ k: "date", label: "Date", type: "date" }, { k: "w1", label: "Count: " + (w[0] || "word 1"), type: "num" }, { k: "w2", label: "Count: " + (w[1] || "word 2"), type: "num" },
        { k: "w3", label: "Count: " + (w[2] || "word 3"), type: "num" }, { k: "t", label: "Sorry: for them (T)", type: "num" }, { k: "me", label: "Sorry: for me (M)", type: "num" }, { k: "real", label: "Sorry: real (R)", type: "num" }]; },
      sum: function (x) { var a = n(x.t) || 0, b = n(x.me) || 0, c = n(x.real) || 0, tot = a + b + c; return [short(x.date), tot ? tot + " sorries sorted" : "", tot ? pct((a + c) / tot) + " for them or real" : ""]; } },
    hooks: { title: "First line", add: "Add a first line", fields: [
      { k: "date", label: "Date", type: "date" }, { k: "room", label: "Room", type: "text" }, { k: "gap", label: "Their gap", type: "text" },
      { k: "pattern", label: "Pattern", type: "select", opts: REF.PATTERNS }, { k: "line", label: "First line", type: "area" },
      { k: "specific", label: "Specific?", type: "select", opts: YN }, { k: "debt", label: "Debt paid in 2\u20133 sentences?", type: "select", opts: YN },
      { k: "noticed", label: "Survives being noticed?", type: "select", opts: YN }, { k: "chosen", label: "Chosen?", type: "select", opts: ["Yes"] }],
      sum: function (x) { return [short(x.date), x.line || "(no line yet)", x.line ? (x.specific === "Yes" && x.debt === "Yes" && x.noticed === "Yes" ? "passes all three" : "rewrite") : ""]; } },
    moments: { title: "Moment", add: "Add today\u2019s moment", fields: [{ k: "date", label: "Date", type: "date" }, { k: "text", label: "One moment, one sentence", type: "area" }],
      sum: function (x) { return [short(x.date), x.text || "(empty)", ""]; } },
    retells: { title: "Retell", add: "Add a retell", fields: [{ k: "date", label: "Date", type: "date" }, { k: "asked", label: "Asked", type: "text" },
      { k: "remembered", label: "What they remembered, in their words", type: "area" }, { k: "mine", label: "Your moment or line?", type: "select", opts: ["Yes", "Partly", "No"] }],
      sum: function (x) { return [short(x.date), x.asked || "(no name yet)", x.mine]; } },
    stories: { title: "Room story", add: "Add a room story", fields: [{ k: "room", label: "Room", type: "text" }, { k: "was", label: "What was", type: "area" },
      { k: "moment", label: "The moment", type: "area" }, { k: "could", label: "What could be", type: "area" }, { k: "choice", label: "The choice", type: "area" },
      { k: "hero", label: "Hero", type: "text" }, { k: "secs", label: "Time (sec)", type: "num" }],
      sum: function (x) { var s = n(x.secs); return ["", x.room || "(no room yet)", s == null ? "" : (s <= 60 ? s + " s \u00b7 under 60" : s + " s \u00b7 cut setup first")]; } },
    lines: { title: "Line", add: "Add a line", fields: [{ k: "line", label: "Line", type: "area" }, { k: "shape", label: "Shape", type: "select", opts: ["Contrast", "List of three", "Return", "Other"] },
      { k: "true", label: "Still exactly true?", type: "select", opts: YN }, { k: "asked", label: "Hallway test: asked", type: "text" },
      { k: "repeat", label: "What they\u2019d repeat", type: "text" }, { k: "placed", label: "Placed in the talk?", type: "select", opts: YN }],
      sum: function (x) { return ["", x.line || "(no line yet)", x.shape]; } },
    cards: { title: "Day-Of Card", add: "Add a Day-Of Card", fields: [{ k: "date", label: "Date", type: "date" }, { k: "room", label: "Room", type: "text" },
      { k: "breath", label: "R \u00b7 First breath", type: "area" }, { k: "breathSecs", label: "First breath (sec)", type: "num" },
      { k: "bans", label: "O \u00b7 Cushion bans", type: "area" }, { k: "silences", label: "O \u00b7 Silences", type: "area" },
      { k: "moment", label: "M \u00b7 Moment and last line", type: "area" }, { k: "ask", label: "Ask", type: "text" }, { k: "trigger", label: "Trigger", type: "text" }],
      sum: function (x) { var s = n(x.breathSecs); return [short(x.date), x.room || "(no room yet)", s == null ? "" : (s <= 20 ? "first breath under 20 s" : "shorten it")]; } }
  };
  function fieldsOf(list) { var f = SCHEMA[list].fields; return typeof f === "function" ? f() : f; }
  function listEditor(list, opts) {
    opts = opts || {};
    var sc = SCHEMA[list], arr = state[list], idx = arr.map(function (x, i) { return i; });
    idx.sort(function (a, b) { var da = arr[a].date || "", db = arr[b].date || ""; return da === db ? b - a : (da < db ? 1 : -1); });
    var lim = showAll[list] ? idx.length : (opts.limit || 15), h = "";
    h += '<div class="btn-row"><button type="button" class="btn gold" data-action="add" data-list="' + list + '">' + esc(sc.add) + "</button></div>";
    if (!idx.length) h += '<p class="hint">' + esc(opts.empty || "Nothing here yet.") + "</p>";
    idx.slice(0, lim).forEach(function (i) {
      var x = arr[i], s = sc.sum(x), key = list + "." + i;
      h += '<details class="entry"' + (openKey === key ? " open" : "") + ' data-key="' + key + '"><summary><span class="ed">' + esc(s[0]) + '</span><span class="et">' + esc(s[1]) + '</span><span class="em">' + esc(s[2] || "") + "</span></summary>" +
        '<div class="entry-body">' + fieldsOf(list).map(function (f) { return input(list + "." + i + "." + f.k, f); }).join("") +
        (sc.extra ? '<div class="chips">' + sc.extra(x).map(function (c) { return '<span class="chip">' + esc(c[0]) + " <b>" + esc(c[1]) + "</b></span>"; }).join("") + "</div>" : "") +
        '<div class="btn-row"><button type="button" class="btn small light" data-action="closeEntry">Done</button><button type="button" class="btn small light" data-action="remove" data-list="' + list + '" data-i="' + i + '">Remove</button></div></div></details>';
    });
    if (idx.length > lim) h += '<button type="button" class="btn small light" data-action="showAll" data-list="' + list + '">Show all ' + idx.length + "</button>";
    return h;
  }

  /* ---------- views ---------- */
  function render() {
    var t = L.compute(state);
    renderNav(); renderHeader(t);
    var html = ({ today: vToday, dashboard: vDashboard, recordings: vRecordings, plan: vPlan, measures: vMeasures, banks: vBanks, relapse: vRelapse, howto: vHowto, data: vData, more: vMore }[view] || vToday)(t);
    rendering = true;
    try { var ae = document.activeElement; if (ae && root.contains(ae) && ae.blur) ae.blur(); $("view").innerHTML = html + footer(); } finally { rendering = false; }
  }
  function nextCard(t) { return '<div class="next"><span class="kicker">Next step</span>' + esc(t.nextStep) + "</div>"; }

  function vToday(t) {
    var h = nextCard(t);
    h += '<section class="card deep"><div class="kicker">The Four-Letter Check (Ch 4)</div><h2>After any room, mark each move</h2>' +
      '<p class="lead">\u2713 did it \u00b7 ~ partly \u00b7 \u2717 didn\u2019t. It takes about thirty seconds. Time to point is only for decision rooms and big rooms; listening rooms (Ch 27) aren\u2019t about getting your point across.</p>' +
      '<div class="now"><div>Rooms logged<b>' + t.roomsLogged + "</b></div><div>Weakest move now<b class=\"sm\">" + esc(t.weakest ? t.weakest : "\u2013") + "</b></div><div>Plan days done<b>" + t.planDone + " of 30</b></div></div></section>";
    h += '<h2 class="section-title">Room Log</h2>' + listEditor("rooms", { empty: "Log your first room after your next meeting, call, or hard conversation.", limit: 20 });
    return h;
  }

  function vDashboard(t) {
    var h = '<div class="wr-top">';
    var change = t.change == null ? (t.recCount < 2 ? "Add a second recording to see the change." : "") :
      (typeof t.change === "number" ? (t.change >= 0 ? t.change + " s sooner" : (-t.change) + " s later") : (t.change === "first" ? "First time reaching your point" : "Latest: not reached"));
    h += '<section class="card headline"><div class="kicker">Time to point \u00b7 your first recording and your latest</div>' +
      '<div class="hl"><div><b>' + esc(t.first ? ttpText(t.first.value) : "\u2013") + '</b><small>' + esc(t.first ? "First: " + short(t.first.date) + " \u00b7 " + (t.first.label || "") : "First recording") + "</small></div>" +
      '<div class="arrow" aria-hidden="true">\u2192</div><div><b class="late">' + esc(t.latest ? ttpText(t.latest.value) : "\u2013") + '</b><small>' + esc(t.latest ? "Latest: " + short(t.latest.date) + " \u00b7 " + (t.latest.label || "") : "Latest recording") + "</small></div></div>" +
      '<p class="change">' + esc(change) + '</p><p class="hint">The book\u2019s direction is under 20 seconds in most rooms (Ch 1). From Recordings; listening rooms aren\u2019t counted.</p></section>';
    h += '<aside class="tile small streak" aria-label="Practice days in a row"><div class="tl">DAYS IN A ROW</div><div class="tv">' + t.streakNow + ' <span>\u00b7 best ' + t.streakBest + '</span></div><div class="tc">Plan days done: ' + t.planDone + " of 30. A missed day ends a run, not your progress.</div></aside></div>";
    h += '<section class="card"><div class="kicker">Weakest move right now</div><h2 class="weak">' + esc(t.weakest || "Log a room on Room Log to see this.") + "</h2>" +
      (t.weakest ? '<p class="hint">' + (t.weakestTied ? "Tied with another move. " : "") + "From your last " + t.window + (t.window === 1 ? " room" : " rooms") + ". Work on one move at a time.</p>" : "") +
      '<table class="tools moves"><thead><tr><th>Move</th><th>\u2713</th><th>~</th><th>\u2717</th><th>Did it</th></tr></thead><tbody>' +
      t.moves.map(function (m) { return "<tr" + (m.name === t.weakest ? ' class="lo"' : "") + "><td>" + esc(m.name) + "</td><td>" + m.yes + "</td><td>" + m.part + "</td><td>" + m.no + "</td><td>" + pct(m.score) + "</td></tr>"; }).join("") +
      '</tbody></table><p class="hint">Did it counts \u2713 as one and ~ as half, from the last 10 rooms on Room Log.</p></section>';
    h += '<section class="card"><h2>Your three measures</h2><table class="tools"><thead><tr><th>Measure</th><th>First</th><th>Latest</th><th>The book\u2019s direction</th></tr></thead><tbody>' +
      t.measures.map(function (m) { return "<tr><td>" + esc(m.name) + "</td><td>" + esc(m.first == null ? "\u2013" : m.first) + "</td><td>" + esc(m.latest == null ? "\u2013" : m.latest) + "</td><td>" + esc(m.direction || "Pick it on My Measures.") + "</td></tr>"; }).join("") +
      '</tbody></table><p class="hint">From Monthly Log on <a href="' + H("measures") + '">My Measures</a>. Personal yardsticks, not scientific scores.</p></section>';
    h += '<div class="tiles">' + tile("ROOMS LOGGED", t.roomsLogged, "Four-Letter Checks") + tile("PLAN DAYS DONE", t.planDone + " of 30", "In any order") +
      tile("NEXT PLAN DAY", t.nextPlan ? "Day " + t.nextPlan.day : "All done", t.nextPlan ? t.nextPlan.tool.replace("(", "(Ch ") : "Re-measure monthly") +
      tile("RECORDINGS", state.recordings.filter(function (r) { return r.date; }).length, "60-second recordings") + tile("MOMENTS LOGGED", t.moments, "Daily Moment Log") +
      tile("HOOK LINES PASSING", t.hooksPassing, "All three tests") + "</div>";
    h += nextCard(t);
    h += '<div class="charts">' + chartCard("Time to point, recording by recording", ttpChart(t.ttpBars), [["Seconds to your point", "var(--gold)"]]) +
      chartCard("Four-Letter Check, last 10 rooms", marksChart(t.moves), [["\u2713 did it", "var(--navy)"], ["~ partly", "var(--gold)"], ["\u2717 didn\u2019t", "var(--missbar)"]]) + "</div>";
    return h;
  }
  function tile(label, val, cap) { return '<div class="tile"><div class="tl">' + label + '</div><div class="tv">' + esc(val) + '</div><div class="tc">' + esc(cap) + "</div></div>"; }
  function chartCard(title, svg, legend) {
    return '<section class="card chart"><h2>' + esc(title) + "</h2>" + svg + '<div class="clegend">' + legend.map(function (l) { return '<span><i style="background:' + l[1] + '"></i>' + esc(l[0]) + "</span>"; }).join("") + "</div></section>";
  }
  function ttpChart(bars) {
    var W = 360, Hh = 220, l = 36, r = 8, top = 10, bot = 38, pw = W - l - r, ph = Hh - top - bot;
    var mx = Math.max(20, Math.max.apply(null, bars.map(function (b) { return b.v; }).concat([0])));
    var st = mx <= 40 ? 5 : mx <= 100 ? 20 : mx <= 200 ? 40 : 60, maxY = Math.ceil(mx / st) * st;
    var y = function (v) { return top + ph - (v / maxY) * ph; };
    var desc = "Time to point in seconds for each recording, oldest first";
    var g = '<svg viewBox="0 0 ' + W + " " + Hh + '" role="img" aria-label="' + desc + '"><title>' + desc + "</title>";
    for (var v = 0; v <= maxY; v += st) g += '<line x1="' + l + '" x2="' + (W - r) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#E3E6EA"/><text x="' + (l - 6) + '" y="' + (y(v) + 4) + '" font-size="10" text-anchor="end" fill="#5E6B74">' + v + "</text>";
    g += '<line x1="' + l + '" x2="' + (W - r) + '" y1="' + y(20) + '" y2="' + y(20) + '" stroke="#C9A24D" stroke-dasharray="4 3"/><text x="' + (W - r) + '" y="' + (y(20) - 4) + '" font-size="10" text-anchor="end" fill="#7A5A12">20 s</text>';
    var bw = pw / 12;
    bars.forEach(function (b, i) {
      var x = l + bw * i + bw * 0.18, w = bw * 0.64;
      g += '<rect x="' + x.toFixed(1) + '" y="' + y(b.v).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + Math.max(0, y(0) - y(b.v)).toFixed(1) + '" fill="#1E3446"><title>' + esc(short(b.date) + ": " + b.v + " s") + "</title></rect>";
      g += '<text x="' + (l + bw * i + bw / 2) + '" y="' + (top + ph + 14) + '" font-size="9" text-anchor="middle" fill="#5E6B74">' + esc(short(b.date)) + "</text>";
    });
    if (!bars.length) g += '<text x="' + (l + pw / 2) + '" y="' + (top + ph / 2) + '" font-size="12" text-anchor="middle" fill="#5E6B74">Your recordings show here.</text>';
    g += '<line x1="' + l + '" x2="' + (W - r) + '" y1="' + y(0) + '" y2="' + y(0) + '" stroke="#5E6B74"/>';
    g += '<text transform="translate(11 ' + (top + ph / 2) + ') rotate(-90)" font-size="11" text-anchor="middle" fill="#1C2833">Seconds</text>';
    return g + "</svg>";
  }
  function marksChart(moves) {
    var W = 360, rowH = 38, l = 120, r = 10, top = 8, Hh = top + rowH * 4 + 22, pw = W - l - r;
    var mx = Math.max(1, Math.max.apply(null, moves.map(function (m) { return m.total; })));
    var desc = "Four-Letter Check marks for each move over the last 10 rooms";
    var g = '<svg viewBox="0 0 ' + W + " " + Hh + '" role="img" aria-label="' + desc + '"><title>' + desc + "</title>";
    moves.forEach(function (m, i) {
      var yy = top + rowH * i, x = l;
      g += '<text x="' + (l - 6) + '" y="' + (yy + rowH / 2 + 4) + '" font-size="11" text-anchor="end" fill="#1C2833">' + esc(m.name) + "</text>";
      [["yes", "#1E3446", "did it"], ["part", "#C9A24D", "partly"], ["no", "#B8BEC6", "didn\u2019t"]].forEach(function (s) {
        var w = m[s[0]] / mx * pw; if (!w) return;
        g += '<rect x="' + x.toFixed(1) + '" y="' + (yy + 8) + '" width="' + w.toFixed(1) + '" height="' + (rowH - 16) + '" fill="' + s[1] + '"><title>' + esc(m.name + ", " + s[2] + ": " + m[s[0]]) + "</title></rect>"; x += w;
      });
    });
    g += '<line x1="' + l + '" x2="' + l + '" y1="' + top + '" y2="' + (top + rowH * 4) + '" stroke="#5E6B74"/>';
    g += '<text x="' + (l + pw / 2) + '" y="' + (Hh - 4) + '" font-size="11" text-anchor="middle" fill="#1C2833">Rooms</text>';
    return g + "</svg>";
  }

  function vRecordings(t) {
    return '<section class="card"><h2>Recordings</h2><p class="lead">Articulation Baseline (Ch 2) and Pause Map (Ch 10). One entry per 60-second recording. Score behaviors, not words. If you never got to your point, choose Not reached. Leave a box blank if you didn\u2019t count it.</p>' +
      '<p class="hint">The book\u2019s directions: time to point under 20 seconds in most rooms; fillers 5 or fewer a minute (don\u2019t chase zero).</p></section>' +
      listEditor("recordings", { empty: "On Day 1, record yourself explaining your work for 60 seconds, then add it here." });
  }

  function vPlan(t) {
    var s = parseDate(state.start.day1), h = nextCard(t);
    h += '<section class="card"><h2>30-Day Plan</h2><p class="lead">Four weeks, one move at a time, with a review on the last two days. Each day takes 5 to 20 minutes. Tap Done when you finish a day.</p>' +
      '<p class="lead"><b>' + t.planDone + " of 30 done.</b> If you miss a day, don\u2019t double up. Pick up where you are. Missed days don\u2019t undo the ones you\u2019ve done.</p>" +
      (s ? "" : '<p class="hint">Add your Day 1 on <a href="' + H("measures") + '">My Measures</a> to see planned dates.</p>') + "</section>";
    var wk = "";
    REF.PLAN.forEach(function (p, i) {
      if (p.week !== wk) { if (wk) h += "</div>"; wk = p.week; h += '<h2 class="section-title">' + esc(wk) + '</h2><div class="plan">'; }
      var dn = state.plan[i].done, planned = s ? fmt(addDays(s, i), { weekday: "short", month: "short", day: "numeric" }) : "";
      h += '<div class="pday' + (dn ? " done" : "") + (t.nextPlan && t.nextPlan.day === p.day ? " nextday" : "") + '"><div class="pd"><b>Day ' + p.day + "</b>" + (planned ? "<small>" + esc(planned) + "</small>" : "") + "</div>" +
        '<div class="pt">' + esc(p.task) + "<small>" + esc(p.tool.replace("(", "(Ch ")) + "</small>" +
        (dn ? '<small class="ok">Done ' + esc(short(dn)) + "</small>" : "") + "</div>" +
        '<button type="button" class="btn small ' + (dn ? "light" : "gold") + '" data-action="planDone" data-i="' + i + '" aria-pressed="' + !!dn + '">' + (dn ? "Undo" : "Done") + "</button></div>";
    });
    return h + "</div>";
  }

  function vMeasures(t) {
    var h = '<section class="card"><h2>Start</h2>' + input("start.name", { label: "Name", type: "text" }) + input("start.day1", { label: "Day 1", type: "date", hint: "the date you start the 30-day plan" }) +
      input("start.room", { label: "The most important room coming up", type: "text" }) + "</section>";
    h += '<section class="card"><h2>My three measures</h2><p class="lead">Pick three, not all of them. Measure on Day 1 and Day 29 of the plan, and once a month after that.</p>' +
      [0, 1, 2].map(function (k) { return input("start.measures." + k, { label: "Measure " + (k + 1), type: "select", opts: REF.MEASURES.map(function (m) { return m[0]; }) }); }).join("") +
      '<table class="tools"><thead><tr><th>Measure</th><th>How to measure it</th><th>The book\u2019s direction</th></tr></thead><tbody>' +
      REF.MEASURES.map(function (m) { return "<tr" + (state.start.measures.indexOf(m[0]) >= 0 ? ' class="pick"' : "") + "><td>" + esc(m[0]) + "<br><small>" + esc(m[2]) + "</small></td><td>" + esc(m[1]) + "</td><td>" + esc(m[3]) + "</td></tr>"; }).join("") +
      '</tbody></table><p class="hint">These are personal yardsticks, not scientific scores. The directions are suggestions drawn from the chapters, not thresholds proven for you.</p></section>';
    h += '<section class="card"><h2>Monthly Log</h2><p class="lead">Use your own recordings and meetings. Write a number (or for next-day retell: yes, partly, or no). Habits coming back is normal; noticing is the point.</p>';
    L.MONTHS.forEach(function (lab, i) {
      var m = state.monthly[i], filled = m.date || m.m1 || m.m2 || m.m3;
      h += '<details class="entry"' + (filled || i === 0 ? " open" : "") + '><summary><span class="ed">' + esc(lab) + '</span><span class="et">' + esc(m.date ? short(m.date) : "") + '</span><span class="em"></span></summary><div class="entry-body">' +
        input("monthly." + i + ".date", { label: "Date", type: "date" }) +
        [0, 1, 2].map(function (k) { return input("monthly." + i + ".m" + (k + 1), { label: state.start.measures[k] || "Measure " + (k + 1), type: "num" }); }).join("") +
        input("monthly." + i + ".better", { label: "One room that went better", type: "area" }) + input("monthly." + i + ".back", { label: "One habit that came back", type: "area" }) + "</div></details>";
    });
    return h + "</section>";
  }

  function vBanks() {
    var secs = [["tally", "Reflex Tally", "The Reflex Word Tally and Sorry Sort (Ch 9). Count for one workday. Change nothing yet. Sort each sorry: T for them, M for me, R real. The aim isn\u2019t zero sorries. It\u2019s that the ones left are for them, or real."],
      ["hooks", "Hook Bank", "The Hook Bank Builder (Ch 6): three first lines from three patterns, each tested, one chosen."],
      ["moments", "Daily Moment Log", "Each evening, one sentence about one moment when something shifted, even slightly (Ch 18). Borrowed from Matthew Dicks\u2019s \u201cHomework for Life.\u201d"],
      ["retells", "Next-Day Retell", "The day after an important talk, ask one person what they remember. Don\u2019t prompt (Ch 17)."],
      ["stories", "Room Stories", "Room Story Builder (Ch 18): 60 seconds or less, with the room as the hero."],
      ["lines", "Lines they can repeat", "Repeatable Line Workshop with the Hallway Test (Ch 20)."],
      ["cards", "Day-Of Cards", "All four moves for one room (Ch 26). Write it the day before. Read it once before you walk in."]];
    var h = '<div class="chips jump">' + secs.map(function (s) { return '<a class="chip" href="#wr-' + s[0] + '" data-action="jump" data-target="wr-' + s[0] + '">' + esc(s[1]) + "</a>"; }).join("") + "</div>";
    secs.forEach(function (s) {
      h += '<section class="card" id="wr-' + s[0] + '"><h2>' + esc(s[1]) + '</h2><p class="lead">' + esc(s[2]) + "</p>";
      if (s[0] === "tally") h += '<p class="hint">Your three words are set on My Measures: ' + esc(state.start.words.filter(Boolean).join(", ")) + ".</p>" +
        [0, 1, 2].map(function (k) { return input("start.words." + k, { label: "Word " + (k + 1), type: "text", max: 40 }); }).join("");
      h += listEditor(s[0], { limit: 8 });
      if (s[0] === "hooks") h += '<details class="ref"><summary>The ten patterns</summary><ol>' + REF.PATTERNS.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ol></details>";
      h += "</section>";
    });
    return h;
  }

  function vRelapse() {
    var rp = state.relapse, h = '<section class="card"><h2>If It Comes Back</h2><p class="lead">The Relapse Protocol: four steps, one week. The goal isn\u2019t never slipping. It\u2019s noticing faster and returning sooner.</p></section>';
    h += '<section class="card"><h2>Signs you\u2019ve slipped</h2>' + REF.SIGNS.map(function (s, i) {
      return '<label class="checkrow"><input type="checkbox" data-action="sign" data-i="' + i + '"' + (rp.signs[i] ? " checked" : "") + "><span>" + esc(s) + "</span></label>"; }).join("") + "</section>";
    h += '<section class="card"><h2>Go back to one tool for 7 days</h2><p class="lead">Not all of them. Pick the one that matches what came back.</p>' + REF.RELAPSE.map(function (r, i) {
      return '<label class="checkrow"><input type="radio" name="wrpick" data-action="pick" data-i="' + i + '"' + (rp.pick === String(i) ? " checked" : "") + "><span><b>" + esc(r[0]) + "</b><br><small>" + esc(r[1]) + "</small></span></label>"; }).join("") +
      (rp.pick !== "" ? '<button type="button" class="btn small light" data-action="unpick">Clear my pick</button>' : "") + "</section>";
    h += '<section class="card"><h2>My week</h2>' + input("relapse.habit", { label: "Habit back", type: "text", hint: "one line, no commentary about yourself" }) +
      ["Day 1", "Day 2", "Day 3", "Day 4", "Day 5", "Day 6", "Day 7", "Small room first"].map(function (lab, i) {
        return '<div class="weekrow"><b>' + esc(lab) + "</b>" + input("relapse.week." + i + ".note", { label: "Note", type: "text" }) + input("relapse.week." + i + ".done", { label: "Done on", type: "date" }) + "</div>"; }).join("") +
      '<p class="lead">If you slip in the middle of a room: breathe, say where you are, return to your point.</p>' +
      '<p class="hint">One reminder. If what\u2019s coming back isn\u2019t a habit but a fear that\u2019s overwhelming, persistent, or getting in the way of your life, that\u2019s not something a protocol in a book should handle. A licensed professional is the right person to talk to.</p></section>';
    return h;
  }

  function dl(items, cls) { return '<dl class="howto ' + cls + '">' + items.map(function (x) { return "<dt>" + esc(x[0]) + "</dt><dd>" + esc(x[1]) + "</dd>"; }).join("") + "</dl>"; }
  function vHowto() {
    var steps = [["1", "Open My Measures. Add your name and your Day 1. Pick three measures from the list of ten. Not all of them."],
      ["2", "On Day 1, record yourself explaining your work for 60 seconds. Add it on Recordings."],
      ["3", "Follow the 30-Day Plan. Each day takes 5 to 20 minutes. Tap Done when you finish a day."],
      ["4", "After a room that matters, log it on Room Log and mark the four moves: \u2713 did it, ~ partly, \u2717 didn\u2019t."],
      ["5", "Use Tools and Banks when the plan sends you there: Reflex Tally, Hook Bank, Moments, Stories, Lines, Day-Of Cards."],
      ["6", "On Day 29, and once a month after that, write your three measures on Monthly Log."],
      ["7", "Open Dashboard any time to see where you are and what to do next."]];
    var nums = [["Time to point", "Your first recording and your latest, side by side. Rooms marked Listening room aren\u2019t counted, because those rooms aren\u2019t about getting your point across (Ch 27)."],
      ["Weakest move", "The move you marked \u2713 least often in your last 10 rooms, counting ~ as half. It\u2019s a hint for what to practice next, not a grade."],
      ["Days in a row", "The small number in the corner. Any entry on any log that day counts. A missed day ends a run, not your progress: your plan days done stay where they are. If you miss a day, don\u2019t double up. Pick up where you are."],
      ["Next step", "One suggestion from your own entries, in this order: Day 1 if nothing is logged yet, a go-back tool if you ticked a sign on If It Comes Back, the Clock Check if your latest time to point is over a minute, the next plan day, and then a monthly re-measure."],
      ["Your three measures", "The first and latest numbers on Monthly Log, next to the book\u2019s direction. These are personal yardsticks, not scientific scores."]];
    return '<section class="card"><h2>How to use this dashboard</h2>' + dl(steps, "") + "</section>" +
      '<section class="card"><h2>How the numbers work</h2>' + dl(nums, "nums") + "</section>" +
      '<section class="card"><h2>Note</h2><p>This dashboard is a personal tracking tool. It is not medical or professional advice. It goes alongside the book and its fillable PDF workbook; it does not replace them. The same tools are in the spreadsheet version if you prefer Excel or Google Sheets.</p></section>';
  }
  function vData() {
    return privacyNote() +
      '<section class="card"><h2>Back up and restore</h2><p class="lead">A backup is a small file with all of your entries. Keep it somewhere safe, such as your email or cloud drive.</p>' +
      '<p class="data-status"><span id="lastBackupLine">' + esc(lastBackupLine()) + '</span><br><span id="persistLine">' + esc(persistLine()) + "</span></p>" +
      '<div class="btn-row"><button type="button" class="btn" data-action="export">Export a backup</button><button type="button" class="btn light" data-action="import">Import a backup</button></div>' +
      (mode === "example" ? '<p class="hint">You are looking at the example. Export and Import work with your own entries, not Dani\u2019s.</p>' : "") + "</section>" +
      '<section class="card"><h2>See an example</h2><p class="lead">Load Dani Reyes, the composite from the book, to see how a filled-in dashboard looks. Your own entries are kept separately and are not changed.</p><div class="btn-row">' +
      (mode === "example" ? '<button type="button" class="btn gold" data-action="clearExample">Clear example and go back to my data</button>' : '<button type="button" class="btn gold" data-action="loadExample">Load Dani example</button>') + "</div></section>" +
      '<section class="card"><h2>Start over</h2><p class="lead">Reset erases your entries for this dashboard from this device and from your account. Export a backup first if you might want them.</p><button type="button" class="btn danger" data-action="reset">Reset my data</button></section>';
  }
  function lastBackupLine() { var x = readTime(KEY_LASTBK); return "Last backup: " + (x ? fmt(new Date(x)) : "never"); }
  function vMore() {
    return '<section class="card more-list"><a href="' + H("measures") + '">My Measures <span>Start, three measures, Monthly Log</span></a><a href="' + H("banks") + '">Tools and Banks <span>Reflex Tally, Hook Bank, Moments, Stories, Day-Of Cards</span></a>' +
      '<a href="' + H("relapse") + '">If It Comes Back <span>One tool, seven days</span></a><a href="' + H("howto") + '">How to Use <span>Steps and how the numbers work</span></a><a href="' + H("data") + '">Your data <span>Backup, example, reset</span></a>' +
      '<a href="#/home">My toolkits <span>All of your dashboards</span></a><a href="#/account">My account <span>Email, password, sign out</span></a></section>';
  }

  /* ---------- actions ---------- */
  function blankEntry(list) { var o = {}; L.LISTS[list].forEach(function (f) { o[f] = ""; }); if ("date" in o) o.date = iso(new Date()); return o; }
  function act(a, el) {
    var list = el.getAttribute("data-list"), i = +el.getAttribute("data-i");
    if (a === "add") {
      if (state[list].length >= L.LIMITS[list]) { toast("This list is full. Remove an old entry first."); return; }
      state[list].push(blankEntry(list)); openKey = list + "." + (state[list].length - 1); save(); rerenderKeepScroll();
    } else if (a === "remove") {
      if (!window.confirm("Remove this entry?")) return;
      state[list].splice(i, 1); openKey = null; save(); rerenderKeepScroll(); toast("Removed.");
    } else if (a === "closeEntry") { var det = el.closest("details"); if (det) det.open = false; openKey = null; rerenderKeepScroll(); }
    else if (a === "showAll") { showAll[list] = true; rerenderKeepScroll(); }
    else if (a === "mark") {
      var p = el.getAttribute("data-path"), v = el.getAttribute("data-v");
      set(state, p, get(state, p) === v ? "" : v); openKey = p.split(".").slice(0, 2).join("."); save(); rerenderKeepScroll();
    } else if (a === "planDone") {
      state.plan[i].done = state.plan[i].done ? "" : iso(new Date()); save(); rerenderKeepScroll();
      if (state.plan[i].done) toast("Day " + (i + 1) + " done.");
    } else if (a === "sign") { state.relapse.signs[i] = !!el.checked; save(); }
    else if (a === "pick") { state.relapse.pick = String(i); save(); rerenderKeepScroll(); }
    else if (a === "unpick") { state.relapse.pick = ""; save(); rerenderKeepScroll(); }
    else if (a === "jump") { var tg = $(el.getAttribute("data-target")); if (tg) tg.scrollIntoView({ behavior: "smooth", block: "start" }); }
    else if (a === "export") doExport();
    else if (a === "snoozeBackup") { store.setItem(KEY_SNOOZE, String(Date.now() + SNOOZE_DAYS * DAY_MS)); renderBackupBanner(); toast("Okay. I'll remind you again in a week."); }
    else if (a === "import") $("importFile").click();
    else if (a === "loadExample") {
      if (mode === "mine" && saveTimer) save(true);
      store.setItem(KEY_EX, JSON.stringify(L.normalize(window.WR_DANI))); mode = "example"; store.setItem(KEY_MODE, mode); state = load(mode); openKey = null;
      location.hash = H("dashboard"); render(); toast("Example loaded. Your own entries are unchanged.");
    } else if (a === "clearExample") {
      store.removeItem(KEY_EX); mode = "mine"; store.setItem(KEY_MODE, mode); state = load(mode); openKey = null; render(); toast("Example cleared. You are back to your own entries.");
    } else if (a === "reset") {
      if (window.confirm("Erase all of your entries for this dashboard? This removes them from this device and from your account. This cannot be undone. Export a backup first if you might want them.")) {
        store.removeItem(KEY_MINE); store.removeItem(KEY_LASTBK); store.removeItem(KEY_FIRST); store.removeItem(KEY_SNOOZE);
        if (mode === "mine") state = L.blankData(); else store.setItem(KEY_MODE, "example");
        ctx.changed(L.blankData());
        openKey = null; render(); toast("Your entries were erased.");
      }
    }
  }
  function rerenderKeepScroll() { var y = window.scrollY; render(); window.scrollTo(0, y); }

  function mineData() { if (mode === "mine") return state; var raw = store.getItem(KEY_MINE); try { return raw ? L.normalize(JSON.parse(raw)) : L.blankData(); } catch (e) { return L.blankData(); } }
  function doExport() {
    if (mode === "mine") save(true);
    var now = new Date();
    var payload = { app: "whose-room-dashboard", version: 1, exportedAt: now.toISOString(), data: mineData() };
    var blob = new Blob([JSON.stringify(payload, null, 1)], { type: "application/json" });
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "whose-room-dashboard-backup-" + iso(now) + ".json";
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    store.setItem(KEY_LASTBK, String(now.getTime())); store.removeItem(KEY_SNOOZE);
    renderBackupBanner(); setText("lastBackupLine", lastBackupLine());
    toast("Backup saved to your downloads.");
  }
  function parseBackup(text) {
    var obj; try { obj = JSON.parse(text); } catch (e) { return null; }
    var data = obj && obj.app === "whose-room-dashboard" ? obj.data : (obj && obj.start && obj.plan ? obj : null);
    return data && Array.isArray(data.plan) ? L.normalize(data) : null;
  }
  function useMine(data, label) {
    store.setItem(KEY_MINE, JSON.stringify(L.normalize(data))); store.removeItem(KEY_EX); mode = "mine"; store.setItem(KEY_MODE, mode); state = load(mode); openKey = null;
    noteFirstEntry(); ctx.changed(state); render(); if (label) toast(label);
  }
  function doImport(file) {
    var fr = new FileReader();
    fr.onload = function () {
      var data = parseBackup(fr.result);
      if (!data) { toast("That file isn't a Whose Room dashboard backup."); return; }
      if (!window.confirm("Replace your current entries with this backup? It will also replace the copy in your account.")) return;
      store.setItem(KEY_LASTBK, String(Date.now())); store.removeItem(KEY_SNOOZE);
      useMine(data, "Backup restored.");
    };
    fr.readAsText(file);
  }

  /* ---------- events ---------- */
  root.addEventListener("click", function (e) {
    var b = e.target.closest("[data-action]"); if (!b || !root.contains(b)) return;
    var a = b.getAttribute("data-action");
    if (a !== "sign" && a !== "pick") e.preventDefault();
    act(a, b);
  });
  root.addEventListener("toggle", function (e) {
    var d = e.target; if (d.tagName !== "DETAILS" || !d.getAttribute("data-key") || rendering) return;
    if (d.open) openKey = d.getAttribute("data-key"); else if (openKey === d.getAttribute("data-key")) openKey = null;
  }, true);
  $("view").addEventListener("input", function (e) {
    var p = e.target.getAttribute("data-bind"); if (!p || rendering) return;
    set(state, p, e.target.value); save();
    if (p === "start.name") renderHeader(L.compute(state));
  });
  $("view").addEventListener("change", function (e) {
    var p = e.target.getAttribute("data-bind"); if (!p || rendering) return;
    set(state, p, e.target.value); save(true);
    var parts = p.split(".");
    if (L.LISTS[parts[0]]) openKey = parts[0] + "." + parts[1];
    // Selects and dates change what other parts of the page show; text boxes don't, so focus stays put while typing.
    if (e.target.tagName === "SELECT" || e.target.type === "date") rerenderKeepScroll();
  });
  $("importFile").addEventListener("change", function (e) { if (e.target.files[0]) doImport(e.target.files[0]); e.target.value = ""; });

  noteFirstEntry();
  requestPersist();

  var api = {
    route: function (v) { view = VIEWS.indexOf(v) >= 0 ? v : "today"; openKey = null; render(); window.scrollTo(0, 0); },
    replaceMine: function (data) {
      clearTimeout(saveTimer); saveTimer = null;
      store.setItem(KEY_MINE, JSON.stringify(L.normalize(data)));
      if (mode === "mine") { state = load("mine"); rerenderKeepScroll(); }
    },
    mine: function () { return mineData(); },
    hasUserData: hasUserData,
    parseBackup: parseBackup,
    useMine: useMine,
    refreshStatus: setSaveState,
    toast: toast,
    flush: function () { if (saveTimer) save(true); },
    destroy: function () { if (saveTimer) save(true); alive = false; root.classList.remove("wr"); root.innerHTML = ""; if (window.WRApp === api.debug) delete window.WRApp; },
    debug: { state: function () { return state; }, mode: function () { return mode; }, compute: function () { return L.compute(state); } }
  };
  window.WRApp = api.debug;
  return api;
  }
})();
