
const $ = id => document.getElementById(id);

const canvas = $("poster");
const ctx = canvas.getContext("2d");

let uploaded = [];
let selectedModel = "royal";
let photoImage = null;

const models = [
  {id:"royal",name:"Royal Prestige",desc:"Élégance et prestige",bg:"#17152f",accent:"#d9b66f",light:"#fff8e9",panel:"#29234d"},
  {id:"lumiere",name:"Lumière",desc:"Clair et moderne",bg:"#f4eee3",accent:"#9c7440",light:"#29243a",panel:"#e5dac8"},
  {id:"impact",name:"Impact",desc:"Conférence et prédication",bg:"#071d35",accent:"#df9564",light:"#ffffff",panel:"#123c5b"},
  {id:"reveil",name:"Réveil spirituel",desc:"Veillée et prière",bg:"#350e20",accent:"#f0a06b",light:"#fff4e9",panel:"#641b32"},
  {id:"excellence",name:"Excellence",desc:"Séminaire et convention",bg:"#e9e4da",accent:"#a47c42",light:"#252638",panel:"#d5cbbb"},
  {id:"adoration",name:"Adoration",desc:"Louange et célébration",bg:"#21143d",accent:"#d7a5f2",light:"#fffaff",panel:"#39235c"}
];

function text(id, fallback = "") {
  const el = $(id);
  return el && el.value.trim() ? el.value.trim() : fallback;
}

function wrap(value, maxWidth, font) {
  ctx.font = font;

  const words = String(value).split(/\s+/);
  const lines = [];
  let line = "";

  for (const word of words) {
    const test = line ? line + " " + word : word;

    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }

  if (line) lines.push(line);

  return lines;
}

function write(value, x, y, maxWidth, font, color, lineHeight, align = "center", maxLines = 3) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;

  const lines = wrap(value, maxWidth, font).slice(0, maxLines);

  lines.forEach((line, i) => {
    ctx.fillText(line, x, y + i * lineHeight);
  });

  return lines.length * lineHeight;
}

function rounded(x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function line(x1, y1, x2, y2, color, width = 3) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function circle(x, y, r, color, width = 3) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}

function dateText() {
  const value = text("date");

  if (!value) return "DATE À CONFIRMER";

  const date = new Date(value + "T00:00:00");

  if (Number.isNaN(date.getTime())) return "DATE À CONFIRMER";

  return date.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  }).toUpperCase();
}

function photoZone(model) {
  const h = 570;

  if (photoImage) {
    const scale = Math.max(
      1080 / photoImage.width,
      h / photoImage.height
    );

    const w = photoImage.width * scale;
    const ih = photoImage.height * scale;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, 1080, h);
    ctx.clip();

    ctx.drawImage(
      photoImage,
      (1080 - w) / 2,
      (h - ih) / 2,
      w,
      ih
    );

    ctx.fillStyle = "rgba(8,8,22,.48)";
    ctx.fillRect(0, 0, 1080, h);

    ctx.restore();

  } else {
    ctx.fillStyle = model.panel;
    ctx.fillRect(0, 0, 1080, h);

    circle(540, 275, 190, model.accent, 3);
    circle(540, 275, 220, model.accent, 1);
  }
}

function base(model) {
  ctx.fillStyle = model.bg;
  ctx.fillRect(0, 0, 1080, 1350);
}

function churchName(model, y = 95) {
  write(
    text("church", "NOM DE VOTRE ÉGLISE").toUpperCase(),
    540,
    y,
    900,
    "bold 29px Arial",
    model.accent,
    38
  );
}

function details(model, y) {
  rounded(90, y, 900, 210, 22, model.panel);

  write(
    dateText(),
    540,
    y + 62,
    820,
    "bold 29px Arial",
    model.accent,
    36
  );

  write(
    text("time", "HEURE À CONFIRMER"),
    540,
    y + 120,
    820,
    "bold 36px Arial",
    model.light,
    42
  );

  write(
    text("place", "LIEU À PRÉCISER").toUpperCase(),
    540,
    y + 172,
    820,
    "24px Arial",
    model.light,
    30
  );
}

function footer(model) {
  write(
    "VOUS ÊTES LES BIENVENUS",
    540,
    1270,
    900,
    "bold 25px Arial",
    model.accent,
    30
  );

  write(
    "PARTAGEZ CETTE INVITATION",
    540,
    1310,
    900,
    "18px Arial",
    model.light,
    24
  );
}

function titleBlock(model, y = 680) {
  write(
    text("category", "CULTE").toUpperCase(),
    540,
    y,
    900,
    "bold 27px Arial",
    model.accent,
    34
  );

  line(420, y + 25, 660, y + 25, model.accent, 4);

  const h = write(
    text("theme", "VOTRE THÈME ICI").toUpperCase(),
    540,
    y + 105,
    900,
    "bold 68px Georgia",
    model.light,
    82
  );

  return y + 105 + h;
}

