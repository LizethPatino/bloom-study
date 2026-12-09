/* Session flow:
     setup -> survey (demographics + general questionnaire)
           -> feed (reaction-based or infinite scroll)
           -> stroop (distractor, run on a separate laptop)
           -> test (30-item old/new recognition)
           -> exp (interface questionnaire)
           -> done (code + facilitator summary + export)
   plus "data", the facilitator's screen with every stored session. */

// ---------------- state ----------------
const S = { pid:"", cond:"", feedStart:0, feedEnd:0, reactions:[], answers:[], order:[],
            demo:{ age:"", gender:"", country:"" }, general:{}, exp:{}, expOpen:"" };
let stage = "setup";
let reactIndex = 0;      // current post, reaction condition
let testIndex = 0;       // current item, memory test

const VIEWS = ["setup","survey","feed","stroop","test","exp","done","data"];

// Every screen but the feed gets the slim branded bar.
document.querySelectorAll("section.pad").forEach(sec => {
  const bar = document.createElement("div");
  bar.className = "topbar";
  bar.innerHTML = MARK;
  sec.prepend(bar);
});

function show(name){
  stage = name;
  VIEWS.forEach(v => $("#v-" + v).hidden = (v !== name));
  if (name === "feed"){
    // The reaction screen is sized against the real app-bar height, which
    // can only be measured once the screen is visible.
    const h = Math.round($(".appbar").getBoundingClientRect().height);
    if (h) document.documentElement.style.setProperty("--barh", h + "px");
  }
  window.scrollTo(0,0);
  if (name !== "done" && name !== "data") saveProgress();
}

// ---------------- feed ----------------
// How long the chosen reaction stays highlighted before the next post.
// Same for everyone in the condition; ~5 s over 30 posts.
const REACT_HOLD = 180;
let reactLocked = false;

function scrollFeedHTML(){ return FEED_POSTS.map(p => postHTML(p, true)).join(""); }

function buildFeed(){
  $("#feed").innerHTML = "";
  if (S.cond === "scroll"){
    $("#feed").innerHTML = scrollFeedHTML();
    $("#feed-end").hidden = false;
  } else {
    reactIndex = 0;
    renderReactionPost();
  }
  S.feedStart = Date.now();
}

function renderReactionPost(){
  reactLocked = false;
  const feed = $("#feed");
  if (reactIndex >= FEED_POSTS.length){
    feed.innerHTML = "";
    $("#feed-end").hidden = false;
    endFeed();
    return;
  }
  const p = FEED_POSTS[reactIndex];
  const pct = Math.round(reactIndex / FEED_POSTS.length * 100);
  feed.innerHTML =
    `<div class="reactview"><div class="prog" aria-hidden="true"><span style="width:${pct}%"></span></div>`
    + postHTML(p, false)
    + `<div class="reactbar">
         ${REACTIONS.map((r,i)=>`<button class="react" data-r="${i}"><span aria-hidden="true">${r[1]}</span><span class="rlabel">${r[2] || r[0]}</span></button>`).join("")}
       </div>
       <button class="skip" data-r="-1">Not interested</button>
       <div style="height:10px"></div></div>`;
  feed.querySelectorAll("[data-r]").forEach(b => b.addEventListener("click", () => {
    if (reactLocked) return;          // a second tap must not skip a post
    reactLocked = true;
    b.classList.add("chosen");        // show which one was pressed
    const i = Number(b.dataset.r);
    S.reactions.push({ post:p.id, reaction: i < 0 ? "not_interested" : REACTIONS[i][0], at: Date.now() - S.feedStart });
    reactIndex++;
    saveProgress();
    setTimeout(() => { renderReactionPost(); window.scrollTo(0,0); }, REACT_HOLD);
  }));
}

function endFeed(){ if (!S.feedEnd) S.feedEnd = Date.now(); }

// ---------------- memory test ----------------
function renderTest(){
  if (testIndex >= S.order.length){ showExp(); return; }
  const p = S.order[testIndex];
  $("#test-post").innerHTML = postHTML(p, false);
  $("#test-prog").style.width = Math.round(testIndex / S.order.length * 100) + "%";
  $("#test-count").textContent = `${testIndex + 1} of ${S.order.length}`;
  window.scrollTo(0,0);
}
function answer(said){
  const p = S.order[testIndex];
  S.answers.push({ post:p.id, wasInFeed: p.inFeed ? "yes" : "no", response: said });
  testIndex++;
  saveProgress();
  renderTest();
}

