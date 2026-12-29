const IMAGE_SOURCES = {
  background: "weide.jpg", // Bijv. "weide.jpg"
  ball: "",       // Bijv. "gouden_bal.png"
  bucket: "",     // Bijv. "emmer.png"
  pegOrange: ""   // Bijv. "zon_peg.png"
};

const IMAGES = {};
for (let key in IMAGE_SOURCES) {
  if (IMAGE_SOURCES[key]) {
    const img = new Image();
    img.src = IMAGE_SOURCES[key];
    IMAGES[key] = img;
  }
}
