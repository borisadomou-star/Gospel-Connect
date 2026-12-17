
const $ = id => document.getElementById(id);
const canvas = $("poster");
const ctx = canvas.getContext("2d");

canvas.width = 1080;
canvas.height = 1350;

let uploaded = [];
let renderVersion = 0;

const modeles = [
  { id: "royal", nom: "Prestige", detail: "Culte et célébration" },
  { id: "lumiere", nom: "Éditorial", detail: "Enseignement et conférence" },
  { id: "impact", nom: "Cinématique", detail: "Veillée et prière" },
  { id: "reveil", nom: "Réveil", detail: "Évangélisation" },
  { id: "excellence", nom: "Excellence", detail: "Séminaire et formation" },
  { id: "adoration", nom: "Atmosphère", detail: "Louange et adoration" }
];

const stylesParModele = {
  royal: "royal",
  lumiere: "light",
  impact: "night",
  reveil: "night",
  excellence: "light",
  adoration: "royal"
};

const palettes = {
  royal: {
    bg: "#11152c",
    accent: "#d8b66c",
    text: "#fff9ed",
    panel: "#222743",
    overlay: "rgba(8,12,30,.76)"
  },
  lumiere: {
    bg: "#f3eee4",
    accent: "#a47c42",
    text: "#282638",
    panel: "#e8decd",
    overlay: "rgba(24,20,28,.35)"
  },
  impact: {
    bg: "#071a31",
    accent: "#e0a16c",
    text: "#ffffff",
    panel: "#102e4a",
    overlay: "rgba(3,12,27,.72)"
  },
  reveil: {
    bg: "#27121d",
    accent: "#f1bd52",
    text: "#fff8ec",
    panel: "#481d2b",
    overlay: "rgba(34,8,18,.68)"
  },
  excellence: {
    bg: "#f0e9dc",
    accent: "#96713d",
    text: "#282536",
    panel: "#e4d8c3",
    overlay: "rgba(35,26,18,.30)"
  },
  adoration: {
    bg: "#211936",
    accent: "#d6b5ee",
    text: "#fffaff",
    panel: "#38264e",
    overlay: "rgba(20,10,36,.70)"
  }
};

// OUTILS GRAPHIQUES

function text(id, fallback = "") {
  const el = $(id);
  return el ? el.value.trim() || fallback : fallback;
}

function selectedStyle() {
  const selected = document.querySelector(
    'input[name="style"]:checked'
  );
  return selected ? selected.value : "royal";
}

function wrapText(value, maxWidth, font) {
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

function drawText(value, x, y, options = {}) {
  const {
    size = 32,
    color = "#ffffff",
    weight = "normal",
    font = "Arial",
    align = "center",
    maxWidth = 900,
    lineHeight = size * 1.18,
    italic = false,
    spacing = 0
  } = options;

  if (!value) return y;

  const fontStyle = italic ? "italic " : "";
  const fontValue = `${fontStyle}${weight} ${size}px ${font}`;

  const lines = wrapText(value, maxWidth, fontValue);

  ctx.save();
  ctx.font = fontValue;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";

  lines.forEach((line, index) => {
    if (spacing) {
      const chars = [...line];
      const total = chars.reduce(
        (sum, char) => sum + ctx.measureText(char).width,
        0
      ) + spacing * (chars.length - 1);

      let startX = x;

      if (align === "center") startX -= total / 2;
      if (align === "right") startX -= total;

      chars.forEach(char => {
        ctx.fillText(char, startX, y + index * lineHeight);
        startX += ctx.measureText(char).width + spacing;
      });
    } else {
      ctx.fillText(line, x, y + index * lineHeight);
    }
  });

  ctx.restore();
  return y + lines.length * lineHeight;
}

function rect(x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function line(x1, y1, x2, y2, color, width = 2) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

function circle(x, y, radius, color, width = 3) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function gradient(x, y, w, h, colors) {
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  colors.forEach((color, i) => {
    g.addColorStop(i / (colors.length - 1), color);
  });
  rect(x, y, w, h, g);
}

function formatDate(value) {
  if (!value) return "DATE À CONFIRMER";

  const date = new Date(value + "T00:00:00");

  return date.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  }).toUpperCase();
}

