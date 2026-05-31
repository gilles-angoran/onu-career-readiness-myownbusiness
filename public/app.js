const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

const state = {
  config: null,
  currentStep: 0,
  answers: {},
  sessionId: crypto.randomUUID(),
  diagnosisId: null,
  result: null,
  lead: null
};

const steps = [
  {
    title: "Commençons par votre profil académique",
    progress: 10,
    message: "Les postes à l'ONU exigent généralement des qualifications universitaires, professionnelles et techniques, ainsi que des compétences linguistiques.",
    questions: [
      { id: "q1", text: "Quel est votre niveau académique le plus élevé ?", options: ["Licence", "Master", "Doctorat", "Autre"] },
      { id: "q2", text: "Quel est votre niveau réel en anglais professionnel ?", options: ["Débutant", "Intermédiaire", "Professionnel", "Courant"] },
      { id: "q3", text: "Quelles langues maîtrisez-vous professionnellement ?", options: ["Français uniquement", "Anglais uniquement", "Français + Anglais", "Plusieurs langues ONU"] }
    ]
  },
  {
    title: "Votre compréhension du système ONU",
    progress: 25,
    message: "Pour candidater efficacement, il est essentiel de comprendre le fonctionnement réel du système ONU.",
    questions: [
      { id: "q4", text: "Connaissez-vous les familles et réseaux d’emplois ONU ?", options: ["Oui", "Non", "Partiellement"] },
      { id: "q5", text: "Quel type de fonction ONU recherchez-vous principalement ?", options: ["Administratif", "Technique", "Terrain", "Politique", "Management"] },
      { id: "q6", text: "Votre emploi actuel s’aligne-t-il sur cette fonction ?", options: ["Oui", "Non", "Partiellement"] },
      { id: "q7", text: "Connaissez-vous les catégories de personnel ONU ?", options: ["Oui", "Non", "Je veux apprendre davantage"] },
      { id: "q8", text: "Comprenez-vous les grades ONU et les années d’expérience correspondantes ?", options: ["Oui", "Non", "Partiellement"] },
      { id: "q9", text: "Connaissez-vous le Régime Commun des Nations Unies ?", options: ["Oui", "Non", "Je veux apprendre"] },
      { id: "q10", text: "Connaissez-vous les postes généralement non éligibles au Régime Commun ?", options: ["Oui", "Non", "Partiellement"] }
    ]
  },
  {
    title: "Analyse de votre expérience professionnelle",
    progress: 40,
    message: "Le système ONU valorise fortement : expérience pertinente, exposition internationale, mobilité et capacité d'adaptation.",
    info: `<strong>IMPORTANT — NUANCES & FLEXIBILITÉS DU SYSTÈME ONU</strong><br>Les orientations fournies par ce simulateur reposent sur les standards généralement observés. Cependant, certains éléments peuvent varier selon l’agence ONU, le type de poste, le lieu d’affectation, le niveau de concurrence et les besoins spécifiques du recrutement. Une expérience professionnelle particulièrement forte peut parfois compenser certaines limites académiques, sans que cela constitue une règle automatique.`,
    questions: [
      { id: "q11", text: "Combien d’années d’expérience professionnelle pertinente possédez-vous ?", options: ["0–1 an", "2–4 ans", "5–7 ans", "8 ans et plus"] },
      { id: "q12", text: "Disposez-vous de preuves solides de votre expérience (attestations de travail, contrats, certificats de service, lettres de recommandation, etc.) ?", options: ["Oui", "Non", "Partiellement"] },
      { id: "q13", text: "Avez-vous déjà travaillé avec des organisations internationales (ONG, missions diplomatiques, institutions financières ou toute autre organisation internationale) ?", options: ["Oui", "Non", "Partiellement"] },
      { id: "q14", text: "Avez-vous une expérience internationale ?", options: ["Oui", "Non", "Partiellement"] },
      { id: "q15", text: "Êtes-vous prêt à être mobile à l’international ?", options: ["Oui", "Non", "Peut-être"] }
    ]
  },
  {
    title: "Préparation de vos outils candidature",
    progress: 55,
    message: "De nombreux candidats qualifiés échouent à cause d’erreurs techniques de candidature.",
    questions: [
      { id: "q16", text: "Disposez-vous actuellement d’un CV ONU optimisé, d’une lettre solide et d’un profil P11 maîtrisé ?", options: ["Oui", "Non", "Partiellement"] },
      { id: "q17", text: "Maîtrisez-vous Inspira, UN Careers et les plateformes spécifiques agences ONU ?", options: ["Oui", "Non", "Partiellement"] }
    ]
  },
  {
    title: "Votre stratégie de candidature ONU",
    progress: 75,
    message: "Postuler partout est souvent une erreur stratégique majeure.",
    questions: [
      { id: "q18", text: "Savez-vous utiliser une matrice de ciblage de poste ?", options: ["Oui", "Non", "Partiellement"] },
      { id: "q19", text: "Comprenez-vous les exigences des postes que vous ciblez ?", options: ["Oui", "Non", "Partiellement"] },
      { id: "q20", text: "Maîtrisez-vous les techniques de personnalisation des candidatures ONU ?", options: ["Oui", "Non", "Je veux apprendre"] },
      { id: "q21", text: "Savez-vous lire et répondre aux questions éliminatoires pour éviter les pièges subtils ?", options: ["Oui", "Non", "Partiellement"] },
      { id: "q22", text: "Maîtrisez-vous les compétences et valeurs clés ONU ?", options: ["Oui", "Non", "Partiellement"] },
      { id: "q23", text: "Avez-vous suivi des formations ou certifications additionnelles pertinentes au regard des profils ONU que vous visez actuellement ?", options: ["Oui", "Non", "Partiellement"] },
      { id: "q24", text: "Comprenez-vous les Evaluation Criteria ONU ?", options: ["Oui", "Non", "Je veux apprendre"] },
      { id: "q25", text: "Êtes-vous outillé pour répondre efficacement aux screening questions ?", options: ["Oui", "Non", "Partiellement"] }
    ]
  },
  {
    title: "Préparation aux entretiens ONU",
    progress: 90,
    message: "Beaucoup de candidats échouent après avoir été shortlistés.",
    questions: [
      { id: "q26", text: "Maîtrisez-vous les interviews comportementales, STAR/CARL/PARLA, détection des compétences ONU et outils de visioconférence ?", options: ["Oui", "Non", "Partiellement"] }
    ]
  }
];

