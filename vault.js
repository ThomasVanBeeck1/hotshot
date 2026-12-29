const BALL_SKINS = [
  { id: "gold", name: "Goud", req: 0, core: "#fde047", mid: "#eab308", edge: "#a16207", trail: "rgba(250, 204, 21, 0.45)" },
  { id: "emerald", name: "Smaragd", req: 4, core: "#bbf7d0", mid: "#22c55e", edge: "#15803d", trail: "rgba(34, 197, 94, 0.45)" },
  { id: "sapphire", name: "Saffier", req: 10, core: "#bae6fd", mid: "#0ea5e9", edge: "#0369a1", trail: "rgba(14, 165, 233, 0.45)" },
  { id: "amethyst", name: "Amethist", req: 18, core: "#f3e8ff", mid: "#a855f7", edge: "#6b21a8", trail: "rgba(168, 85, 247, 0.45)" },
  { id: "nova", name: "Supernova", req: 30, core: "#ffffff", mid: "#f43f5e", edge: "#f59e0b", trail: "rgba(244, 63, 94, 0.5)" }
];

let activeSkin = BALL_SKINS.find(s => s.id === localStorage.getItem("hotshot_skin")) || BALL_SKINS[0];

function openVault() {
  closeModals();
  const stars = getEarnedStars();
  const perks = [
    { req: 5, text: "+1 Startbal" },
    { req: 15, text: "+20% Bredere Emmer" },
    { req: 30, text: "+25% Bankshot Bonus" }
  ].map(p => `${stars >= p.req ? "✅" : "🔒"} ${p.req}⭐: ${p.text}`).join(" • ");

  document.getElementById("vault-stars").innerHTML = `Jouw balans: ⭐ <b>${stars} Sterren</b><br><small style="color:#475569;">${perks}</small>`;
  const box = document.getElementById("skin-list");
  box.innerHTML = "";

  BALL_SKINS.forEach(skin => {
    const unlocked = stars >= skin.req || isAdmin;
    const btn = document.createElement("button");
    btn.className = "av-btn" + (skin.id === activeSkin.id ? " active" : "");
    btn.style.opacity = unlocked ? "1" : "0.55";
    btn.innerHTML = `<div style="width:24px;height:24px;margin:0 auto 4px;border-radius:50%;background:radial-gradient(circle at 30% 30%, ${skin.core}, ${skin.mid}, ${skin.edge});"></div>
      <div style="font-size:12px;font-weight:bold;">${skin.name}</div>
      <div style="font-size:11px;color:#64748b;">${unlocked ? (skin.id === activeSkin.id ? "Actief" : "Kies") : `🔒 ${skin.req} ⭐`}</div>`;
    if (unlocked) {
      btn.onclick = () => { activeSkin = skin; localStorage.setItem("hotshot_skin", skin.id); openVault(); };
    }
    box.appendChild(btn);
  });
  document.getElementById("vault-overlay").classList.remove("hidden");
}