function infos() {
  return {
    church: text("church", "NOM DE VOTRE ÉGLISE").toUpperCase(),
    category: text("category", "CULTE").toUpperCase(),
    theme: text("theme", "VOTRE THÈME ICI").toUpperCase(),
    preacher: text("preacher"),
    date: formatDate(text("date")),
    time: text("time", "HEURE À CONFIRMER").toUpperCase(),
    place: text("place", "LIEU À PRÉCISER").toUpperCase(),
    extra: text("extra")
  };
}

function drawPhotoBackground(img, palette, opacity = 1) {
  if (!img) return;

  const scale = Math.max(
    1080 / img.width,
    1350 / img.height
  );

  const w = img.width * scale;
  const h = img.height * scale;

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.drawImage(img, (1080 - w) / 2, (1350 - h) / 2, w, h);
  ctx.restore();

  rect(0, 0, 1080, 1350, palette.overlay);
}

function drawChurchName(info, color, y = 95) {
  drawText(info.church, 540, y, {
    size: 25,
    color,
    weight: "bold",
    spacing: 3,
    maxWidth: 900
  });
}

function drawEventInfo(info, palette, y, compact = false) {
  const height = compact ? 175 : 205;

  rect(90, y, 900, height, palette.panel);
  rect(90, y, 8, height, palette.accent);

  drawText(info.date, 540, y + 55, {
    size: compact ? 24 : 27,
    color: palette.accent,
    weight: "bold",
    maxWidth: 830
  });

  drawText(info.time, 540, y + 110, {
    size: compact ? 32 : 38,
    color: palette.text,
    weight: "bold"
  });

  drawText(info.place, 540, y + 155, {
    size: 23,
    color: palette.text,
    maxWidth: 820
  });
}

function drawPreacher(info, palette, y) {
  if (!info.preacher) return;

  drawText("AVEC", 540, y, {
    size: 19,
    color: palette.accent,
    weight: "bold",
    spacing: 4
  });

  drawText(info.preacher.toUpperCase(), 540, y + 52, {
    size: 37,
    color: palette.text,
    weight: "bold",
    maxWidth: 850
  });
}

function drawFooter(palette, y = 1290) {
  drawText("VOUS ÊTES LES BIENVENUS", 540, y, {
    size: 20,
    color: palette.accent,
    weight: "bold",
    spacing: 2
  });

  drawText("GOSPEL CONNECT", 540, y + 35, {
    size: 15,
    color: palette.text,
    spacing: 4
  });
}

// MODÈLE 1 : PRESTIGE

function modeleRoyal(info, p) {
  gradient(0, 0, 1080, 1350, [
    "#101329",
    "#22213c",
    "#101329"
  ]);

  rect(0, 0, 1080, 15, p.accent);
  rect(45, 45, 990, 1260, "rgba(0,0,0,0)");

  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 2;
  ctx.strokeRect(45, 45, 990, 1260);

  ctx.strokeRect(62, 62, 956, 1226);

  circle(540, 350, 220, "rgba(216,182,108,.35)", 2);

  drawChurchName(info, p.accent, 135);

  drawText(info.category, 540, 260, {
    size: 27,
    color: p.accent,
    weight: "bold",
    spacing: 5
  });

  line(370, 300, 710, 300, p.accent, 3);

  drawText(info.theme, 540, 455, {
    size: 83,
    color: p.text,
    weight: "bold",
    font: "Georgia",
    maxWidth: 830,
    lineHeight: 100
  });

  drawPreacher(info, p, 730);
  drawEventInfo(info, p, 955, true);

  drawFooter(p, 1235);
}

// MODÈLE 2 : ÉDITORIAL

function modeleLumiere(info, p) {
  rect(0, 0, 1080, 1350, "#f3eee4");
  rect(0, 0, 24, 1350, p.accent);

  rect(85, 100, 170, 9, p.accent);

  drawText(info.church, 95, 165, {
    size: 24,
    color: "#4b443a",
    weight: "bold",
    align: "left",
    spacing: 2,
    maxWidth: 880
  });

  drawText(info.category, 95, 310, {
    size: 24,
    color: p.accent,
    weight: "bold",
    align: "left",
    spacing: 4
  });

  drawText(info.theme, 95, 470, {
    size: 82,
    color: "#242237",
    weight: "bold",
    font: "Georgia",
    align: "left",
    maxWidth: 850,
    lineHeight: 96
  });

  line(95, 720, 450, 720, p.accent, 5);

  if (info.preacher) {
    drawText("ORATEUR / INVITÉ", 95, 800, {
      size: 18,
      color: p.accent,
      weight: "bold",
      align: "left",
      spacing: 2
    });

    drawText(info.preacher.toUpperCase(), 95, 855, {
      size: 37,
      color: "#242237",
      weight: "bold",
      align: "left",
      maxWidth: 850
    });
  }

  rect(75, 940, 930, 250, "#e5dac8");

  drawText(info.date, 115, 1010, {
    size: 25,
    color: "#51402b",
    weight: "bold",
    align: "left",
    maxWidth: 850
  });

  drawText(info.time, 115, 1080, {
    size: 40,
    color: "#242237",
    weight: "bold",
    align: "left"
  });

  drawText(info.place, 115, 1140, {
    size: 24,
    color: "#51402b",
    align: "left",
    maxWidth: 850
  });

  drawText("GOSPEL CONNECT  •  VOUS ÊTES LES BIENVENUS", 540, 1275, {
    size: 17,
    color: p.accent,
    weight: "bold",
    spacing: 1
  });
}