function showScreen(name) {
  $$(".screen").forEach((s) => s.classList.remove("active"));
  $(`#screen-${name}`).classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function init() {
  state.config = await fetch("/api/config").then((r) => r.json()).catch(() => ({}));
  protectFrontEnd();
  $("[data-start]").addEventListener("click", () => { state.currentStep = 0; renderStep(); showScreen("questions"); });
  $("#prev-btn").addEventListener("click", prevStep);
  $("#next-btn").addEventListener("click", nextStep);
  $$('[data-goto]').forEach((btn) => btn.addEventListener("click", () => showScreen(btn.dataset.goto)));
  $("#lead-form").addEventListener("submit", submitLead);
}

function protectFrontEnd() {
  document.addEventListener("contextmenu", (e) => e.preventDefault());
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && ["u", "s"].includes(e.key.toLowerCase())) e.preventDefault();
  });
}

function renderStep() {
  const step = steps[state.currentStep];
  $("#step-label").textContent = `Étape ${state.currentStep + 1} sur ${steps.length}`;
  $("#step-title").textContent = step.title;
  $("#progress-text").textContent = `${step.progress}%`;
  $("#progress-bar").style.width = `${step.progress}%`;
  $("#dynamic-message").textContent = step.message;
  $("#prev-btn").style.visibility = state.currentStep === 0 ? "hidden" : "visible";
  $("#next-btn").textContent = state.currentStep === steps.length - 1 ? "LANCER L’ANALYSE" : "SUIVANT";

  const form = $("#question-form");
  form.innerHTML = "";
  if (step.info) {
    const info = document.createElement("div");
    info.className = "info-box";
    info.innerHTML = step.info;
    form.appendChild(info);
  }
  for (const q of step.questions) {
    const card = document.createElement("div");
    card.className = "question-card";
    card.innerHTML = `<h3>${q.text}</h3><div class="options">${q.options.map((opt) => `
      <label class="option"><input type="radio" name="${q.id}" value="${opt}" ${state.answers[q.id] === opt ? "checked" : ""}>${opt}</label>
    `).join("")}</div>`;
    form.appendChild(card);
  }
}

function collectCurrentStep() {
  const step = steps[state.currentStep];
  let ok = true;
  for (const q of step.questions) {
    const checked = document.querySelector(`input[name="${q.id}"]:checked`);
    if (!checked) ok = false;
    else state.answers[q.id] = checked.value;
  }
  if (!ok) alert("Répondez à toutes les questions de cette étape avant de continuer.");
  return ok;
}

function prevStep() {
  collectCurrentStep();
  state.currentStep = Math.max(0, state.currentStep - 1);
  renderStep();
}

async function nextStep() {
  if (!collectCurrentStep()) return;
  if (state.currentStep < steps.length - 1) {
    state.currentStep++;
    renderStep();
    return;
  }
  await runDiagnosis();
}

async function runDiagnosis() {
  showScreen("analysis");
  await sleep(1600);
  const response = await fetch("/api/diagnose", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ answers: state.answers, sessionId: state.sessionId })
  });
  const data = await response.json();
  if (!response.ok) {
    alert(data.error || "Impossible de lancer le diagnostic.");
    showScreen("questions");
    return;
  }
  state.diagnosisId = data.diagnosisId;
  state.sessionId = data.sessionId;
  state.result = data.result;
  renderResults();
  showScreen("results");
}

