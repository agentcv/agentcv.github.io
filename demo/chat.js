// Demo only: a read-only example chat beside the dashboard, showing that agentCV runs as a conversation with Claude.
// The morning exchange is static. Clicking an Updates button that would copy a request (data-ask) posts it here
// instead, shows a canned reply, and marks that card Done, so visitors see the loop between chat and dashboard.
(() => {
  const log = document.getElementById("chatlog");
  if (!log) return;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[c]);
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const user = t => `<div class="cm you"><span class="who">Jordan</span><p>${esc(t)}</p></div>`;
  const steps = a => `<div class="cm steps"><ul>${a.map(s => `<li>${esc(s)}</li>`).join("")}</ul></div>`;
  const bot = html => `<div class="cm bot"><span class="who">Claude</span>${html}</div>`;
  const p = t => `<p>${t}</p>`, ul = a => `<ul>${a.map(x => `<li>${x}</li>`).join("")}</ul>`;

  // The morning: one "start the day" run, matching the Updates data on this page.
  log.innerHTML = user("start the day") +
    steps(["Checked your inbox: 2 replies", "Ran 3 LinkedIn searches: 3 leads logged", "Swept 99 job boards: 4 new", "Rebuilt your dashboard"]) +
    bot(p("Morning, Jordan. Four things need you today:") + ul([
      "<b>Northgate Community College</b> wants to book the hiring manager interview: Thursday 2:00 or Friday 10:00.",
      "<b>7 new leads.</b> Aldergrove and Saltmarsh are strong fits, and their kits are ready.",
      "<b>Larkspur</b> asked for two references. Elena already agreed; pick a second.",
      "A <b>Copperline</b> role is waiting on the 2-per-company rule."]) +
      p("Crescent Valley isn't moving forward; I recorded it. The dashboard is up to date. Use its buttons, or just tell me what to do."));

  const replies = {
    "Outline a reply to Northgate accepting Thursday at 2:00": p("Here's an outline. You write it, in your own words:") + ul([
      "<b>To:</b> the Northgate recruiter, replying on their thread",
      "<b>Goal:</b> confirm Thursday at 2:00",
      "<b>Points:</b> thanks for moving you forward · Thursday at 2:00 works · ask whether it's video or phone, and who you'll meet",
      "<b>Close:</b> you look forward to it"]) + p("Once it's booked, I'll add it to your pipeline and build the prep sheet."),
    "Build a prep sheet for the Northgate hiring manager interview": p("Saved <code>interviews/northgate-hm.md</code>: what the hiring manager is likely testing, your superpower and growth edge for this role, six likely questions matched to your stories, and four questions to ask.") + p("One gap: no story yet for your grant budgets bullet, which this role cares about most. Want to build it together before Thursday?"),
    "Build kits for the new fit 3+ leads": p("Built 5 quick kits, plus the 2 full kits from this morning. Each folder has a tailored resume, a cover letter, a changelog of every change from your primary resume, and an apply kit.") + p("Nothing is sent. Review each one on the <a href=\"prepare.html\">Prepare</a> page, then submit it yourself from <a href=\"apply.html\">Apply</a>. One suggestion: two top bullets have no story behind them yet. Want to talk one through? It's optional."),
    "Outline heads-up emails to my two references for Larkspur": p("Outline for each reference. Write them in your own voice:") + ul([
      "<b>To:</b> Elena Ruiz, and the second reference you pick",
      "<b>Goal:</b> a heads-up that Larkspur may call this week",
      "<b>Points:</b> the role (Finance Operations Coordinator, final round) · 2–3 things you'd like them to speak to · timing: a call is likely this week",
      "<b>Close:</b> thank them, and offer a quick call"])
  };
  let busy = false;
  const used = {};  // card index -> ask buttons already sent; a card closes once all its asks are used
  document.addEventListener("click", e => {
    const b = e.target.closest("#updates button[data-ask]");
    if (!b) return;
    e.stopImmediatePropagation(); e.preventDefault();
    if (busy) return;
    const [i, j] = b.dataset.ask.split(":").map(Number);
    const text = (window.DATA.updates.items[i].ctas || [])[j]?.ask;
    if (!text) return;
    busy = true;
    log.insertAdjacentHTML("beforeend", user(text));
    const wait = calm ? 0 : 700;
    if (wait) log.insertAdjacentHTML("beforeend", `<div class="cm bot typing" aria-hidden="true"><span class="who">Claude</span><p>Working on it…</p></div>`);
    log.scrollTo({top: log.scrollHeight, behavior: calm ? "auto" : "smooth"});
    setTimeout(() => {
      log.querySelector(".typing")?.remove();
      log.insertAdjacentHTML("beforeend", bot(replies[text] || p("Done.")));
      log.scrollTo({top: log.scrollHeight, behavior: calm ? "auto" : "smooth"});
      (used[i] = used[i] || new Set()).add(j);
      const asks = (window.DATA.updates.items[i].ctas || []).filter(c => c.ask).length;
      if (used[i].size >= asks) document.querySelector(`#updates button[data-done="${i}"]`)?.click();
      if (!window.matchMedia("(min-width: 1200px)").matches) log.closest(".demochat").scrollIntoView({block: "start", behavior: calm ? "auto" : "smooth"});  // stacked layout: show the reply
      busy = false;
    }, wait);
  }, true);
})();
