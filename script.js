const app = document.querySelector("#app");
const isProjectPage = document.body.dataset.page === "project";
const rootPath = isProjectPage ? "../../" : "";

// Zone de sécurisation du texte injecté.
const escapeHtml = (value = "") =>
  String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);

// Zone de chargement des fichiers JSON.
const loadJson = async (path) => {
  const response = await fetch(path);
  if (!response.ok) throw new Error(path);
  return response.json();
};

// Zone des petits blocs réutilisables.
const compact = (items) => items.filter((item) => item !== undefined && item !== null && item !== "");
const imagePath = (base, name) => `${base}${encodeURI(name)}`;
const metaLine = (items) => compact(items).map(escapeHtml).join(" · ");
const paragraph = (value) => value ? `<p>${escapeHtml(value)}</p>` : "";
const list = (items = []) => items.length ? `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>` : "";
const section = (title, body) => body ? `<section class="site-section">${title ? `<h2>${escapeHtml(title)}</h2>` : ""}${body}</section>` : "";

// Zone de rendu de la page d'accueil.
const renderHome = async () => {
  const data = await loadJson("accueil.json");
  const projects = await Promise.all((data.projets || []).map(async (folder) => {
    const project = await loadJson(`projets/${encodeURIComponent(folder)}/projet.json`);
    const thumb = project.images?.[0] ? imagePath(`projets/${encodeURIComponent(folder)}/`, project.images[0]) : "";
    return `
      <article class="col-md-6 col-lg-4">
        <a class="project-card d-block h-100 text-decoration-none" href="projets/${encodeURIComponent(folder)}/">
          ${thumb ? `<img class="project-thumb" src="${escapeHtml(thumb)}" alt="${escapeHtml(project.titre || "")}">` : ""}
          <div class="p-4">
            ${metaLine([project.categorie, project.lieu, project.surface]) ? `<p class="meta">${metaLine([project.categorie, project.lieu, project.surface])}</p>` : ""}
            ${project.titre ? `<h2>${escapeHtml(project.titre)}</h2>` : ""}
            ${paragraph(project.accroche)}
          </div>
        </a>
      </article>
    `;
  }));

  document.title = data.nom ? `${data.nom} - Portfolio` : "Portfolio";
  app.innerHTML = `
    <!-- Zone d'en-tête de la page d'accueil -->
    <header class="site-hero row align-items-end g-5">
      <div class="col-lg-8">
        ${data.nom ? `<p class="meta">${escapeHtml(data.nom)}</p>` : ""}
        ${data.accroche ? `<h1>${escapeHtml(data.accroche)}</h1>` : ""}
      </div>
      <div class="col-lg-4">
        ${paragraph(data.ligne_metier)}
      </div>
    </header>

    <!-- Zone de présentation -->
    <div class="row g-5">
      <div class="col-lg-7">
        ${section("À propos", paragraph(data.a_propos))}
      </div>
      <div class="col-lg-5">
        ${section("Contact", `
          <dl class="contact-list">
            ${data.email ? `<dt>Email</dt><dd><a href="mailto:${escapeHtml(data.email)}">${escapeHtml(data.email)}</a></dd>` : ""}
            ${data.telephone ? `<dt>Téléphone</dt><dd><a href="tel:${escapeHtml(data.telephone.replaceAll(" ", ""))}">${escapeHtml(data.telephone)}</a></dd>` : ""}
            ${data.ville ? `<dt>Ville</dt><dd>${escapeHtml(data.ville)}</dd>` : ""}
            ${data.instagram?.url && data.instagram?.handle ? `<dt>Instagram</dt><dd><a href="${escapeHtml(data.instagram.url)}">${escapeHtml(data.instagram.handle)}</a></dd>` : ""}
          </dl>
        `)}
      </div>
    </div>

    <!-- Zone des outils -->
    ${section("Outils", data.logiciels?.length ? `<div class="d-flex flex-wrap gap-2">${data.logiciels.map((tool) => `<span class="tag">${escapeHtml(tool)}</span>`).join("")}</div>` : "")}

    <!-- Zone de galerie des projets -->
    ${section("Projets", `<div class="row g-4">${projects.join("")}</div>`)}
  `;
};

// Zone de rendu d'une page projet.
const renderProject = async () => {
  const data = await loadJson("projet.json");
  const mainImage = data.images?.[0] || "";
  const gallery = data.images?.slice(1) || [];
  const projectMeta = metaLine([data.discipline, data.categorie, data.lieu, data.surface, data.annee]);

  document.title = data.titre || "Projet";
  app.innerHTML = `
    <!-- Zone de retour -->
    <nav class="mb-5">
      <a class="back-link" href="${rootPath}">Accueil</a>
    </nav>

    <!-- Zone d'en-tête du projet -->
    <header class="site-hero">
      ${projectMeta ? `<p class="meta">${projectMeta}</p>` : ""}
      ${data.titre ? `<h1>${escapeHtml(data.titre)}</h1>` : ""}
      ${paragraph(data.accroche)}
    </header>

    <!-- Zone de l'image principale -->
    ${mainImage ? `<img class="main-image" src="${escapeHtml(imagePath("", mainImage))}" alt="${escapeHtml(data.titre || "")}">` : ""}

    <!-- Zone des textes du projet -->
    <div class="row g-5">
      <div class="col-lg-8">
        ${section("Description", paragraph(data.description))}
        ${section("Intention", paragraph(data.intention))}
      </div>
      <aside class="col-lg-4">
        ${section("Informations", `
          <dl class="contact-list">
            ${data.batiment ? `<dt>Bâtiment</dt><dd>${escapeHtml(data.batiment)}</dd>` : ""}
            ${data.type ? `<dt>Type</dt><dd>${escapeHtml(data.type)}</dd>` : ""}
            ${data.surface ? `<dt>Surface</dt><dd>${escapeHtml(data.surface)}</dd>` : ""}
            ${data.lieu ? `<dt>Lieu</dt><dd>${escapeHtml(data.lieu)}</dd>` : ""}
            ${data.annee ? `<dt>Année</dt><dd>${escapeHtml(data.annee)}</dd>` : ""}
          </dl>
        `)}
      </aside>
    </div>

    <!-- Zone des listes de projet -->
    <div class="row g-5">
      <div class="col-md-6">${section("Mission", list(data.mission))}</div>
      <div class="col-md-6">${section("Objectifs", list(data.objectifs))}</div>
      <div class="col-md-6">${section("Éléments conservés", list(data.elements_conserves))}</div>
      <div class="col-md-6">${section("Espaces travaillés", list(data.espaces_travailles))}</div>
    </div>

    <!-- Zone de galerie d'images -->
    ${section("Galerie", gallery.length ? `<div class="row g-4">${gallery.map((image, index) => `
      <div class="col-md-6">
        <img class="gallery-image" src="${escapeHtml(imagePath("", image))}" alt="${escapeHtml(`${data.titre || ""} ${index + 1}`)}">
      </div>
    `).join("")}</div>` : "")}
  `;
};

// Zone de démarrage du site.
(isProjectPage ? renderProject : renderHome)().catch((error) => {
  app.innerHTML = `<p class="text-danger">Impossible de charger ${escapeHtml(error.message)}.</p>`;
});
