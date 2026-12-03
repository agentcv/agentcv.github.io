// Counts page views and a few named clicks on this site with GoatCounter: no cookies, no personal data.
// Nothing here runs inside agentCV itself; once you download it, nothing reports back.
// A click on any element with data-track="name" counts as the event "name".
(function () {
  var CODE = "agentcv"; // GoatCounter site code
  // Demo dashboard pages load inside the demo frame (demo/index.html): count through the frame, which loads GoatCounter
  var host = null;
  try { if (window.parent !== window && window.parent.agentcvCount) host = window.parent; } catch (e) {}
  if (host) {
    if (host.agentcvView) host.agentcvView(location.pathname);
  } else if (location.hostname === "agentcv.github.io") {
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://gc.zgo.at/count.js";
    s.setAttribute("data-goatcounter", "https://" + CODE + ".goatcounter.com/count");
    document.head.appendChild(s);
  }
  function count(name) {
    if (host) { host.agentcvCount(name); return; }
    if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: name, title: name, event: true });
  }
  window.agentcvCount = count;
  // A framed page view (the frame's own load counts as one already)
  window.agentcvView = function (path) {
    var tries = 0;
    (function go() {
      if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: path });
      else if (tries++ < 20) setTimeout(go, 250);
    })();
  };
  // Demo dashboard buttons are drawn by its script, so they're matched by role instead of data-track
  var DEMO = [["data-ask", "demo-chat-ask"], ["data-skip", "demo-skip"], ["data-done", "demo-done"], ["data-later", "demo-later"]];
  document.addEventListener("click", function (e) {
    var el = e.target.closest && e.target.closest("[data-track],button[data-ask],button[data-skip],button[data-done],button[data-later]");
    if (!el) return;
    var name = el.getAttribute("data-track");
    for (var i = 0; !name && i < DEMO.length; i++) if (el.hasAttribute(DEMO[i][0])) name = DEMO[i][1];
    if (name) count(name);
  }, true);
})();
