// Vul hier jouw gegevens uit Supabase (Project Settings > API) in:
const SUPABASE_URL = "https://dhgynjudcnvhttkggtdg.supabase.co";
const SUPABASE_KEY = "sb_publishable_xOeOh4z073jAaQT5XTki0w_ipk1Aw3h-3Zka";
let CLOUD_LEVELS = {};

function getHeaders(extra = {}) {
  return { "apikey": SUPABASE_KEY, "Authorization": `Bearer ${SUPABASE_KEY}`, "Content-Type": "application/json", ...extra };
}

async function fetchCloudLevels() {
  if (!SUPABASE_URL.includes("supabase.co")) return;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/levels?select=*`, { headers: getHeaders() });
    if (res.ok) {
      const rows = await res.json();
      rows.forEach(r => { CLOUD_LEVELS[r.level_num] = r; });
    }
  } catch (e) { console.warn("Cloud levels offline:", e); }
}

async function publishCloudLevel() {
  if (!isAdmin || !SUPABASE_URL.includes("supabase.co")) return;
  const btn = document.getElementById("pub-btn");
  const payload = {
    level_num: levelNum,
    title: document.getElementById("lvl-title").value || `Level ${levelNum}`,
    ace_target: Number(document.getElementById("lvl-ace").value) || aceTarget,
    pegs: pegs.map(p => ({ x: Math.round(p.x), y: Math.round(p.y), r: p.r, w: p.w, h: p.h, color: p.color, shape: p.shape, hit: false }))
  };
  btn.innerText = "⏳ Bezig met opslaan...";
  const res = await fetch(`${SUPABASE_URL}/rest/v1/levels`, {
    method: "POST",
    headers: getHeaders({ "Prefer": "resolution=merge-duplicates" }),
    body: JSON.stringify(payload)
  });
  if (res.ok) { CLOUD_LEVELS[levelNum] = payload; btn.innerText = `✅ Level ${levelNum} staat LIVE!`; }
  else btn.innerText = "❌ Fout bij opslaan";
  setTimeout(() => { btn.innerText = "☁️ Publiceer naar Cloud"; }, 2500);
}

async function submitScoreToCloud(lvl, score, isAce) {
  const name = (document.getElementById("player-name").value || "Speler").trim();
  const entry = { level: lvl, name, score, ace: isAce };
  const local = JSON.parse(localStorage.getItem("hotshot_scores") || "{}");
  if (!local[lvl] || score > local[lvl].score) local[lvl] = entry;
  else if (isAce) local[lvl].ace = true;
  localStorage.setItem("hotshot_scores", JSON.stringify(local));

  if (SUPABASE_URL.includes("supabase.co")) {
    try { await fetch(`${SUPABASE_URL}/rest/v1/scores`, { method: "POST", headers: getHeaders(), body: JSON.stringify(entry) }); }
    catch (e) { console.warn("Score offline:", e); }
  }
  renderLeaderboard(lvl);
}

async function renderLeaderboard(lvl) {
  const listEl = document.getElementById("leaderboard");
  let entries = [];
  if (SUPABASE_URL.includes("supabase.co")) {
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/scores?level=eq.${lvl}&select=name,score,ace&order=score.desc&limit=5`, { headers: getHeaders() });
      if (res.ok) entries = await res.json();
    } catch (e) {}
  } else {
    const local = JSON.parse(localStorage.getItem("hotshot_scores") || "{}")[lvl];
    if (local) entries = [local];
  }
  listEl.innerHTML = entries.length
    ? entries.map((e, i) => `<li><span>${i + 1}. ${e.name} ${e.ace ? "⭐" : ""}</span><strong>${e.score.toLocaleString("nl-NL")}</strong></li>`).join("")
    : "<li><span>Nog geen scores</span><span>-</span></li>";
}

function shareChallenge() {
  const name = document.getElementById("player-name").value || "Ik";
  const url = `${window.location.origin}${window.location.pathname}?lvl=${levelNum}`;
  navigator.clipboard?.writeText(`🎯 ${name} haalde ${score.toLocaleString("nl-NL")} punten${score >= aceTarget ? " (⭐ ACE!)" : ""} op Level ${levelNum} in HotShot Arcade! Verbeter jij dit record? Speel mee: ${url}`);
  const btn = document.getElementById("share-btn");
  btn.innerText = "✅ Gekopieerd voor WhatsApp!";
  setTimeout(() => { btn.innerText = "📲 Daag een vriend uit"; }, 2500);
}