// MODÈLE 3 : CINÉMATIQUE

function modeleImpact(info, p) {
  gradient(0, 0, 1080, 1350, [
    "#061426",
    "#123553",
    "#061426"
  ]);

  circle(540, 380, 350, "rgba(224,161,108,.35)", 3);
  circle(540, 380, 325, "rgba(224,161,108,.25)", 2);

  rect(0, 0, 1080, 12, p.accent);

  drawChurchName(info, p.text, 100);

  drawText("UNE RENCONTRE", 540, 255, {
    size: 23,
    color: p.accent,
    weight: "bold",
    spacing: 5
  });

  drawText(info.category, 540, 330, {
    size: 29,
    color: p.text,
    weight: "bold",
    spacing: 3
  });

  drawText(info.theme, 540, 520, {
    size: 91,
    color: p.text,
    weight: "bold",
    font: "Georgia",
    maxWidth: 880,
    lineHeight: 105
  });

  rect(130, 750, 820, 6, p.accent);

  drawPreacher(info, p, 850);

  drawEventInfo(info, p, 1020, true);

  drawFooter(p, 1270);
}

// MODÈLE 4 : RÉVEIL

function modeleReveil(info, p) {
  gradient(0, 0, 1080, 1350, [
    "#27101c",
    "#552132",
    "#1a101d"
  ]);

  ctx.save();
  ctx.fillStyle = "#a63b36";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(1080, 0);
  ctx.lineTo(1080, 170);
  ctx.lineTo(0, 330);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  rect(0, 15, 1080, 8, p.accent);

  drawChurchName(info, p.text, 105);

  drawText("LE MOMENT EST VENU", 85, 350, {
    size: 22,
    color: p.accent,
    weight: "bold",
    align: "left",
    spacing: 3
  });

  drawText(info.category, 85, 420, {
    size: 34,
    color: p.text,
    weight: "bold",
    align: "left"
  });

  drawText(info.theme, 85, 610, {
    size: 93,
    color: p.text,
    weight: "bold",
    font: "Arial",
    align: "left",
    maxWidth: 900,
    lineHeight: 105
  });

  rect(85, 760, 250, 8, p.accent);

  drawPreacher(info, p, 850);

  drawEventInfo(info, p, 1010, true);

  drawFooter(p, 1265);
}

// MODÈLE 5 : EXCELLENCE

function modeleExcellence(info, p) {
  rect(0, 0, 1080, 1350, "#eee7d9");

  rect(0, 0, 1080, 350, "#27263b");
  rect(80, 75, 120, 7, p.accent);

  drawText(info.church, 85, 145, {
    size: 23,
    color: "#ffffff",
    weight: "bold",
    align: "left",
    spacing: 2,
    maxWidth: 900
  });

  drawText(info.category, 85, 260, {
    size: 24,
    color: p.accent,
    weight: "bold",
    align: "left",
    spacing: 4
  });

  drawText(info.theme, 85, 520, {
    size: 78,
    color: "#282638",
    weight: "bold",
    font: "Georgia",
    align: "left",
    maxWidth: 900,
    lineHeight: 95
  });

  line(85, 710, 995, 710, p.accent, 3);

  if (info.preacher) {
    drawText("INTERVENANT", 85, 795, {
      size: 18,
      color: p.accent,
      weight: "bold",
      align: "left",
      spacing: 2
    });

    drawText(info.preacher.toUpperCase(), 85, 850, {
      size: 35,
      color: "#282638",
      weight: "bold",
      align: "left",
      maxWidth: 900
    });
  }

  rect(75, 930, 930, 240, "#dfd2bc");

  drawText(info.date, 115, 995, {
    size: 25,
    color: "#56452f",
    weight: "bold",
    align: "left",
    maxWidth: 850
  });

  drawText(info.time, 115, 1065, {
    size: 40,
    color: "#282638",
    weight: "bold",
    align: "left"
  });

  drawText(info.place, 115, 1125, {
    size: 23,
    color: "#56452f",
    align: "left",
    maxWidth: 850
  });

  drawText("GOSPEL CONNECT", 540, 1270, {
    size: 20,
    color: p.accent,
    weight: "bold",
    spacing: 4
  });
}