function preacher(model, y) {
  if (!text("preacher")) return y;

  write(
    "AVEC",
    540,
    y + 25,
    800,
    "italic 27px Georgia",
    model.accent,
    34
  );

  return y + 78 + write(
    text("preacher").toUpperCase(),
    540,
    y + 75,
    850,
    "bold 36px Arial",
    model.light,
    44
  );
}

function extra(model, y) {
  if (text("extra")) {
    write(
      text("extra"),
      540,
      y,
      850,
      "22px Arial",
      model.light,
      30,
      "center",
      2
    );
  }
}

function royal(m) {
  base(m);
  photoZone(m);

  ctx.strokeStyle = m.accent;
  ctx.lineWidth = 5;
  ctx.strokeRect(35, 35, 1010, 1280);
  ctx.strokeRect(53, 53, 974, 1244);

  churchName(m, 105);

  const y = titleBlock(m, 650);
  const p = preacher(m, y + 15);

  details(m, Math.min(950, Math.max(850, p + 20)));
  extra(m, 1200);
  footer(m);
}

function lumiere(m) {
  base(m);

  ctx.fillStyle = m.panel;
  ctx.fillRect(0, 0, 1080, 520);

  if (photoImage) photoZone(m);

  ctx.fillStyle = m.accent;
  ctx.fillRect(70, 570, 12, 570);

  churchName(m, 100);

  write(
    "RENCONTRE",
    150,
    640,
    800,
    "bold 24px Arial",
    m.accent,
    30,
    "left"
  );

  const h = write(
    text("theme", "VOTRE THÈME ICI").toUpperCase(),
    150,
    745,
    820,
    "bold 66px Georgia",
    m.light,
    82,
    "left"
  );

  const y = preacher(m, 760 + h);

  details(m, Math.min(950, Math.max(850, y + 10)));
  extra(m, 1200);
  footer(m);
}

function impact(m) {
  base(m);
  photoZone(m);

  circle(540, 260, 210, m.accent, 5);
  circle(540, 260, 230, m.accent, 2);

  churchName(m, 100);

  ctx.fillStyle = m.accent;
  ctx.fillRect(0, 570, 1080, 12);

  const y = titleBlock(m, 675);
  const p = preacher(m, y + 15);

  details(m, Math.min(950, Math.max(850, p + 20)));
  extra(m, 1200);
  footer(m);
}

function reveil(m) {
  base(m);
  photoZone(m);

  ctx.fillStyle = m.accent;
  ctx.beginPath();
  ctx.moveTo(0, 510);
  ctx.lineTo(1080, 440);
  ctx.lineTo(1080, 570);
  ctx.lineTo(0, 640);
  ctx.fill();

  churchName(m, 100);

  write(
    "UN TEMPS DE",
    540,
    670,
    900,
    "bold 25px Arial",
    m.accent,
    30
  );

  const h = write(
    text("theme", "VOTRE THÈME ICI").toUpperCase(),
    540,
    770,
    900,
    "bold 70px Georgia",
    m.light,
    84
  );

  const p = preacher(m, 790 + h);

  details(m, Math.min(950, Math.max(850, p + 10)));
  extra(m, 1200);
  footer(m);
}

function excellence(m) {
  base(m);

  ctx.fillStyle = m.panel;
  ctx.fillRect(0, 0, 1080, 480);

  if (photoImage) photoZone(m);

  ctx.fillStyle = m.accent;
  ctx.fillRect(0, 480, 1080, 12);

  churchName(m, 95);

  write(
    "ÉDITION SPÉCIALE",
    540,
    600,
    900,
    "bold 25px Arial",
    m.accent,
    32
  );

  const h = write(
    text("theme", "VOTRE THÈME ICI").toUpperCase(),
    540,
    700,
    900,
    "bold 64px Georgia",
    m.light,
    78
  );

  const p = preacher(m, 720 + h);

  details(m, Math.min(950, Math.max(850, p + 15)));
  extra(m, 1200);
  footer(m);
}

function adoration(m) {
  base(m);
  photoZone(m);

  for (let i = 0; i < 5; i++) {
    circle(540, 275, 100 + i * 45, m.accent, 2);
  }

  churchName(m, 100);

  write(
    "LOUANGE • ADORATION • PRIÈRE",
    540,
    625,
    900,
    "bold 23px Arial",
    m.accent,
    30
  );

  const h = write(
    text("theme", "VOTRE THÈME ICI").toUpperCase(),
    540,
    735,
    900,
    "bold 67px Georgia",
    m.light,
    82
  );

  const p = preacher(m, 755 + h);

  details(m, Math.min(950, Math.max(850, p + 15)));
  extra(m, 1200);
  footer(m);
}

