
const $ = id => document.getElementById(id);
const canvas = $("poster");
const ctx = canvas.getContext("2d");

let uploaded = [];

// =====================================
// 1. BIBLIOTHÈQUE DES MODÈLES
// =====================================

const modeles = [
  { id: "royal", nom: "1. Royal — Culte élégant" },
  { id: "lumiere", nom: "2. Lumière — Design épuré" },
  { id: "impact", nom: "3. Impact — Veillée et prière" },
  { id: "reveil", nom: "4. Réveil — Évangélisation" },
  { id: "excellence", nom: "5. Excellence — Séminaire" },
  { id: "adoration", nom: "6. Adoration — Programme spirituel" }
];

// =====================================
// 2. INSTALLATION DE LA BIBLIOTHÈQUE
// =====================================

function installerBibliotheque() {
  const formulaire = $("posterForm");
  const styles = document.querySelector(".styles");

  if (!formulaire || $("posterTemplate")) return;

  const bloc = document.createElement("div");

  bloc.className = "template-library";

  bloc.style.cssText = `
    display:block;
    width:100%;
    margin:25px 0;
    padding:18px;
    background:#f4f0e8;
    border:2px solid #d4b36b;
    border-radius:12px;
    box-sizing:border-box;
  `;

  bloc.innerHTML = `
    <div style="margin-bottom:15px;">
      <h2 style="margin:0 0 8px;color:#29234d;">
        Bibliothèque de modèles professionnels
      </h2>

      <p style="margin:0;color:#555;">
        Choisissez parmi nos six créations pour votre affiche.
      </p>
    </div>

    <label for="posterTemplate" style="display:block;font-weight:bold;">
      Sélectionner un modèle

      <select id="posterTemplate"
        style="display:block;width:100%;padding:14px;margin-top:10px;border:2px solid #d4b36b;border-radius:8px;background:white;font-size:16px;box-sizing:border-box;">

        ${modeles.map(m =>
          `<option value="${m.id}">${m.nom}</option>`
        ).join("")}

      </select>
    </label>
  `;

  if (styles) {
    styles.insertAdjacentElement("afterend", bloc);
  } else {
    formulaire.appendChild(bloc);
  }

  $("posterTemplate").addEventListener("change", render);
}

// Installer la bibliothèque
installerBibliotheque();

// =====================================
// 3. GESTION DES PHOTOS
// =====================================

$("photos").addEventListener("change", e => {
  uploaded = [...e.target.files].slice(0, 5);

  $("photoNames").textContent = uploaded.length
    ? uploaded.map(f => f.name).join(" • ")
    : "Aucune photo sélectionnée.";

  render();
});

// =====================================
// 4. ACTUALISATION DU FORMULAIRE
// =====================================

$("posterForm").addEventListener("input", render);
$("posterForm").addEventListener("change", render);

$("posterForm").addEventListener("submit", e => {
  e.preventDefault();
  render();
});

$("regenerate").addEventListener("click", render);

// =====================================
// 5. TÉLÉCHARGEMENT DE L'AFFICHE
// =====================================

$("download").addEventListener("click", () => {
  render();

  setTimeout(() => {
    const a = document.createElement("a");

    a.download = "affiche-gospel-connect.png";
    a.href = canvas.toDataURL("image/png");

    a.click();
  }, uploaded.length ? 700 : 50);
});

// =====================================
// 6. RÉCUPÉRATION DES INFORMATIONS
// =====================================

function text(id, fallback = "") {
  return $(id).value.trim() || fallback;
}

function selectedStyle() {
  const selected = document.querySelector(
    'input[name="style"]:checked'
  );

  return selected ? selected.value : "royal";
}

function wrapText(value, maxWidth, font) {
  ctx.font = font;

  const words = value.split(/\s+/);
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

function drawLines(
  lines,
  x,
  y,
  lineHeight,
  font,
  color,
  align = "center"
) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;

  lines.forEach((line, i) => {
    ctx.fillText(line, x, y + i * lineHeight);
  });
}