function renderResults() {
  const r = state.result;
  $("#result-level").textContent = r.niveau;
  $("#result-message").textContent = r.message;
  $("#score-global").textContent = r.score_global;
  $("#profile-detected").textContent = r.profile;
  $("#nuance-text").textContent = r.nuance;

  const names = {
    comprehension_onu: "Compréhension ONU",
    competitivite_profil: "Compétitivité Profil",
    preparation_candidature: "Préparation Candidature",
    strategie_onu: "Stratégie ONU",
    preparation_entretien: "Préparation Entretien"
  };
  $("#pillar-bars").innerHTML = Object.entries(r.pillars).map(([k, v]) => `
    <div class="pillar-row"><div class="row-head"><span>${names[k]}</span><strong>${v}%</strong></div><div class="progress"><i style="width:${v}%"></i></div></div>
  `).join("");

  $("#risks-list").innerHTML = r.risks.map((x) => `<li><strong>${x.level === "high" ? "🔴" : "🟠"} ${x.title}</strong><br>${x.message}</li>`).join("") || "<li>Aucun risque critique détecté.</li>";
  $("#forces-list").innerHTML = r.forces.map((x) => `<li>✔ ${x}</li>`).join("");
  $("#current-list").innerHTML = r.projection.current.map((x) => `<li>${x}</li>`).join("");
  $("#future-list").innerHTML = r.projection.future.map((x) => `<li>${x}</li>`).join("");
  renderPacks();
}

function renderPacks() {
  const urls = state.config?.packUrls || {};
  $("#packs-grid").innerHTML = state.result.recommendations.map((p) => {
    const url = urls[p.key] || "#";
    return `<article class="pack"><h3>${p.title}</h3><p>${p.reason}</p><a class="btn primary" href="${url}" target="_blank" rel="noopener">DÉBLOQUER MA SOLUTION PERSONNALISÉE</a></article>`;
  }).join("");
}

async function submitLead(e) {
  e.preventDefault();
  const form = new FormData(e.currentTarget);
  const payload = {
    name: form.get("name"),
    email: form.get("email"),
    whatsapp: form.get("whatsapp"),
    diagnosisId: state.diagnosisId,
    sessionId: state.sessionId
  };
  $("#lead-status").textContent = "Enregistrement de votre rapport…";
  const response = await fetch("/api/lead", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload)
  });
  const data = await response.json();
  if (!response.ok) {
    $("#lead-status").textContent = data.error || "Erreur d’enregistrement.";
    return;
  }
  state.lead = { ...payload, leadId: data.leadId };
  state.result = data.result;
  renderReport();
  showScreen("report");
}

function renderReport() {
  const r = state.result;
  const lead = state.lead;
  $("#report-person").textContent = `Rapport généré pour : ${lead.name} • ${lead.email} • ${new Date().toLocaleString("fr-FR")}`;
  $("#report-id").textContent = `REPORT-ID : ${lead.leadId}`;
  $("#report-content").innerHTML = `
    <div class="report-section"><h3>Score global</h3><p><strong>${r.score_global}/100</strong> — ${r.niveau}</p></div>
    <div class="report-section"><h3>Type de profil détecté</h3><p>${r.profile}</p><p>${r.message}</p></div>
    <div class="report-section"><h3>Scores détaillés</h3>${Object.entries(r.pillars).map(([k,v]) => `<p><strong>${labelPillar(k)} :</strong> ${v}%</p>`).join("")}</div>
    <div class="report-section"><h3>Risques détectés</h3>${r.risks.map(x => `<p>• ${x.title} — ${x.message}</p>`).join("") || "<p>Aucun risque critique détecté.</p>"}</div>
    <div class="report-section"><h3>Forces détectées</h3>${r.forces.map(x => `<p>✔ ${x}</p>`).join("")}</div>
    <div class="report-section"><h3>Projection carrière ONU</h3><p><strong>Positionnement actuel :</strong> ${r.projection.current.join(", ")}</p><p><strong>Potentiel futur :</strong> ${r.projection.future.join(", ")}</p></div>
    <div class="report-section"><h3>Recommandations stratégiques</h3>${r.recommendations.map(x => `<p><strong>${x.title}</strong><br>${x.reason}</p>`).join("")}</div>
  `;
  const phone = (state.config?.clientWhatsApp || "").replace(/\D/g, "");
  const msg = encodeURIComponent(`Bonjour, j’ai fait le diagnostic ONU. Mon score est de ${r.score_global}/100 (${r.niveau}). Je souhaite être accompagné. Mon nom : ${lead.name}.`);
  $("#whatsapp-btn").href = phone ? `https://wa.me/${phone}?text=${msg}` : `https://wa.me/?text=${msg}`;
}

function labelPillar(k) {
  return {
    comprehension_onu: "Compréhension ONU",
    competitivite_profil: "Compétitivité Profil",
    preparation_candidature: "Préparation Candidature",
    strategie_onu: "Stratégie ONU",
    preparation_entretien: "Préparation Entretien"
  }[k] || k;
}

function sleep(ms) { return new Promise((resolve) => setTimeout(resolve, ms)); }

init();