// ---------------- questionnaires ----------------
function showSurvey(){
  const host = $("#gen-items");
  renderLikert(host, GENERAL, S.general, () => countHint($("#gen-count"), GENERAL, S.general));
  restoreLikert(host, S.general);
  $("#d-age").value     = S.demo.age;
  $("#d-gender").value  = S.demo.gender;
  $("#d-country").value = S.demo.country;
  countHint($("#gen-count"), GENERAL, S.general);
  show("survey");
}

function showExp(){
  const host = $("#exp-items");
  const items = expItems(S.cond);
  renderLikert(host, items, S.exp, () => countHint($("#exp-count"), items, S.exp));
  restoreLikert(host, S.exp);
  $("#exp-open").value = S.expOpen;
  $("#exp-open-n").textContent = items.length + 1;
  countHint($("#exp-count"), items, S.exp);
  show("exp");
}

// ---------------- end of session ----------------
function sessionRecord(){
  const seen   = S.answers.filter(a => a.wasInFeed === "yes");
  const unseen = S.answers.filter(a => a.wasInFeed === "no");
  return {
    participant: S.pid, condition: S.cond,
    exposureSeconds: Math.round((S.feedEnd - S.feedStart) / 1000),
    hits: seen.filter(a => a.response === "old").length,
    falseAlarms: unseen.filter(a => a.response === "old").length,
    nOld: seen.length, nNew: unseen.length,
    answers: S.answers, reactions: S.reactions,
    demo: S.demo, general: S.general, exp: S.exp, expOpen: S.expOpen,
    completedAt: new Date().toISOString()
  };
}

function finish(){
  const doc = sessionRecord();

  $("#done-code").textContent = S.pid;
  $("#sum-cond").textContent = condLabel(S.cond);
  $("#sum").innerHTML = `
    <tr><td>Participant</td><td>${S.pid}</td></tr>
    <tr><td>Hits — said “old” to seen posts</td><td>${doc.hits} / ${doc.nOld}</td></tr>
    <tr><td>False alarms — said “old” to new posts</td><td>${doc.falseAlarms} / ${doc.nNew}</td></tr>
    <tr><td>Browsing time</td><td>${fmtMinSec(doc.exposureSeconds)}</td></tr>
    <tr><td>Reactions recorded</td><td>${S.reactions.length}</td></tr>
    <tr><td>Questionnaires</td><td>${answered(GENERAL, S.general)}/${GENERAL.length} before, ${answered(expItems(S.cond), S.exp)}/${expItems(S.cond).length} after</td></tr>`;
  $("#csv").value = exportText([doc], true);
  show("done");

  const state = $("#save-state"), note = $("#save-note"), card = $("#save-card");
  if (saveSession(doc)){
    state.textContent = "kept on this phone";
    note.innerHTML = `${S.pid} is backed up on this device. <strong>Still paste the data below into the spreadsheet</strong> — the phone is only the safety net.`;
    clearProgress();
  } else {
    state.textContent = "not kept";
    card.style.borderColor = "var(--accent)";
    card.style.background = "var(--accent-wash)";
    note.innerHTML = "<strong>This phone would not store the backup.</strong> Copy the data below before closing.";
  }
  refreshCount();
}

// ---------------- collected-data screen ----------------
function refreshCount(){
  const n = allSessions().length;
  $("#n-sessions").textContent = n ? `(${n})` : "";
}

function loadAll(){
  const docs = allSessions();
  const byCond = c => docs.filter(d => d.condition === c).length;
  $("#data-status").textContent = `${docs.length} session${docs.length === 1 ? "" : "s"} stored — `
    + `${byCond("reaction")} reaction-based, ${byCond("scroll")} infinite scroll.`;
  refreshCount();

  docs.sort((a,b) => String(a.participant).localeCompare(String(b.participant)));
  $("#data-list").innerHTML = docs.length
    ? docs.map(d => `<tr><td>${d.participant}<br><span class="muted" style="font-size:.8rem">${condLabel(d.condition)}</span></td>
        <td>${d.hits}/${d.nOld} hits<br><span class="muted" style="font-size:.8rem">${d.falseAlarms}/${d.nNew} false alarms</span></td></tr>`).join("")
    : `<tr><td class="muted">No sessions yet.</td></tr>`;
  $("#all-csv").value = exportText(docs, false);
}

/* Erasing takes two taps, never one: this button sits on the screen the
   facilitator opens between sessions, and a stray tap must not destroy
   data that is not yet in the spreadsheet. */
