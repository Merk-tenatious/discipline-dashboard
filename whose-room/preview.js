/* Local review host for the Whose Room Is It? module. Stands in for platform.js: no login, no network.
   Entries are kept in this browser's localStorage under the "wrpreview." prefix. */
(function () {
  var LS = (function () {
    try { var k = "__wr_test"; window.localStorage.setItem(k, "1"); window.localStorage.removeItem(k); return window.localStorage; }
    catch (e) { var m = {}; return { getItem: function (k) { return k in m ? m[k] : null; }, setItem: function (k, v) { m[k] = String(v); }, removeItem: function (k) { delete m[k]; }, memoryOnly: true }; }
  })();
  var PREFIX = "wrpreview.";
  var store = { getItem: function (k) { return LS.getItem(PREFIX + k); }, setItem: function (k, v) { LS.setItem(PREFIX + k, v); }, removeItem: function (k) { LS.removeItem(PREFIX + k); }, memoryOnly: !!LS.memoryOnly };
  var BASE = "#/d/whose-room/";
  var root = document.createElement("div"); root.className = "dash-root";
  document.getElementById("dash").appendChild(root);
  var mod = window.ToolkitDashboards["whose-room"].create({
    root: root, store: store, base: BASE,
    changed: function () {},
    syncLabel: function () { return "Saved in this browser (preview, not synced)"; }
  });
  function route() {
    var h = location.hash || "";
    if (h.indexOf("#/") !== 0) { if (!h) mod.route("today"); return; }
    if (h.indexOf(BASE) === 0) { mod.route(h.slice(BASE.length).split(/[/?]/)[0]); return; }
    /* #/home and #/account belong to the toolkit site. In the preview they return to Today. */
    location.replace(BASE + "today");
  }
  window.addEventListener("hashchange", route);
  route();
})();