const renderers = {
  royal,
  lumiere,
  impact,
  reveil,
  excellence,
  adoration
};

function render() {
  const model = models.find(m => m.id === selectedModel) || models[0];

  ctx.clearRect(0, 0, 1080, 1350);
  renderers[model.id](model);
}

function radioForModel(modelId) {
  if (modelId === "lumiere" || modelId === "excellence") {
    return "light";
  }

  if (modelId === "impact" || modelId === "reveil") {
    return "night";
  }

  return "royal";
}

function updateGallerySelection() {
  document.querySelectorAll("#modelGallery button").forEach(button => {
    const active = button.dataset.model === selectedModel;

    button.style.borderColor = active ? "#b28a49" : "#ddd";
    button.style.background = active ? "#fff8e9" : "#fff";
  });
}

function selectModel(modelId) {
  if (!renderers[modelId]) return;

  selectedModel = modelId;

  const radio = document.querySelector(
    `input[name="style"][value="${radioForModel(modelId)}"]`
  );

  if (radio) radio.checked = true;

  updateGallerySelection();
  render();
}

function buildGallery() {
  const styles = document.querySelector(".styles");

  if (!styles || $("modelGallery")) return;

  const heading = document.createElement("div");
  heading.style.cssText =
    "margin:22px 0 10px;color:#24334a;font-size:12px;font-weight:800;";

  heading.textContent = "EXPLORER LES 6 MODÈLES";

  const description = document.createElement("p");
  description.style.cssText =
    "margin:0 0 12px;color:#7c8492;font-size:11px;";

  description.textContent =
    "Touchez un modèle pour l'appliquer à votre affiche.";

  const gallery = document.createElement("div");
  gallery.id = "modelGallery";

  gallery.style.cssText =
    "display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:12px 0 22px;";

  models.forEach(model => {
    const button = document.createElement("button");

    button.type = "button";
    button.dataset.model = model.id;

    button.style.cssText =
      "border:2px solid #ddd;border-radius:12px;padding:9px;background:#fff;text-align:left;color:#222;cursor:pointer;min-width:0;";

    const preview = document.createElement("div");

    preview.style.cssText =
      `height:105px;border-radius:7px;background:linear-gradient(160deg,${model.panel},${model.bg});display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;`;

    const ring = document.createElement("span");

    ring.style.cssText =
      `width:62px;height:62px;border:2px solid ${model.accent};border-radius:50%;display:block;opacity:.9;`;

    preview.appendChild(ring);

    const label = document.createElement("strong");

    label.textContent = model.name;
    label.style.cssText =
      "display:block;margin-top:8px;font-size:13px;";

    const desc = document.createElement("small");

    desc.textContent = model.desc;
    desc.style.cssText =
      "display:block;margin-top:3px;color:#666;font-size:10px;";

    button.append(preview, label, desc);

    button.addEventListener("click", () => {
      selectModel(model.id);
    });

    gallery.appendChild(button);
  });

  styles.insertAdjacentElement("afterend", heading);
  heading.insertAdjacentElement("afterend", description);
  description.insertAdjacentElement("afterend", gallery);

  updateGallerySelection();
}

$("photos").addEventListener("change", event => {
  uploaded = [...event.target.files].slice(0, 5);

  $("photoNames").textContent = uploaded.length
    ? uploaded.map(file => file.name).join(" • ")
    : "Aucune photo sélectionnée.";

  const firstPhoto = uploaded[0];

  if (!firstPhoto) {
    photoImage = null;
    render();
    return;
  }

  if (!firstPhoto.type.startsWith("image/")) {
    photoImage = null;
    $("photoNames").textContent = "Veuillez sélectionner une image valide.";
    render();
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    const img = new Image();

    img.onload = () => {
      photoImage = img;
      render();
    };

    img.onerror = () => {
      photoImage = null;
      $("photoNames").textContent = "Impossible de lire cette image.";
      render();
    };

    img.src = reader.result;
  };

  reader.onerror = () => {
    photoImage = null;
    $("photoNames").textContent = "Erreur lors du chargement de la photo.";
    render();
  };

  reader.readAsDataURL(firstPhoto);
});

$("posterForm").addEventListener("input", event => {
  if (event.target.id !== "photos") render();
});

$("posterForm").addEventListener("change", event => {
  if (event.target.name === "style") {
    const value = event.target.value;

    if (value === "light") {
      selectModel("lumiere");
    } else if (value === "night") {
      selectModel("impact");
    } else {
      selectModel("royal");
    }
  }
});

$("posterForm").addEventListener("submit", event => {
  event.preventDefault();
  render();
});

$("regenerate").addEventListener("click", render);

$("download").addEventListener("click", () => {
  render();

  const link = document.createElement("a");

  link.download = "gospel-connect-affiche.png";
  link.href = canvas.toDataURL("image/png");

  link.click();
});

buildGallery();
render();
