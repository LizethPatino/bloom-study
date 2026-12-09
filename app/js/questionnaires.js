/* Questionnaires: item text and the Likert widget.

   GENERAL and the reaction-group items are verbatim from the appendix of
   Ruiz, Molina León & Heuer (2024), five-point scale, fixed order.

   Deviation (extension): the original gave the interface questionnaire to
   the reaction group only, so it had no baseline. Here both groups answer
   the items that mean the same thing in both conditions:
     e2 frustration, e3 demotivation  mechanism phrase adapted for scroll
     e6 ease, e7 layout               identical wording
     e9 attention                     new, identical wording
   e1, e4, e5 stay reaction-only because they do not transfer to a feed
   with no friction. e8 is the open comment. */

const GENERAL = [
  ["g1", "I find myself spending more time on social media platforms than initially intended."],
  ["g2", "I lose track of time when using social media platforms."],
  ["g3", "It is important to me to recall the content I find valuable on social media."],
  ["g4", "At the end of the day, I remember most of the content I consume on social media platforms."],
  ["g5", "I use social media without really paying attention to what I am doing."]
];

const EXP_REACTION = [
  ["e1", "I was motivated to react to each post."],
  ["e2", "It was frustrating having to react to every post before going to the next one."],
  ["e3", "I felt demotivated to continue using the app every time that I had to react to a post."],
  ["e4", "Having to react to each post made me pay more attention to the content of the posts."],
  ["e5", "I would like to see more social media platforms having this feature (i.e., having to react to each post)."],
  ["e6", "I found the interface easy to interact with."],
  ["e7", "The screen layout was well organized."],
  ["e9", "I paid close attention to the content of the posts."]
];

const EXP_SCROLL = [
  ["e2", "It was frustrating to move from one post to the next."],
  ["e3", "I felt demotivated to continue using the app each time I moved to the next post."],
  ["e6", "I found the interface easy to interact with."],
  ["e7", "The screen layout was well organized."],
  ["e9", "I paid close attention to the content of the posts."]
];

const expItems = cond => cond === "reaction" ? EXP_REACTION : EXP_SCROLL;

const SCALE = ["Strongly disagree","Disagree","Neutral","Agree","Strongly agree"];

// 1 = strongly disagree … 5 = strongly agree. Unanswered items stay empty
// in the export rather than being coerced to a middle value.
function renderLikert(host, items, store, onChange){
  host.innerHTML = items.map(([code, text], i) => `<div class="qgroup">
      <p class="q" id="lbl-${code}"><b>${i + 1}.</b> ${text}</p>
      <div class="likert" role="radiogroup" aria-labelledby="lbl-${code}">
        ${SCALE.map((lab, k) => `<label>
            <input type="radio" name="${code}" value="${k+1}" aria-label="${lab}">
            <span aria-hidden="true">${k+1}</span>
          </label>`).join("")}
      </div>
      <div class="anchors"><span>${SCALE[0]}</span><span>${SCALE[4]}</span></div>
    </div>`).join("");
  host.querySelectorAll("input[type=radio]").forEach(r => r.addEventListener("change", () => {
    store[r.name] = Number(r.value);
    saveProgress();
    onChange();
  }));
}

const answered = (items, store) => items.filter(([code]) => store[code]).length;

function countHint(el, items, store){
  const n = answered(items, store), total = items.length;
  el.textContent = n === total ? `All ${total} answered` : `${n} of ${total} answered — you may skip any`;
}

// The browser restores checked radios on reload, which would show one
// participant the previous participant's answers. Clear first, always,
// then restore only what this session actually holds.
function restoreLikert(host, store){
  host.querySelectorAll("input[type=radio]").forEach(r => { r.checked = false; });
  Object.entries(store).forEach(([name, val]) => {
    const r = host.querySelector(`input[name="${name}"][value="${val}"]`);
    if (r) r.checked = true;
  });
}
