const THEME_BACKGROUNDS = [
  "weide.jpg", // Thema 1 (Level 1-10): vul hier eventueel "weide.jpg" in
  "", // Thema 2 (Level 11-20): vul hier eventueel "glijbaan.jpg" in
  ""  // Thema 3 (Level 21-30): vul hier eventueel "koraal.jpg" in
];

const THEME_IMAGES = THEME_BACKGROUNDS.map(src => {
  if (!src) return null;
  const img = new Image();
  img.src = src;
  return img;
});
