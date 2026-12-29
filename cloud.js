// Vul hier jouw gegevens uit Supabase (Project Settings > API) in:
const SUPABASE_URL = "https://dhgynjudcnvhttkggtdg.supabase.co";
const SUPABASE_KEY = "sb_publishable_xOeOh4z073jAaQT5XTki0w_ipk1Aw3h-3Zka";

function getHeaders() {
  return {
    "apikey": SUPABASE_KEY,
    "Authorization": `Bearer ${SUPABASE_KEY}`,
    "Content-Type": "application/json"
  };
}

async function submitScoreToCloud(lvl, score, isAce) {
  const name = (document.getElementById("player-name").value || "Speler").trim();
  const entry = { level: lvl, name, score, ace: isAce };

  // 1. Lokaal opslaan voor level-ontgrendeling
  const local = JSON.parse(localStorage.getItem("hotshot_scores") || "{}");
  if (!local[lvl] || score > local[lvl].score) local[lvl] = entry;
  else if (isAce) local[lvl].ace = true;
  localStorage.setItem("hotshot_scores", JSON.stringify(local));

  // 2. Online opslaan in Supabase
  if (SUPABASE_URL.includes("supabase.co")) {
    try {
      await fetch(`${SUPABASE_URL}/rest/v1/scores`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(entry)
      });
    } catch (e) { console.warn("Supabase fout:", e); }
  }
  renderLeaderboard(lvl);
}

async function renderLeaderboard(lvl) {
  const listEl = document.getElementById("leaderboard");
  let entries = [];

  if (SUPABASE_URL.includes("supabase.co")) {
    try {
      // Haalt direct de top 5 van dit level op, gesorteerd op hoogste score
      const url = `${SUPABASE_URL}/rest/v1/scores?level=eq.${lvl}&select=name,score,ace&order=score.desc&limit=5`;
      const res = await fetch(url, { headers: getHeaders() });
      if (res.ok) entries = await res.json();
    } catch (e) { console.warn("Kan Supabase scores niet laden"); }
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
  const text = `🎯 ${name} haalde ${score.toLocaleString("nl-NL")} punten${score >= aceTarget ? " (⭐ ACE!)" : ""} op Level ${levelNum} in HotShot Arcade! Verbeter jij dit record? Speel mee: ${url}`;

  navigator.clipboard?.writeText(text);
  const btn = document.getElementById("share-btn");
  btn.innerText = "✅ Gekopieerd voor WhatsApp!";
  setTimeout(() => { btn.innerText = "📲 Daag een vriend uit"; }, 2500);
}
