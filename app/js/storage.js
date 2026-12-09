/* Everything the app keeps on the phone. Nothing is ever sent anywhere.

   bloom.inprogress  the running session, mirrored after every action so a
                     reload mid-session does not lose the participant;
                     cleared once the session completes.
   bloom.sessions    completed sessions. A safety net only: the record of
                     the study is the spreadsheet the facilitator pastes
                     the export into after each participant. */

const LS_KEY = "bloom.inprogress";
const STORE_KEY = "bloom.sessions";

function saveProgress(){
  if (stage === "setup" || !S.pid) return;
  try {
    localStorage.setItem(LS_KEY, JSON.stringify({
      S, stage, testIndex, reactIndex, orderIds: S.order.map(p => p.id), savedAt: Date.now()
    }));
  } catch(e){ /* private mode or storage full: the manual copy still works */ }
}
function clearProgress(){ try { localStorage.removeItem(LS_KEY); } catch(e){} }
function readProgress(){
  try { const raw = localStorage.getItem(LS_KEY); return raw ? JSON.parse(raw) : null; }
  catch(e){ return null; }
}

function allSessions(){
  try { return JSON.parse(localStorage.getItem(STORE_KEY) || "[]"); }
  catch(e){ return []; }
}
function saveSession(doc){
  try {
    const all = allSessions().filter(d => d.participant !== doc.participant);
    all.push(doc);
    localStorage.setItem(STORE_KEY, JSON.stringify(all));
    return true;
  } catch(e){ return false; }
}
function eraseAll(){
  try { localStorage.removeItem(STORE_KEY); localStorage.removeItem(LS_KEY); } catch(e){}
}
