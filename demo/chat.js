// Demo only: the example chat in the demo frame (index.html), beside the dashboard pages in an iframe, like agentCV
// in the Claude app: one conversation while you page through the dashboard. The morning exchange is static. Buttons
// that would copy a request (Updates, Open kit folder, Ask for an outline, Build kits) post it here instead, with a
// canned reply. Dashboard clicks your agent syncs later (Approve, Mark as done, Dismiss...) show as a short note.
(() => {
  const log = document.getElementById("chatlog");
  if (!log) return;
  const D = window.DATA || {}, W = D.work || {kits: [], build: [], followups: []};
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[c]);
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const user = t => `<div class="cm you"><span class="who">Jordan</span><p>${esc(t)}</p></div>`;
  const steps = a => `<div class="cm steps"><ul>${a.map(s => `<li>${esc(s)}</li>`).join("")}</ul></div>`;
  const bot = html => `<div class="cm bot"><span class="who">Claude</span>${html}</div>`;
  const note = t => `<div class="cm dnote"><p>${t}</p></div>`;
  const p = t => `<p>${t}</p>`, ul = a => `<ul>${a.map(x => `<li>${x}</li>`).join("")}</ul>`;
  const fmtd = d => d ? new Date(d + "T12:00:00").toLocaleDateString("en-US", {month: "short", day: "numeric"}) : "";

  // The morning: one "start the day" run, matching the Updates data on the Overview.
  const MORNING = user("start the day") +
    steps(["Checked your inbox: 2 replies", "Ran 3 LinkedIn searches: 3 leads logged", "Swept 99 job boards: 4 new", "Put 2 new deadlines on your calendar", "Rebuilt your dashboard"]) +
    bot(p("Morning, Jordan. Four things need you today:") + ul([
      "<b>Northgate Community College</b> wants to book the hiring manager interview: Thursday 2:00 or Friday 10:00.",
      "<b>7 new leads.</b> Aldergrove and Saltmarsh are strong fits, and their kits are ready.",
      "<b>Larkspur</b> asked for two references. Elena already agreed; pick a second.",
      "A <b>Copperline</b> role is waiting on the 2-per-company rule."]) +
      p("Crescent Valley isn't moving forward; I recorded it. The dashboard is up to date. Use its buttons, or just tell me what to do."));

  log.innerHTML = MORNING;
  const S = window.demoShell || {showPane() {}, narrow: () => false, ping() {}};
  const add = html => log.insertAdjacentHTML("beforeend", html);
  const show = () => log.scrollTo({top: log.scrollHeight, behavior: calm ? "auto" : "smooth"});

  const FIXED = {
    "Outline a reply to Northgate accepting Thursday at 2:00": p("Here's an outline. You write it, in your own words:") + ul([
      "<b>To:</b> the Northgate recruiter, replying on their thread",
      "<b>Goal:</b> confirm Thursday at 2:00",
      "<b>Points:</b> thanks for moving you forward · Thursday at 2:00 works · ask whether it's video or phone, and who you'll meet",
      "<b>Close:</b> you look forward to it"]) + p("Once it's booked, I'll add it to your pipeline and calendar and build the prep sheet."),
    "Build a prep sheet for the Northgate hiring manager interview": p("Saved <code>interviews/northgate-hm.md</code>: what the hiring manager is likely testing, your superpower and growth edge for this role, six likely questions matched to your stories, and four questions to ask.") + p("One gap: no story yet for your grant budgets bullet, which this role cares about most. Want to build it together before Thursday?"),
    "Build kits for the new fit 3+ leads": p("Built kits for the new leads. Each folder has a tailored resume, a cover letter, a changelog of every change from your primary resume, resume checks, and an apply kit.") + p("The checks found a typo in the Aldergrove resume (reconcilation) and two Saltmarsh bullets that could use a number. I didn't guess at numbers: they're questions for you on the Prepare page.") + p(`Nothing is sent. Review each one on the <a href="prepare.html" target="dash">Prepare</a> page, then submit it yourself from <a href="apply.html" target="dash">Apply</a>. One suggestion: two top bullets have no story behind them yet. Want to talk one through? It's optional.`),
    "Outline heads-up emails to my two references for Larkspur": p("Outline for each reference. Write them in your own voice:") + ul([
      "<b>To:</b> Elena Ruiz, and the second reference you pick",
      "<b>Goal:</b> a heads-up that Larkspur may call this week",
      "<b>Points:</b> the role (Finance Operations Coordinator, final round) · 2–3 things you'd like them to speak to · timing: a call is likely this week",
      "<b>Close:</b> thank them, and offer a quick call"])
  };
  const reply = text => {
    if (FIXED[text]) return FIXED[text];
    let m;
    if ((m = text.match(/^Open kit (\d{3})/))) {
      const k = W.kits.find(x => x.id === m[1]);
      return k ? p(`Opened <code>${esc(k.kit)}/</code> in your file browser: the tailored resume, cover letter, changelog and apply kit for ${esc(k.company)}.`) + p(`Upload ${esc((k.files || []).join(" and "))}.${k.salary ? ` If they ask for salary, say ${esc(k.salary)}.` : ""} You submit it yourself.`)
        : p("Opened that kit's folder.");
    }
    if ((m = text.match(/^Outline a follow-up for (\d{3})/))) {
      const r = W.followups.find(x => x.id === m[1]) || {};
      return p("Here's an outline. You write it, in your own words:") + ul([
        `<b>To:</b> the ${esc(r.company || "")} recruiter or hiring manager, replying on your application thread`,
        `<b>Goal:</b> a short check-in on the ${esc(r.role || "")} role`,
        `<b>Points:</b> you applied ${esc(fmtd(r.applied))} · still very interested · one line on why you fit (from your resume) · happy to share anything else`,
        "<b>Close:</b> thank them for their time"]) + p("After you send it, say “sent” and I'll update the pipeline and set the next check-in.");
    }
    if ((m = text.match(/^Build kits for (.+)/))) {
      const ids = m[1].split(/,\s*/), names = ids.map(id => (W.build.find(r => r.id === id) || {}).company).filter(Boolean);
      return p(`Built ${ids.length === 1 ? "a kit" : ids.length + " kits"}${names.length ? " for " + names.map(n => `<b>${esc(n)}</b>`).join(", ") : ""}: tailored resume, cover letter, changelog and apply kit.`) + p(`They're on <a href="prepare.html" target="dash">Prepare</a> to review. Nothing is sent.`);
    }
    if ((m = text.match(/^Changes for kit (\d{3}): /))) {
      const k = W.kits.find(x => x.id === m[1]) || {};
      return p(`Got it. I'll rebuild the ${esc(k.company || "")} kit with that change and add a line to its changelog explaining why. It goes back on Prepare for another look.`);
    }
    return p("Done.");
  };

  let busy = false;
  const ask = text => {
    if (busy || !text) return;
    busy = true;
    if (S.narrow()) S.showPane("chat");  // phones: show the reply
    add(user(text));
    const wait = calm ? 0 : 700;
    if (wait) log.insertAdjacentHTML("beforeend", `<div class="cm bot typing" aria-hidden="true"><span class="who">Claude</span><p>Working on it…</p></div>`);
    show();
    setTimeout(() => { log.querySelector(".typing")?.remove(); add(bot(reply(text))); show(); busy = false; }, wait);
  };
  // app.js (inside the frame) calls this in the demo instead of copying a request to the clipboard
  window.demoChat = {ask};

  // Listeners go on each dashboard page as it loads in the frame
  const attach = doc => {

    // Calendar buttons: in a real copy they open Google Calendar; here they explain themselves
    doc.addEventListener("click", e => {
      const b = e.target.closest("button[data-cal]");
      if (!b) return;
      e.stopImmediatePropagation(); e.preventDefault();
      add(note(b.dataset.cal === "on"
        ? "<b>See on calendar</b> opens this reminder in your Google Calendar. Claude added it during \u201cstart the day,\u201d marked Free, with no one invited."
        : "<b>Add reminder to calendar</b> opens Google Calendar with a 15-minute event already filled in for the due day. You save it, and Claude picks it up at the next \u201cstart the day,\u201d so this button turns into <b>See on calendar</b>."));
      show(); S.ping();
    }, true);

    // Updates (Overview): post the card's request here and close the card once all its requests are used
    const used = {};
    doc.addEventListener("click", e => {
      const b = e.target.closest("#updates button[data-ask]");
      if (!b) return;
      e.stopImmediatePropagation(); e.preventDefault();
      if (busy) return;
      const [i, j] = b.dataset.ask.split(":").map(Number);
      const text = (D.updates.items[i].ctas || [])[j]?.ask;
      if (!text) return;
      ask(text);
      (used[i] = used[i] || new Set()).add(j);
      const asks = (D.updates.items[i].ctas || []).filter(c => c.ask).length;
      if (used[i].size >= asks) setTimeout(() => doc.querySelector(`#updates button[data-done="${i}"]`)?.click(), calm ? 0 : 750);
    }, true);

    // Dashboard clicks your agent syncs later: a small note, so the loop between page and chat is visible
    const byId = id => W.kits.concat(W.build, W.followups).find(r => r.id === id) || {};
    const SYNC = " Claude applies it at your next “start the day.”";
    doc.addEventListener("click", e => {
      const b = e.target.closest(".ap button"); if (!b) return;
      const d = b.dataset; let t = "";
      if (d.pSet) { const [id, s] = d.pSet.split(":"); t = `${s === "approved" ? "Approved" : "Marked do not apply:"} ${esc(byId(id).company)} kit ${id}.`; }
      else if (d.aSet) { const [id, s] = d.aSet.split(":"); t = s === "applied" ? `Marked ${esc(byId(id).company)} ${id} as applied. Its kit moves to submitted and the pipeline updates.` : `Marked do not apply: ${esc(byId(id).company)} ${id}.`; }
      else if (d.aPush) t = `Pushed ${esc(byId(d.aPush).company)} ${d.aPush} to a later batch.`;
      else if (d.fuDis) t = `Dismissed the follow-up for ${esc(byId(d.fuDis).company)} ${d.fuDis}.`;
      else if (d.fuAll) t = "Dismissed a group of follow-ups.";
      if (t) setTimeout(() => { add(note(`<b>Saved on your dashboard:</b> ${t}${SYNC}`)); show(); S.ping(); }, 0);
    }, true);  // capture: read the button before the page redraws it
  };
  const frame = document.getElementById("dash");
  if (frame) {
    const hook = () => { try { attach(frame.contentDocument); } catch (e) {} };
    frame.addEventListener("load", hook);
    if (frame.contentDocument && frame.contentDocument.readyState === "complete") hook();
  } else attach(document);
})();
