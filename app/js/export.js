/* The export format. One text block per table, each headed
   "--- <name>.csv ---". analysis/load.py reads exactly this format, so
   change both together.

     responses.csv     one row per memory-test item
     sessions.csv      one row per participant: time in the feed
     demographics.csv  age, gender, country (descriptive only)
     survey.csv        one row per questionnaire item
     reactions.csv     reaction group only: one row per post */

// RFC 4180: free text can hold commas, quotes and newlines.
function cell(v){
  const s = v === undefined || v === null ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
const csv = t => t.map(r => r.map(cell).join(",")).join("\n");

const HEADERS = {
  responses:    ["participant","condition","post_id","was_in_feed","response"],
  sessions:     ["participant","condition","exposure_seconds"],
  demographics: ["participant","condition","age","gender","country_grew_up"],
  survey:       ["participant","condition","phase","item","response"],
  reactions:    ["participant","condition","post_id","reaction","ms_from_start"]
};

function surveyRows(d){
  const gen = d.general || {}, exp = d.exp || {};
  const out = GENERAL.map(([code]) => [d.participant, d.condition, "pre", code, gen[code] || ""]);
  expItems(d.condition).forEach(([code]) => out.push([d.participant, d.condition, "post", code, exp[code] || ""]));
  out.push([d.participant, d.condition, "post", "e8_text", d.expOpen || ""]);
  return out;
}

/* docs: completed-session records, as built by sessionRecord() in main.js.
   skipEmptyReactions: leave the reactions block out when nobody reacted
   (a single scroll session); the all-sessions export always includes it. */
function exportText(docs, skipEmptyReactions){
  const t = Object.fromEntries(Object.entries(HEADERS).map(([k, h]) => [k, [h]]));
  docs.forEach(d => {
    const id = [d.participant, d.condition];
    (d.answers || []).forEach(a => t.responses.push([...id, a.post, a.wasInFeed, a.response]));
    t.sessions.push([...id, d.exposureSeconds]);
    const dm = d.demo || {};
    t.demographics.push([...id, dm.age || "", dm.gender || "", dm.country || ""]);
    surveyRows(d).forEach(r => t.survey.push(r));
    (d.reactions || []).forEach(r => t.reactions.push([...id, r.post, r.reaction, r.at]));
  });
  const blocks = ["responses","sessions","demographics","survey","reactions"]
    .filter(k => !(k === "reactions" && skipEmptyReactions && t.reactions.length === 1));
  return blocks.map(k => `--- ${k}.csv ---\n${csv(t[k])}`).join("\n\n");
}
