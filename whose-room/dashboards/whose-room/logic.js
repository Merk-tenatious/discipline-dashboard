/* Whose Room Is It? Dashboard: calculations.
   Each rule mirrors a formula in Whose_Room_Is_It_Dashboard.xlsx (Calc and Dashboard tabs). */
(function (root) {
  var REF = {"PLAN": [{"day": 1, "week": "Week 1 · R: Raise the point first", "task": "Record a 60-second explanation of your work. Keep it.", "tool": "Articulation Baseline (2)"}, {"day": 2, "week": "Week 1 · R: Raise the point first", "task": "Time how long it takes you to reach your point in one real meeting.", "tool": "Time-to-Point Audit (1)"}, {"day": 3, "week": "Week 1 · R: Raise the point first", "task": "Before every meeting today, fill in three lines in 90 seconds.", "tool": "Clock Check (1)"}, {"day": 4, "week": "Week 1 · R: Raise the point first", "task": "Write a one-breath headline for one update or email.", "tool": "One-Breath Headline (5)"}, {"day": 5, "week": "Week 1 · R: Raise the point first", "task": "Rewrite three email subject lines as headlines.", "tool": "Subject-Line Test (5)"}, {"day": 6, "week": "Week 1 · R: Raise the point first", "task": "Draft three first lines for one opening; run the three tests.", "tool": "Hook Bank Builder (6)"}, {"day": 7, "week": "Week 1 · R: Raise the point first", "task": "Before one meeting, write what kind of conversation each person is in.", "tool": "Room Read (7)"}, {"day": 8, "week": "Week 2 · O: Omit the cushions", "task": "Count your cushions in your Day 1 recording.", "tool": "Cushion Audit (3)"}, {"day": 9, "week": "Week 2 · O: Omit the cushions", "task": "Count sorry, just, and actually for one full workday. Change nothing.", "tool": "Reflex Word Tally (9)"}, {"day": 10, "week": "Week 2 · O: Omit the cushions", "task": "Before every apology today: for them, or for me?", "tool": "Sorry Sort (9)"}, {"day": 11, "week": "Week 2 · O: Omit the cushions", "task": "Replace your reflex check-in with a real question in two conversations.", "tool": "Check-In Swap (11)"}, {"day": 12, "week": "Week 2 · O: Omit the cushions", "task": "Label three claims today: sure, likely, or guess.", "tool": "Confidence Label (11)"}, {"day": 13, "week": "Week 2 · O: Omit the cushions", "task": "End every written request with the request itself.", "tool": "Full Stop (14)"}, {"day": 14, "week": "Week 2 · O: Omit the cushions", "task": "List who you've borrowed your speaking style from. Keep the bones.", "tool": "Voice Inventory (22)"}, {"day": 15, "week": "Week 3 · O: Own the silence", "task": "Record one minute, count fillers, rewrite in short lines, record again.", "tool": "Pause Map (10)"}, {"day": 16, "week": "Week 3 · O: Own the silence", "task": "Take a breath before every key number or name today.", "tool": "Breath Before the Number (10)"}, {"day": 17, "week": "Week 3 · O: Own the silence", "task": "After one question in a group, count to three. Once, count to six.", "tool": "Three-Second Count (13)"}, {"day": 18, "week": "Week 3 · O: Own the silence", "task": "Make one real ask. Hold the silence after it.", "tool": "Clean Ask Card (14)"}, {"day": 19, "week": "Week 3 · O: Own the silence", "task": "Write your Blank Plan and practice being interrupted three times.", "tool": "Blank Plan (15)"}, {"day": 20, "week": "Week 3 · O: Own the silence", "task": "Before one meeting, write what you'll feel and what they'll see.", "tool": "Visible / Invisible Sheet (16)"}, {"day": 21, "week": "Week 3 · O: Own the silence", "task": "Ask two follow-up questions before giving your opinion, three times today.", "tool": "Question Ladder (8)"}, {"day": 22, "week": "Week 4 · M: Make it a moment", "task": "Write one sentence about one moment that shifted something today. Repeat daily.", "tool": "Daily Moment Log (18)"}, {"day": 23, "week": "Week 4 · M: Make it a moment", "task": "Attach each key fact in an upcoming message to a person or moment.", "tool": "Fact to Face (17)"}, {"day": 24, "week": "Week 4 · M: Make it a moment", "task": "Build a 60-second Room Story.", "tool": "Room Story Builder (18)"}, {"day": 25, "week": "Week 4 · M: Make it a moment", "task": "Choose one image for an upcoming talk; cut the rest.", "tool": "One-Image Finder (19)"}, {"day": 26, "week": "Week 4 · M: Make it a moment", "task": "Build one line and run the Hallway Test on it.", "tool": "Repeatable Line Workshop (20)"}, {"day": 27, "week": "Week 4 · M: Make it a moment", "task": "Turn your longest bullet list into the question it answers.", "tool": "Bullet to Question (21)"}, {"day": 28, "week": "Week 4 · M: Make it a moment", "task": "Fill in the Doubter's Sheet for your next skeptical room.", "tool": "Doubter's Sheet (23)"}, {"day": 29, "week": "Days 29–30 · Review", "task": "Record a new 60-second explanation of the same work as Day 1. Compare the two.", "tool": "Articulation Baseline (2)"}, {"day": 30, "week": "Days 29–30 · Review", "task": "Build a Day-Of Card for the most important room on your calendar.", "tool": "Day-Of Card (26)"}], "RELAPSE": [["Long wind-ups", "Clock Check (Ch 1)"], ["Cushions and apologies", "Reflex Word Tally and Sorry Sort (Ch 9)"], ["\"Does that make sense?\"", "Check-In Swap (Ch 11)"], ["Filling silence", "Three-Second Count (Ch 13)"], ["Talking past your ask", "Full Stop (Ch 14)"], ["Freezing or rushing", "Blank Plan (Ch 15) and Heartbeat Line (Ch 16)"], ["Borrowing a voice", "Borrow the Bones (Ch 22)"], ["Dodging questions", "Question Echo (Ch 24)"]], "SIGNS": ["Your time to point is creeping past a minute.", "\"Sorry\" and \"just\" are back in your emails.", "You've started saying \"Does that make sense?\" again.", "You're filling every silence.", "You're preparing a \"different you\" for an important room.", "Someone checked their phone at minute five."], "PATTERNS": ["The changed plan", "The big-claim headline", "The puzzle question", "Mid-scene", "The shared echo", "The specific surprising fact", "The contrast", "The belief first", "The one-word reframe", "The direct \"you\""], "MEASURES": [["Time to point", "Seconds from your first word to your point, in a recording or a real meeting", "Ch 1", "Under 20 seconds in most rooms"], ["Cushions per minute", "Count in a 60-second recording", "Ch 3", "Down, especially before your point"], ["Fillers per minute", "Count um, uh, like in a 60-second recording", "Ch 10", "5 or fewer; don't chase zero"], ["Reflex sorries per day", "Tally card, one workday", "Ch 9", "Most remaining ones are for them, or real"], ["Wait time", "Seconds you wait after asking a group a question", "Ch 13", "3 or more"], ["Follow-up questions", "Count per important conversation", "Ch 8", "2 or more before your opinion"], ["Slides or sections in the middle", "Count; note where people check phones", "Ch 12, 21", "Half of what you started with"], ["Next-day retell", "What one listener remembers the next day, in their words", "Ch 17", "Your moment or your line"], ["Direct answers", "Share of hard questions where your first sentence answered the question", "Ch 24", "Most of them"], ["Correction speed", "Hours between noticing a mistake and correcting it", "Ch 25", "Same day"]]};
  var MOVES = [["r", "R \u00b7 Raise the point first"], ["o1", "O \u00b7 Omit the cushions"], ["o2", "O \u00b7 Own the silence"], ["m", "M \u00b7 Make it a moment"]];
  var MARKS = ["\u2713", "~", "\u2717"];
  var ROOM_TYPES = ["Decision room", "Listening room", "Big room"];
  var MONTHS = ["Day 1", "Day 29"].concat([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (m) { return "Month " + m; }));
  var LISTS = {
    recordings: ["date", "label", "topic", "len", "ttp", "reached", "forThem", "forThemAt", "couldStop", "stopped", "cushions", "fillers", "diag"],
    rooms: ["date", "room", "type", "r", "o1", "o2", "m", "ttp", "wait", "follow", "hard", "direct", "slides", "note"],
    tally: ["date", "w1", "w2", "w3", "t", "me", "real"],
    hooks: ["date", "room", "gap", "pattern", "line", "specific", "debt", "noticed", "chosen"],
    moments: ["date", "text"],
    retells: ["date", "asked", "remembered", "mine"],
    stories: ["room", "was", "moment", "could", "choice", "hero", "secs"],
    lines: ["line", "shape", "true", "asked", "repeat", "placed"],
    cards: ["date", "room", "breath", "breathSecs", "bans", "silences", "moment", "ask", "trigger"]
  };
  var LIMITS = { recordings: 60, rooms: 400, tally: 60, hooks: 100, moments: 400, retells: 60, stories: 30, lines: 40, cards: 30 };

  function s(v) { return v == null ? "" : String(v).trim(); }
  function num(v) { var t = s(v); if (t === "") return null; var n = Number(t); return isFinite(n) ? n : null; }
  function isDate(v) { return /^\d{4}-\d{2}-\d{2}$/.test(s(v)); }
  function dnum(v) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s(v)); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86400000 : null; }

  function blankData() {
    var d = { version: 1, start: { name: "", day1: "", room: "", measures: ["", "", ""], words: ["sorry", "just", "actually"] },
      plan: [], monthly: [], relapse: { signs: [false, false, false, false, false, false], pick: "", habit: "", week: [] } };
    Object.keys(LISTS).forEach(function (k) { d[k] = []; });
    for (var i = 0; i < 30; i++) d.plan.push({ done: "", note: "" });
    for (var j = 0; j < MONTHS.length; j++) d.monthly.push({ date: "", m1: "", m2: "", m3: "", better: "", back: "" });
    for (var k = 0; k < 8; k++) d.relapse.week.push({ note: "", done: "" });
    return d;
  }
  function normalize(src) {
    var d = blankData();
    if (!src || typeof src !== "object") return d;
    var st = src.start || {};
    ["name", "day1", "room"].forEach(function (k) { d.start[k] = s(st[k]); });
    if (!isDate(d.start.day1)) d.start.day1 = "";
    for (var i = 0; i < 3; i++) {
      var m = s((st.measures || [])[i]); d.start.measures[i] = REF.MEASURES.some(function (x) { return x[0] === m; }) ? m : "";
      if (Array.isArray(st.words) && st.words[i] != null) d.start.words[i] = s(st.words[i]);
    }
    Object.keys(LISTS).forEach(function (k) {
      if (!Array.isArray(src[k])) return;
      d[k] = src[k].slice(0, LIMITS[k]).filter(function (x) { return x && typeof x === "object"; }).map(function (x) {
        var o = {}; LISTS[k].forEach(function (f) { o[f] = s(x[f]).slice(0, 600); }); return o;
      });
    });
    if (Array.isArray(src.plan)) src.plan.slice(0, 30).forEach(function (x, i) { if (x) { d.plan[i].done = isDate(x.done) ? x.done : ""; d.plan[i].note = s(x.note); } });
    if (Array.isArray(src.monthly)) src.monthly.slice(0, MONTHS.length).forEach(function (x, i) { if (x) ["date", "m1", "m2", "m3", "better", "back"].forEach(function (f) { d.monthly[i][f] = s(x[f]); }); });
    var rp = src.relapse || {};
    if (Array.isArray(rp.signs)) rp.signs.slice(0, 6).forEach(function (v, i) { d.relapse.signs[i] = v === true; });
    d.relapse.pick = /^[0-7]$/.test(s(rp.pick)) ? s(rp.pick) : "";
    d.relapse.habit = s(rp.habit);
    if (Array.isArray(rp.week)) rp.week.slice(0, 8).forEach(function (x, i) { if (x) { d.relapse.week[i].note = s(x.note); d.relapse.week[i].done = isDate(x.done) ? x.done : ""; } });
    return d;
  }

  // Rows in date order; ties keep the order they were entered (Calc: date + ROW()/100000).
  function byDate(list) {
    return list.map(function (x, i) { return { x: x, i: i, k: dnum(x.date) }; }).filter(function (o) { return o.k !== null; })
      .sort(function (a, b) { return a.k - b.k || a.i - b.i; }).map(function (o) { return o.x; });
  }
  function ttpOf(rec) { if (rec.reached === "Not reached") return "not reached"; var n = num(rec.ttp); return n === null ? null : n; }

  function compute(data) {
    var d = data, t = {};
    // Headline: first and latest recording (Recordings O/T, Calc B10:B18)
    var recs = byDate(d.recordings).filter(function (r) { return ttpOf(r) !== null; });
    t.recCount = recs.length;
    t.first = recs.length ? { value: ttpOf(recs[0]), date: recs[0].date, label: recs[0].label } : null;
    t.latest = recs.length ? { value: ttpOf(recs[recs.length - 1]), date: recs[recs.length - 1].date, label: recs[recs.length - 1].label } : null;
    if (recs.length < 2) t.change = null;
    else if (typeof t.first.value === "number" && typeof t.latest.value === "number") t.change = t.first.value - t.latest.value;
    else t.change = typeof t.latest.value === "number" ? "first" : "latest-not";
    t.ttpBars = recs.filter(function (r) { return typeof ttpOf(r) === "number"; }).slice(0, 12).map(function (r) { return { date: r.date, v: ttpOf(r) }; });
    // Weakest move: last 10 rooms (Room Log Q, Calc rows 2-8)
    var rooms = byDate(d.rooms), last = rooms.slice(-10);
    t.roomsLogged = rooms.length; t.window = last.length;
    t.moves = MOVES.map(function (mv) {
      var c = { key: mv[0], name: mv[1], yes: 0, part: 0, no: 0 };
      last.forEach(function (r) { if (r[mv[0]] === MARKS[0]) c.yes++; else if (r[mv[0]] === MARKS[1]) c.part++; else if (r[mv[0]] === MARKS[2]) c.no++; });
      c.total = c.yes + c.part + c.no; c.score = c.total ? (c.yes + 0.5 * c.part) / c.total : null; return c;
    });
    var scored = t.moves.filter(function (m) { return m.score !== null; });
    if (scored.length) {
      var lo = Math.min.apply(null, scored.map(function (m) { return m.score; }));
      var ties = scored.filter(function (m) { return m.score === lo; });
      t.weakest = ties[0].name; t.weakestTied = ties.length > 1;
    } else { t.weakest = null; t.weakestTied = false; }
    // 30-day plan
    t.planDone = d.plan.filter(function (p) { return p.done; }).length;
    var nx = -1; for (var i = 0; i < 30; i++) if (!d.plan[i].done) { nx = i; break; }
    t.nextPlan = nx < 0 ? null : REF.PLAN[nx];
    // Practice days in a row (Calc rows 40-411)
    var dates = {};
    function addDate(v) { var k = dnum(v); if (k !== null) dates[k] = 1; }
    d.rooms.forEach(function (x) { addDate(x.date); }); d.recordings.forEach(function (x) { addDate(x.date); });
    d.plan.forEach(function (x) { addDate(x.done); }); d.moments.forEach(function (x) { addDate(x.date); });
    d.retells.forEach(function (x) { addDate(x.date); }); d.tally.forEach(function (x) { addDate(x.date); }); d.hooks.forEach(function (x) { addDate(x.date); });
    var keys = Object.keys(dates).map(Number).sort(function (a, b) { return a - b; });
    var run = 0, best = 0, prev = null, cur = 0;
    keys.forEach(function (k) { run = prev !== null && k === prev + 1 ? run + 1 : 1; if (run > best) best = run; prev = k; });
    cur = keys.length ? run : 0;
    t.streakNow = cur; t.streakBest = best; t.daysPracticed = keys.length;
    // Tiles
    t.moments = d.moments.filter(function (m) { return s(m.text); }).length;
    t.hooksPassing = d.hooks.filter(function (h) { return s(h.line) && h.specific === "Yes" && h.debt === "Yes" && h.noticed === "Yes"; }).length;
    // Three measures (Monthly Log helper columns)
    t.measures = [0, 1, 2].map(function (k) {
      var name = d.start.measures[k], ref = REF.MEASURES.filter(function (x) { return x[0] === name; })[0];
      var vals = d.monthly.map(function (m) { return s(m["m" + (k + 1)]); }).filter(function (v) { return v !== ""; });
      return { name: name || "Measure " + (k + 1), direction: ref ? ref[3] : "", first: vals.length ? vals[0] : null, latest: vals.length > 1 ? vals[vals.length - 1] : null };
    });
    // Next step (Dashboard B31)
    var signs = d.relapse.signs.some(Boolean);
    if (t.recCount === 0 && t.window === 0 && t.planDone === 0) t.nextStep = "Start with Day 1: record yourself explaining your work for 60 seconds, then fill in one row on Recordings.";
    else if (signs) t.nextStep = "You ticked a sign that a habit is back. Re-measure it, then go back to one tool for 7 days" + (d.relapse.pick !== "" ? ": " + REF.RELAPSE[+d.relapse.pick][1] + "." : ". Pick it on If It Comes Back.");
    else if (t.latest && typeof t.latest.value === "number" && t.latest.value > 60) t.nextStep = "Your latest time to point is past a minute. The book's go-back tool for this is the Clock Check (Ch 1), daily for one week.";
    else if (t.nextPlan) t.nextStep = "Next on the 30-day plan: Day " + t.nextPlan.day + ". " + t.nextPlan.task + " Tool: " + t.nextPlan.tool.replace("(", "(Ch ") + ". Missed a day? Don't double up. Pick up where you are.";
    else t.nextStep = "Plan done. Once a month: re-record, update your three measures on Monthly Log, and log one room that went better.";
    return t;
  }

  var api = { REF: REF, MOVES: MOVES, MARKS: MARKS, ROOM_TYPES: ROOM_TYPES, MONTHS: MONTHS, LISTS: LISTS, LIMITS: LIMITS,
    compute: compute, blankData: blankData, normalize: normalize, byDate: byDate, ttpOf: ttpOf };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.WRLogic = api;
})(this);