function roundedRect(x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function formatDate(v) {
  if (!v) return "DATE À CONFIRMER";

  const d = new Date(v + "T00:00:00");

  return d.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  }).toUpperCase();
}

// =====================================
// 7. DÉCORATION DES SIX MODÈLES
// =====================================

function decorerAffiche(modele, t) {
  ctx.save();

  if (modele === "royal") {
    ctx.strokeStyle = t.accent;
    ctx.lineWidth = 5;
    ctx.strokeRect(38, 38, 1004, 1274);

    ctx.lineWidth = 2;
    ctx.strokeRect(55, 55, 970, 1240);

    ctx.fillStyle = t.accent;
    ctx.fillRect(420, 125, 240, 5);
  }

  if (modele === "lumiere") {
    ctx.strokeStyle = t.accent;
    ctx.lineWidth = 3;
    ctx.strokeRect(65, 65, 950, 1220);

    ctx.fillStyle = t.accent;
    ctx.fillRect(100, 120, 180, 8);
  }

  if (modele === "impact") {
    ctx.strokeStyle = t.accent;
    ctx.lineWidth = 5;

    ctx.beginPath();
    ctx.arc(540, 550, 390, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(540, 550, 410, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (modele === "reveil") {
    ctx.fillStyle = t.accent;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(1080, 0);
    ctx.lineTo(1080, 90);
    ctx.lineTo(0, 220);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = t.accent;
    ctx.lineWidth = 6;
    ctx.strokeRect(40, 40, 1000, 1270);
  }

  if (modele === "excellence") {
    ctx.strokeStyle = t.accent;
    ctx.lineWidth = 3;
    ctx.strokeRect(65, 65, 950, 1220);

    ctx.fillStyle = t.accent;
    ctx.fillRect(100, 270, 880, 4);
    ctx.fillRect(100, 305, 880, 2);
  }

  if (modele === "adoration") {
    ctx.strokeStyle = t.accent;
    ctx.lineWidth = 4;

    ctx.beginPath();
    ctx.arc(540, 480, 360, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(540, 480, 380, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = t.accent;
    ctx.beginPath();
    ctx.arc(540, 95, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

// =====================================
// 8. CONSTRUCTION DE L'AFFICHE
// =====================================

function render() {
  const style = selectedStyle();

  const modele = $("posterTemplate")
    ? $("posterTemplate").value
    : "royal";

  const themes = {
    royal: {
      bg: "#17152f",
      accent: "#d4b36b",
      light: "#fff8e8",
      panel: "#29234d",
      overlay: "rgba(12,9,28,.65)"
    },

    light: {
      bg: "#f5f0e6",
      accent: "#9b7841",
      light: "#29243a",
      panel: "#e9dfcd",
      overlay: "rgba(28,22,32,.35)"
    },

    night: {
      bg: "#071d35",
      accent: "#d38a5b",
      light: "#fff8ef",
      panel: "#123c5b",
      overlay: "rgba(3,17,32,.68)"
    }
  };

  const t = themes[style];

  ctx.clearRect(0, 0, 1080, 1350);

  ctx.fillStyle = t.bg;
  ctx.fillRect(0, 0, 1080, 1350);

  const finish = () => {
    decorerAffiche(modele, t);

    const church = text(
      "church",
      "NOM DE VOTRE ÉGLISE"
    ).toUpperCase();

    const category = text(
      "category",
      "CULTE"
    ).toUpperCase();

    const theme = text(
      "theme",
      "VOTRE THÈME ICI"
    ).toUpperCase();

    const preacher = text("preacher");
    const date = formatDate(text("date"));
    const time = text("time", "HEURE À CONFIRMER");
    const place = text("place", "LIEU À PRÉCISER");
    const extra = text("extra");

    ctx.textAlign = "center";

    // Nom de l'église
    ctx.fillStyle = t.accent;
    ctx.font = "bold 27px Arial";
    ctx.fillText(church, 540, 190, 850);

    // Catégorie
    if (modele === "lumiere") {
      ctx.textAlign = "left";
      ctx.font = "bold 29px Arial";
      ctx.fillStyle = t.accent;
      ctx.fillText(category, 110, 260, 850);
    } else {
      ctx.textAlign = "center";
      ctx.font = "bold 29px Arial";
      ctx.fillStyle = t.accent;
      ctx.fillText(category, 540, 260, 850);
    }

    // Position et style du thème
    let themeY = 440;
    let themeFont = "bold 76px Georgia";
    let align = "center";
    let themeX = 540;
    let maxWidth = 850;
    let lineHeight = 92;

    if (modele === "lumiere") {
      themeY = 420;
      themeFont = "bold 75px Georgia";
      align = "left";
      themeX = 110;
      maxWidth = 850;
    }

    if (modele === "impact") {
      themeY = 430;
      themeFont = "bold 88px Georgia";
      lineHeight = 105;
    }

    if (modele === "reveil") {
      themeY = 450;
      themeFont = "bold 85px Arial";
      lineHeight = 100;
    }

    if (modele === "excellence") {
      themeY = 430;
      themeFont = "bold 70px Georgia";
      lineHeight = 88;
    }

    if (modele === "adoration") {
      themeY = 420;
      themeFont = "bold 75px Georgia";
      lineHeight = 92;
    }

    const lignes = wrapText(
      theme,
      maxWidth,
      themeFont
    ).slice(0, 3);

    drawLines(
      lignes,
      themeX,
      themeY,
      lineHeight,
      themeFont,
      t.light,
      align
    );

    let y = themeY + lignes.length * lineHeight + 35;

    // Prédicateur
    if (preacher) {
      ctx.textAlign = "center";
      ctx.fillStyle = t.accent;
      ctx.font = "italic 34px Georgia";
      ctx.fillText("AVEC", 540, y);

      y += 50;

      ctx.fillStyle = t.light;
      ctx.font = "bold 43px Arial";
      ctx.fillText(preacher.toUpperCase(), 540, y, 850);
    }

    // Informations de l'événement
    const boxY = 920;

    roundedRect(
      105,
      boxY,
      870,
      225,
      modele === "lumiere" ? 5 : 22,
      t.panel
    );

    ctx.textAlign = "center";
    ctx.fillStyle = t.accent;
    ctx.font = "bold 29px Arial";
    ctx.fillText(date, 540, boxY + 65, 820);

    ctx.fillStyle = t.light;
    ctx.font = "bold 38px Arial";
    ctx.fillText(time, 540, boxY + 125);

    ctx.font = "27px Arial";
    ctx.fillText(place, 540, boxY + 180, 820);

    // Informations supplémentaires
    if (extra) {
      const lignesExtra = wrapText(
        extra,
        850,
        "23px Arial"
      ).slice(0, 2);

      drawLines(
        lignesExtra,
        540,
        1190,
        32,
        "23px Arial",
        t.light
      );
    }

    // Signature
    ctx.textAlign = "center";
    ctx.fillStyle = t.accent;
    ctx.font = "bold 22px Arial";

    ctx.fillText(
      "VOUS ÊTES LES BIENVENUS",
      540,
      1270
    );

    ctx.fillStyle = t.light;
    ctx.font = "18px Arial";

    ctx.fillText(
      "GOSPEL CONNECT",
      540,
      1300
    );
  };

  // =====================================
  // 9. IMAGE DE FOND FACULTATIVE
  // =====================================

  if (uploaded.length) {
    const img = new Image();
    const url = URL.createObjectURL(uploaded[0]);

    img.onload = () => {
      ctx.save();

      ctx.globalAlpha = 0.42;

      const scale = Math.max(
        1080 / img.width,
        1350 / img.height
      );

      const w = img.width * scale;
      const h = img.height * scale;

      ctx.drawImage(
        img,
        (1080 - w) / 2,
        (1350 - h) / 2,
        w,
        h
      );

      ctx.restore();

      URL.revokeObjectURL(url);

      ctx.fillStyle = t.overlay;
      ctx.fillRect(0, 0, 1080, 1350);

      finish();
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      finish();
    };

    img.src = url;
  } else {
    finish();
  }
}

// =====================================
// 10. AFFICHAGE INITIAL
// =====================================

render();