// MODÈLE 6 : ATMOSPHÈRE

function modeleAdoration(info, p) {
  gradient(0, 0, 1080, 1350, [
    "#171127",
    "#46305c",
    "#1c1530"
  ]);

  circle(540, 420, 330, "rgba(214,181,238,.30)", 3);
  circle(540, 420, 295, "rgba(214,181,238,.20)", 2);

  for (let i = 0; i < 18; i++) {
    const x = 70 + i * 56;
    circle(x, 170 + (i % 3) * 20, 3, "rgba(255,255,255,.55)", 2);
  }

  drawChurchName(info, p.text, 100);

  drawText("LOUANGE  •  ADORATION", 540, 265, {
    size: 22,
    color: p.accent,
    weight: "bold",
    spacing: 4
  });

  drawText(info.theme, 540, 480, {
    size: 84,
    color: p.text,
    weight: "bold",
    font: "Georgia",
    maxWidth: 880,
    lineHeight: 100
  });

  drawText(info.category, 540, 700, {
    size: 28,
    color: p.accent,
    weight: "bold",
    spacing: 3
  });

  drawPreacher(info, p, 820);

  drawEventInfo(info, p, 1010, true);

  drawFooter(p, 1265);
}

// BIBLIOTHÈQUE DE MODÈLES

