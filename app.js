
const $ = id => document.getElementById(id);
const canvas = $("poster");
const ctx = canvas.getContext("2d");

let uploaded = [];

const modeles = [
  { id: "royal", nom: "1. Royal — Culte élégant" },
  { id: "lumiere", nom: "2. Lumière — Design épuré" },
  { id: "impact", nom: "3. Impact — Veillée et prière" },
  { id: "reveil", nom: "4. Réveil — Évangélisation" },
  { id: "excellence", nom: "5. Excellence — Séminaire" },
  { id: "adoration", nom: "6. Adoration — Programme spirituel" }
];

const stylesParModele = {
  royal: "royal",
  lumiere: "light",
  impact: "night",
  reveil: "night",
  excellence: "light",
  adoration: "royal"
};

// BIBLIOTHÈQUE VISUELLE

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
    border-radius:14px;
    box-sizing:border-box;
  `;

  bloc.innerHTML = `
    <div style="margin-bottom:16px;">
      <h2 style="margin:0 0 8px;color:#29234d;">
        Bibliothèque de modèles professionnels
      </h2>

      <p style="margin:0;color:#555;font-size:14px;">
        Touchez un modèle pour choisir le design de votre affiche.
      </p>
    </div>

    <select id="posterTemplate"
      aria-label="Modèle sélectionné"
      style="position:absolute;width:1px;height:1px;opacity:0;pointer-events:none;">
      ${modeles.map(m =>
        `<option value="${m.id}">${m.nom}</option>`
      ).join("")}
    </select>

    <div id="templateGallery"
      style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;">
    </div>
  `;

  if (styles) {
    styles.insertAdjacentElement("afterend", bloc);
  } else {
    formulaire.appendChild(bloc);
  }

  const galerie = $("templateGallery");
  const select = $("posterTemplate");

  const apercus = {
    royal: {
      fond: "#17152f",
      accent: "#d4b36b",
      titre: "CULTE",
      sous: "LA PUISSANCE DE LA FOI"
    },
    lumiere: {
      fond: "#f5f0e6",
      accent: "#9b7841",
      titre: "RENCONTRE",
      sous: "UN NOUVEAU DÉPART"
    },
    impact: {
      fond: "#071d35",
      accent: "#d38a5b",
      titre: "VEILLÉE",
      sous: "UNE NUIT DE PRIÈRE"
    },
    reveil: {
      fond: "#172d48",
      accent: "#e5b64d",
      titre: "ÉVANGÉLISATION",
      sous: "JÉSUS-CHRIST SAUVE"
    },
    excellence: {
      fond: "#eee7d9",
      accent: "#9b7841",
      titre: "SÉMINAIRE",
      sous: "GRANDIR DANS LA FOI"
    },
    adoration: {
      fond: "#28203e",
      accent: "#d7b66d",
      titre: "ADORATION",
      sous: "ÉLEVONS NOS VOIX"
    }
  };

  modeles.forEach(modele => {
    const a = apercus[modele.id];

    const bouton = document.createElement("button");

    bouton.type = "button";
    bouton.dataset.modele = modele.id;
    bouton.setAttribute("aria-pressed", "false");

    bouton.style.cssText = `
      padding:9px;
      border:2px solid #d6d0c5;
      border-radius:12px;
      background:white;
      cursor:pointer;
      text-align:left;
      min-width:0;
      transition:all .2s;
    `;

    bouton.innerHTML = `
      <div style="
        aspect-ratio:4/5;
        width:100%;
        background:${a.fond};
        color:white;
        border:3px solid ${a.accent};
        box-sizing:border-box;
        padding:10px 7px;
        display:flex;
        flex-direction:column;
        align-items:center;
        justify-content:space-around;
        text-align:center;
        position:relative;
        overflow:hidden;
      ">
        <div style="
          position:absolute;
          inset:5px;
          border:1px solid ${a.accent};
          pointer-events:none;
        "></div>

        <div style="
          color:${a.accent};
          font-size:9px;
          font-weight:bold;
          letter-spacing:1px;
          z-index:1;
        ">GOSPEL CHURCH</div>

        <div style="
          color:${a.accent};
          font-size:10px;
          font-weight:bold;
          z-index:1;
        ">${a.titre}</div>

        <div style="
          font-family:Georgia,serif;
          font-size:clamp(12px,3vw,19px);
          font-weight:bold;
          line-height:1.2;
          padding:0 5px;
          z-index:1;
        ">${a.sous}</div>

        <div style="
          background:${a.accent};
          color:${a.fond};
          font-size:9px;
          font-weight:bold;
          padding:6px 10px;
          z-index:1;
        ">DATE • HEURE</div>

        <div style="
          color:${a.accent};
          font-size:8px;
          z-index:1;
        ">VOUS ÊTES LES BIENVENUS</div>
      </div>

      <div style="padding:9px 2px 2px;">
        <div style="
          font-size:13px;
          font-weight:bold;
          color:#29234d;
        ">${modele.nom}</div>

        <div class="template-status"
          style="font-size:11px;color:#777;margin-top:4px;">
          Toucher pour choisir
        </div>
      </div>
    `;

    bouton.addEventListener("click", () => {
      select.value = modele.id;

      const styleChoisi = stylesParModele[modele.id];

      const radio = document.querySelector(
        `input[name="style"][value="${styleChoisi}"]`
      );

      if (radio) {
        radio.checked = true;
      }

      actualiserSelection();
      render();
    });

    galerie.appendChild(bouton);
  });

  function actualiserSelection() {
    galerie.querySelectorAll("button").forEach(bouton => {
      const actif = bouton.dataset.modele === select.value;

      bouton.style.borderColor =
        actif ? "#9b7841" : "#d6d0c5";

      bouton.style.background =
        actif ? "#fff8e8" : "#ffffff";

      bouton.style.boxShadow =
        actif ? "0 0 0 2px #d4b36b" : "none";

      bouton.setAttribute("aria-pressed", String(actif));

      const statut = bouton.querySelector(".template-status");

      if (statut) {
        statut.textContent = actif
          ? "✓ Modèle sélectionné"
          : "Toucher pour choisir";

        statut.style.color = actif ? "#80602d" : "#777";
        statut.style.fontWeight = actif ? "bold" : "normal";
      }
    });
  }

  select.addEventListener("change", () => {
    actualiserSelection();
    render();
  });

  actualiserSelection();
}

installerBibliotheque();

// GESTION DES PHOTOS

$("photos").addEventListener("change", e => {
  uploaded = [...e.target.files].slice(0, 5);

  $("photoNames").textContent = uploaded.length
    ? uploaded.map(f => f.name).join(" • ")
    : "Aucune photo sélectionnée.";

  render();
});

// ACTUALISATION DU FORMULAIRE

$("posterForm").addEventListener("input", render);
$("posterForm").addEventListener("change", render);

$("posterForm").addEventListener("submit", e => {
  e.preventDefault();
  render();
});

$("regenerate").addEventListener("click", render);

// TÉLÉCHARGEMENT

$("download").addEventListener("click", () => {
  render();

  setTimeout(() => {
    const a = document.createElement("a");
    a.download = "affiche-gospel-connect.png";
    a.href = canvas.toDataURL("image/png");
    a.click();
  }, uploaded.length ? 700 : 50);
});

// RÉCUPÉRATION DES CHAMPS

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

// DÉCORATION DES SIX MODÈLES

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

// CONSTRUCTION DE L'AFFICHE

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

    const church = text("church", "NOM DE VOTRE ÉGLISE").toUpperCase();
    const category = text("category", "CULTE").toUpperCase();
    const theme = text("theme", "VOTRE THÈME ICI").toUpperCase();

    const preacher = text("preacher");
    const date = formatDate(text("date"));
    const time = text("time", "HEURE À CONFIRMER");
    const place = text("place", "LIEU À PRÉCISER");
    const extra = text("extra");

    ctx.textAlign = "center";

    ctx.fillStyle = t.accent;
    ctx.font = "bold 27px Arial";
    ctx.fillText(church, 540, 190, 850);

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

    const lignes = wrapText(theme, maxWidth, themeFont).slice(0, 3);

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

    ctx.textAlign = "center";
    ctx.fillStyle = t.accent;
    ctx.font = "bold 22px Arial";
    ctx.fillText("VOUS ÊTES LES BIENVENUS", 540, 1270);

    ctx.fillStyle = t.light;
    ctx.font = "18px Arial";
    ctx.fillText("GOSPEL CONNECT", 540, 1300);
  };

  // IMAGE DE FOND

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

// AFFICHAGE INITIAL

render();
