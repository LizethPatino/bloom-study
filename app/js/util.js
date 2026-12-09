/* Bloom — replication of Ruiz, Molina León & Heuer (2024),
   "Design frictions on social media", MuC '24.

   Small helpers shared by every other file. */

const $ = s => document.querySelector(s);

// Fisher–Yates. Used once per session to order the memory test.
function shuffle(a){
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--){
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

const fmtMinSec = secs => `${Math.floor(secs / 60)}m ${String(secs % 60).padStart(2, "0")}s`;

const condLabel = c => c === "reaction" ? "reaction-based" : "infinite scroll";
