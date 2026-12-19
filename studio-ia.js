const form = document.getElementById("studioForm");
const result = document.getElementById("result");

form.addEventListener("submit", function(event) {
  event.preventDefault();

  const data = {
    type: document.getElementById("eventType").value,
    titre: document.getElementById("eventTitle").value.trim(),
    eglise: document.getElementById("churchName").value.trim(),
    date: document.getElementById("eventDate").value,
    heure: document.getElementById("eventTime").value,
    lieu: document.getElementById("eventPlace").value.trim(),
    orateur: document.getElementById("speaker").value.trim(),
    ambiance: document.getElementById("artDirection").value,
    precisions: document.getElementById("instructions").value.trim()
  };

  const brief = `
CRÉATION D'UNE AFFICHE CHRÉTIENNE PROFESSIONNELLE

TYPE D'ÉVÉNEMENT :
${data.type}

TITRE PRINCIPAL :
${data.titre}

ÉGLISE ORGANISATRICE :
${data.eglise}

DATE :
${data.date || "À préciser"}

HEURE :
${data.heure || "À préciser"}

LIEU :
${data.lieu || "À préciser"}

ORATEUR :
${data.orateur || "À préciser"}

DIRECTION ARTISTIQUE :
${data.ambiance}

PRÉCISIONS :
${data.precisions || "Aucune précision supplémentaire"}

INSTRUCTIONS DE CRÉATION :

Créer une composition graphique originale de qualité premium.
Utiliser une direction artistique professionnelle, une hiérarchie
visuelle forte, une composition équilibrée, un éclairage maîtrisé
et des couleurs harmonieuses.

Prévoir une zone centrale pour le titre principal.
Prévoir une zone adaptée aux informations pratiques.
Ne pas inventer de noms, de dates ou de coordonnées.
Ne pas déformer les visages des personnes fournies.
Ne pas intégrer de texte approximatif dans l'image de fond.

FORMAT :
Affiche verticale 4:5, haute résolution, adaptée aux réseaux sociaux.
`;

  result.innerHTML = `
    <div style="
      margin-top:22px;
      padding:22px;
      border:1px solid #e8e9ed;
      border-radius:16px;
      background:#fbfcfd;
    ">
      <div style="
        color:#a78346;
        font-size:11px;
        font-weight:800;
        letter-spacing:1.5px;
      ">BRIEF ARTISTIQUE PRÉPARÉ</div>

      <h3 style="color:#101c30;margin-bottom:10px">
        Votre projet est prêt
      </h3>

      <p style="font-size:13px;color:#7b8493;line-height:1.6">
        Les informations de votre événement ont été organisées
        pour préparer la création graphique par intelligence artificielle.
      </p>

      <button id="copyBrief" type="button" style="
        border:0;
        border-radius:10px;
        background:#203b5b;
        color:white;
        padding:14px 18px;
        font-weight:700;
        cursor:pointer;
      ">
        Copier le brief artistique
      </button>

      <p id="copyMessage" style="font-size:12px;color:#39805a"></p>
    </div>
  `;

  document.getElementById("copyBrief").addEventListener("click", async function() {
    try {
      await navigator.clipboard.writeText(brief);
      document.getElementById("copyMessage").textContent =
        "Brief copié avec succès.";
    } catch (error) {
      document.getElementById("copyMessage").textContent =
        "Copie impossible. Vérifiez les autorisations du navigateur.";
    }
  });

  result.scrollIntoView({ behavior: "smooth", block: "nearest" });
});