let armed = false, armTimer = null;
function resetWipe(){
  clearTimeout(armTimer);
  const b = $("#wipe");
  b.textContent = "Erase all sessions";
  b.style.background = "transparent";
  b.style.color = "var(--accent)";
}
function onWipe(){
  const b = $("#wipe");
  if (!armed){
    armed = true;
    b.textContent = "Tap again to erase — this cannot be undone";
    b.style.background = "var(--accent)";
    b.style.color = "#fff";
    armTimer = setTimeout(() => { armed = false; resetWipe(); }, 5000);
    return;
  }
  armed = false;
  eraseAll();
  resetWipe();
  $("#resume-card").hidden = true;
  loadAll();
  $("#data-status").textContent = "Erased. Nothing is stored on this phone.";
}

function copyButton(btnSel, areaSel, label){
  $(btnSel).addEventListener("click", async () => {
    const ta = $(areaSel), btn = $(btnSel);
    try { await navigator.clipboard.writeText(ta.value); btn.textContent = "Copied"; }
    catch { ta.select(); btn.textContent = "Select and copy manually"; }
    setTimeout(() => btn.textContent = label, 2200);
  });
}

// ---------------- resume an interrupted session ----------------
const STAGE_TEXT = {
  test:   p => `question ${p.testIndex + 1} of 30 in the memory test`,
  feed:   p => `post ${p.reactIndex + 1} of 30 in the feed`,
  survey: () => "the questions before the feed",
  exp:    () => "the experience questionnaire",
  stroop: () => "the distractor task"
};

function offerResume(){
  const saved = readProgress();
  if (!saved || !saved.S || !saved.S.pid) return;
  const where = (STAGE_TEXT[saved.stage] || STAGE_TEXT.stroop)(saved);
  $("#resume-what").textContent = `${saved.S.pid} (${condLabel(saved.S.cond)}) stopped at ${where}.`;
  $("#resume-card").hidden = false;
}

function resume(){
  const p = readProgress();
  if (!p) return;
  Object.assign(S, p.S);
  const byId = Object.fromEntries(POSTS.map(x => [x.id, x]));
  S.order = (p.orderIds || []).map(id => byId[id]).filter(Boolean);
  if (!S.order.length) S.order = shuffle(TEST_POSTS);
  testIndex = p.testIndex || 0;
  reactIndex = p.reactIndex || 0;
  $("#resume-card").hidden = true;
  if (p.stage === "survey") showSurvey();
  else if (p.stage === "exp") showExp();
  else if (p.stage === "test"){ renderTest(); show("test"); }
  else if (p.stage === "stroop") show("stroop");
  else {
    $("#feed-end").hidden = (S.cond === "reaction");
    if (S.cond === "reaction") renderReactionPost();
    else $("#feed").innerHTML = scrollFeedHTML();
    show("feed");
  }
}

// ---------------- wiring ----------------
function startSession(){
  const pid = $("#pid").value.trim();
  if (!pid){ $("#pid").focus(); return; }
  S.pid = pid; S.cond = $("#cond").value;
  S.reactions = []; S.answers = []; S.feedEnd = 0;
  S.demo = { age:"", gender:"", country:"" }; S.general = {}; S.exp = {}; S.expOpen = "";
  S.order = shuffle(TEST_POSTS);     // test order differs per participant
  testIndex = 0;
  showSurvey();
}

$("#go").addEventListener("click", startSession);
["age","gender","country"].forEach(k => {
  $("#d-" + k).addEventListener("change", e => { S.demo[k] = e.target.value.trim(); saveProgress(); });
});
$("#to-feed").addEventListener("click", () => {
  $("#feed-end").hidden = (S.cond === "reaction");
  buildFeed();
  show("feed");
});
$("#feed-end").addEventListener("click", () => { endFeed(); show("stroop"); });
$("#to-test").addEventListener("click", () => { renderTest(); show("test"); });
$("#btn-old").addEventListener("click", () => answer("old"));
$("#btn-new").addEventListener("click", () => answer("new"));
$("#exp-open").addEventListener("change", e => { S.expOpen = e.target.value.trim(); saveProgress(); });
$("#to-done").addEventListener("click", () => {
  S.expOpen = $("#exp-open").value.trim();
  finish();
});
$("#restart").addEventListener("click", () => {
  $("#pid").value = ""; clearProgress(); show("setup"); refreshCount();
});

$("#open-data").addEventListener("click", () => { show("data"); loadAll(); });
$("#data-back").addEventListener("click", () => { armed = false; resetWipe(); show("setup"); });
$("#wipe").addEventListener("click", onWipe);
copyButton("#copy-all", "#all-csv", "Copy all data");
copyButton("#copy", "#csv", "Copy data");

$("#resume").addEventListener("click", resume);
$("#discard").addEventListener("click", () => { clearProgress(); $("#resume-card").hidden = true; });

offerResume();
refreshCount();
show("setup");