function installerBibliotheque() {
  const formulaire = $("posterForm");
  const styles = document.querySelector(".styles");

  if (!formulaire || $("posterTemplate")) return;

  const bloc = document.createElement("section");

  bloc.style.cssText = `
    width:100%;
    margin:28px 0;
    padding:18px;
    box-sizing:border-box;
    background:#151629;
    border:1px solid #333653;
    border-radius:18px;
    color:white;
  `;

  bloc.innerHTML = `
    <div style="margin-bottom:18px">
      <div style="
        font-size:11px;
        letter-spacing:3px;
        color:#d8b66c;
        font-weight:bold;
        margin-bottom:8px
      ">GOSPEL CONNECT STUDIO</div>

      <h2 style="
        margin:0 0 7px;
        font-size:21px;
        color:white
      ">Collections créatives</h2>

      <p style="
        margin:0;
        font-size:13px;
        line-height:1.6;
        color:#b9bbcd
      ">Choisissez une direction artistique pour votre affiche.</p>
    </div>

    <select id="posterTemplate"
      style="position:absolute;width:1px;height:1px;opacity:0">
      ${modeles.map(m =>
        `<option value="${m.id}">${m.nom}</option>`
      ).join("")}
    </select>

    <div id="templateGallery"
      style="
        display:grid;
        grid-template-columns:repeat(2,minmax(0,1fr));
        gap:12px
      ">
    </div>
  `;

  if (styles) {
    styles.insertAdjacentElement("afterend", bloc);
  } else {
    formulaire.appendChild(bloc);
  }

  const gallery = $("templateGallery");
  const select = $("posterTemplate");

  const apercus = {
    royal: {
      bg: "linear-gradient(145deg,#101329,#36304d)",
      accent: "#d8b66c",
      title: "CULTE",
      main: "LA PUISSANCE DE LA FOI",
      tag: "PRESTIGE"
    },
    lumiere: {
      bg: "#f3eee4",
      accent: "#a47c42",
      title: "RENCONTRE",
      main: "UN NOUVEAU DÉPART",
      tag: "ÉDITORIAL"
    },
    impact: {
      bg: "linear-gradient(145deg,#061426,#17466a)",
      accent: "#e0a16c",
      title: "VEILLÉE",
      main: "UNE NUIT DE PRIÈRE",
      tag: "CINÉMATIQUE"
    },
    reveil: {
      bg: "linear-gradient(145deg,#27101c,#783044)",
      accent: "#f1bd52",
      title: "RÉVEIL",
      main: "JÉSUS-CHRIST SAUVE",
      tag: "IMPACT"
    },
    excellence: {
      bg: "#eee7d9",
      accent: "#96713d",
      title: "SÉMINAIRE",
      main: "GRANDIR DANS LA FOI",
      tag: "EXCELLENCE"
    },
    adoration: {
      bg: "linear-gradient(145deg,#171127,#59416c)",
      accent: "#d6b5ee",
      title: "ADORATION",
      main: "ÉLEVONS NOS VOIX",
      tag: "ATMOSPHÈRE"
    }
  };

  modeles.forEach(modele => {
    const a = apercus[modele.id];
    const button = document.createElement("button");

    button.type = "button";
    button.dataset.modele = modele.id;
    button.setAttribute("aria-pressed", "false");

    button.style.cssText = `
      border:2px solid #373950;
      border-radius:13px;
      padding:8px;
      background:#202239;
      color:white;
      text-align:left;
      min-width:0;
      cursor:pointer;
    `;

    button.innerHTML = `
      <div style="
        aspect-ratio:4/5;
        background:${a.bg};
        color:${modele.id === "lumiere" || modele.id === "excellence" ? "#282638" : "#fff"};
        position:relative;
        overflow:hidden;
        display:flex;
        flex-direction:column;
        justify-content:space-around;
        align-items:center;
        text-align:center;
        padding:10px;
        box-sizing:border-box;
        border:1px solid ${a.accent}
      ">
        <div style="
          position:absolute;
          inset:8px;
          border:1px solid ${a.accent};
          opacity:.65
        "></div>

        <div style="
          z-index:1;
          font-size:8px;
          letter-spacing:2px;
          color:${a.accent};
          font-weight:bold
        ">GOSPEL CONNECT</div>

        <div style="
          z-index:1;
          font-size:10px;
          color:${a.accent};
          letter-spacing:2px;
          font-weight:bold
        ">${a.title}</div>

        <div style="
          z-index:1;
          font-family:Georgia,serif;
          font-size:clamp(15px,4vw,22px);
          line-height:1.15;
          font-weight:bold;
          padding:5px
        ">${a.main}</div>

        <div style="
          z-index:1;
          padding:6px 10px;
          background:${a.accent};
          color:#17152d;
          font-size:8px;
          font-weight:bold;
          letter-spacing:1px
        ">DATE • HEURE</div>
      </div>

      <div style="padding:10px 3px 3px">
        <div style="
          font-size:13px;
          font-weight:bold;
          color:white
        ">${modele.nom}</div>

        <div style="
          font-size:10px;
          color:#b9bbcd;
          margin-top:4px
        ">${modele.detail}</div>

        <div class="template-status" style="
          font-size:10px;
          color:#d8b66c;
          margin-top:8px
        ">Toucher pour sélectionner</div>
      </div>
    `;

    button.addEventListener("click", () => {
      select.value = modele.id;

      const radio = document.querySelector(
        `input[name="style"][value="${stylesParModele[modele.id]}"]`
      );

      if (radio) radio.checked = true;

      actualiserSelection();
      render();
    });

    gallery.appendChild(button);
  });

  function actualiserSelection() {
    gallery.querySelectorAll("button").forEach(button => {
      const actif = button.dataset.modele === select.value;

      button.style.borderColor = actif ? "#d8b66c" : "#373950";
      button.style.background = actif ? "#30304a" : "#202239";
      button.style.boxShadow = actif ? "0 0 0 2px #d8b66c" : "none";

      button.setAttribute("aria-pressed", String(actif));

      const status = button.querySelector(".template-status");

      if (status) {
        status.textContent = actif
          ? "✓ Modèle sélectionné"
          : "Toucher pour sélectionner";
      }
    });
  }

  select.addEventListener("change", () => {
    const radio = document.querySelector(
      `input[name="style"][value="${stylesParModele[select.value]}"]`
    );

    if (radio) radio.checked = true;

    actualiserSelection();
    render();
  });

  actualiserSelection();
}

// CHARGEMENT DES PHOTOS

if ($("photos")) {
  $("photos").addEventListener("change", event => {
    uploaded = [...event.target.files].slice(0, 5);

    if ($("photoNames")) {
      $("photoNames").textContent = uploaded.length
        ? uploaded.map(file => file.name).join(" • ")
        : "Aucune photo sélectionnée.";
    }

 
