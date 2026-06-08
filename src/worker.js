const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store"
};

const SECURITY_HEADERS = {
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(), microphone=(), geolocation=()"
};

const PILLAR_WEIGHTS = {
  comprehension_onu: 15,
  competitivite_profil: 25,
  preparation_candidature: 20,
  strategie_onu: 25,
  preparation_entretien: 15
};

const QUESTIONS = {
  q1: "Quel est votre niveau académique le plus élevé ?",
  q2: "Quel est votre niveau réel en anglais professionnel ?",
  q3: "Quelles langues maîtrisez-vous professionnellement ?",
  q4: "Connaissez-vous les familles et réseaux d’emplois ONU ?",
  q5: "Quel type de fonction ONU recherchez-vous principalement ?",
  q6: "Votre emploi actuel s’aligne-t-il sur cette fonction ?",
  q7: "Connaissez-vous les catégories de personnel ONU ?",
  q8: "Comprenez-vous les grades ONU et les années d’expérience correspondantes ?",
  q9: "Connaissez-vous le Régime Commun des Nations Unies ?",
  q10: "Connaissez-vous les postes généralement non éligibles au Régime Commun ?",
  q11: "Combien d’années d’expérience professionnelle pertinente possédez-vous ?",
  q12: "Disposez-vous de preuves solides de votre expérience (attestations de travail, contrats, certificats de service, lettres de recommandation, etc.) ?",
  q13: "Avez-vous déjà travaillé avec des organisations internationales (ONG, missions diplomatiques, institutions financières ou toute autre organisation internationale) ?",
  q15: "Êtes-vous prêt à être mobile à l’international ?",
  q16: "Disposez-vous d’un CV ONU optimisé, d’une lettre solide et d’un profil P11 maîtrisé ?",
  q17: "Maîtrisez-vous Inspira, UN Careers ou les plateformes spécifiques agences ONU ?",
  q18: "Savez-vous utiliser une matrice de ciblage de poste ?",
  q19: "Comprenez-vous les exigences des postes que vous ciblez ?",
  q20: "Maîtrisez-vous les techniques de personnalisation des candidatures ONU ?",
  q21: "Savez-vous lire et répondre aux questions éliminatoires pour éviter les pièges subtils ?",
  q22: "Maîtrisez-vous les compétences et valeurs clés ONU ?",
  q23: "Avez-vous suivi des formations ou certifications additionnelles pertinentes au regard des profils ONU que vous visez actuellement ?",
  q24: "Comprenez-vous les Evaluation Criteria ONU ?",
  q25: "Êtes-vous outillé pour répondre efficacement aux screening questions ?",
  q26: "Maîtrisez-vous les interviews comportementales, STAR/CARL/PARLA, compétences ONU et outils visio ?"
};

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      ...JSON_HEADERS,
      ...SECURITY_HEADERS,
      ...extraHeaders
    }
  });
}

function text(data, status = 200, headers = {}) {
  return new Response(data, {
    status,
    headers: {
      ...SECURITY_HEADERS,
      ...headers
    }
  });
}

function nowIso() {
  return new Date().toISOString();
}

function todayUTC() {
  return new Date().toISOString().slice(0, 10);
}

function uuid() {
  return crypto.randomUUID();
}

async function sha256(input) {
  const bytes = new TextEncoder().encode(String(input || ""));
  const hash = await crypto.subtle.digest("SHA-256", bytes);

  return [...new Uint8Array(hash)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function getClientIp(request) {
  return (
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for") ||
    "local"
  );
}

async function readJson(request) {
  try {
    return await request.json();
  } catch (_) {
    return null;
  }
}

function responseScore(value) {
  const v = String(value || "").trim();

  const map = {
    "Oui": 10,
    "Partiellement": 5,
    "Non": 0,
    "Je veux apprendre": 2,
    "Je veux apprendre davantage": 2,
    "Peut-être": 5
  };

  return map[v] ?? 0;
}

function academicScore(value) {
  const map = {
    "Licence": 7,
    "Master": 10,
    "Doctorat": 10,
    "Autre": 4
  };

  return map[String(value || "").trim()] ?? 0;
}

function englishScore(value) {
  const map = {
    "Débutant": 0,
    "Intermédiaire": 5,
    "Professionnel": 8,
    "Courant": 10
  };

  return map[String(value || "").trim()] ?? 0;
}

function languageScore(value) {
  const map = {
    "Français uniquement": 4,
    "Anglais uniquement": 6,
    "Français + Anglais": 8,
    "Plusieurs langues ONU": 10
  };

  return map[String(value || "").trim()] ?? 0;
}

function yearsScore(value) {
  const map = {
    "0–1 an": 0,
    "2–4 ans": 5,
    "5–7 ans": 8,
    "8 ans et plus": 10
  };

  return map[String(value || "").trim()] ?? 0;
}

function weightedAverage(items) {
  let total = 0;
  let max = 0;

  for (const item of items) {
    total += item.score * item.weight;
    max += 10 * item.weight;
  }

  if (!max) return 0;

  return Math.round((total / max) * 100);
}

function computePillars(a) {
  const comprehension_onu = weightedAverage([
    { score: responseScore(a.q4), weight: 1 },
    { score: responseScore(a.q7), weight: 1 },
    { score: responseScore(a.q8), weight: 1 },
    { score: responseScore(a.q9), weight: 1 },
    { score: responseScore(a.q10), weight: 1 },
    { score: responseScore(a.q21), weight: 1 },
    { score: responseScore(a.q22), weight: 1 },
    { score: responseScore(a.q24), weight: 1 }
  ]);

  const competitivite_profil = weightedAverage([
    { score: academicScore(a.q1), weight: 1.2 },
    { score: englishScore(a.q2), weight: 2 },
    { score: languageScore(a.q3), weight: 1 },
    { score: responseScore(a.q6), weight: 1 },
    { score: yearsScore(a.q11), weight: 1.7 },
    { score: responseScore(a.q12), weight: 1 },
    { score: responseScore(a.q13), weight: 1.4 },
    { score: responseScore(a.q15), weight: 1 },
    { score: responseScore(a.q23), weight: 1 }
  ]);

  const preparation_candidature = weightedAverage([
    { score: responseScore(a.q16), weight: 1.5 },
    { score: responseScore(a.q17), weight: 1.5 },
    { score: responseScore(a.q20), weight: 1 },
    { score: responseScore(a.q25), weight: 1.2 }
  ]);

  const strategie_onu = weightedAverage([
    { score: responseScore(a.q18), weight: 1.5 },
    { score: responseScore(a.q19), weight: 1 },
    { score: responseScore(a.q20), weight: 1.2 },
    { score: responseScore(a.q21), weight: 1.2 },
    { score: responseScore(a.q22), weight: 1 },
    { score: responseScore(a.q24), weight: 1.2 },
    { score: responseScore(a.q25), weight: 1.3 }
  ]);

  const preparation_entretien = weightedAverage([
    { score: responseScore(a.q26), weight: 1.5 }
  ]);

  return {
    comprehension_onu,
    competitivite_profil,
    preparation_candidature,
    strategie_onu,
    preparation_entretien
  };
}

function levelFromScore(score) {
  if (score <= 35) return "Débutant ONU";
  if (score <= 55) return "Profil émergent";
  if (score <= 75) return "Profil compétitif";
  if (score <= 90) return "Profil avancé";

  return "Profil hautement compétitif";
}

function detectRisks(a, pillars) {
  const risks = [];

  if (["Débutant", "Intermédiaire"].includes(a.q2)) {
    risks.push({
      level: "high",
      title: "Faible anglais professionnel",
      message: "Votre compétitivité linguistique constitue actuellement un frein important."
    });
  }

  if (pillars.strategie_onu < 60) {
    risks.push({
      level: "high",
      title: "Stratégie candidature faible",
      message: "Votre stratégie candidature réduit actuellement vos chances."
    });
  }

  if (pillars.preparation_candidature < 60) {
    risks.push({
      level: "medium",
      title: "Outils candidature faibles",
      message: "Vos outils candidature ONU nécessitent une amélioration importante."
    });
  }

  if (["Non", ""].includes(a.q13)) {
    risks.push({
      level: "medium",
      title: "Exposition internationale limitée",
      message: "Votre expérience avec des organisations internationales reste actuellement limitée."
    });
  }

  if (pillars.preparation_entretien < 60) {
    risks.push({
      level: "high",
      title: "Préparation entretien insuffisante",
      message: "Votre préparation entretien constitue actuellement une faiblesse critique."
    });
  }

  if (responseScore(a.q21) < 5 || responseScore(a.q24) < 5) {
    risks.push({
      level: "medium",
      title: "Mauvaise lecture des questions éliminatoires et pièges subtils",
      message: "Vous devez renforcer votre capacité à lire et répondre aux questions éliminatoires afin d’éviter les pièges subtils dans les candidatures ONU."
    });
  }

  return risks;
}

function detectForces(a, pillars) {
  const forces = [];

  if (["Master", "Doctorat"].includes(a.q1)) {
    forces.push("Bon niveau académique");
  }

  if (["5–7 ans", "8 ans et plus"].includes(a.q11)) {
    forces.push("Expérience professionnelle pertinente");
  }

  if (["Français + Anglais", "Plusieurs langues ONU"].includes(a.q3)) {
    forces.push("Atout linguistique intéressant");
  }

  if (a.q13 === "Oui") {
    forces.push("Expérience internationale");
  }

  if (a.q15 === "Oui") {
    forces.push("Mobilité internationale favorable");
  }

  if (pillars.strategie_onu >= 70) {
    forces.push("Bonne intelligence de positionnement ONU");
  }

  if (pillars.preparation_candidature >= 70) {
    forces.push("Outils candidature déjà solides");
  }

  if (!forces.length) {
    forces.push("Potentiel à structurer avec une préparation guidée");
  }

  return forces;
}

function detectProfile(a, pillars, global) {
  if (
    yearsScore(a.q11) <= 5 &&
    pillars.comprehension_onu < 50 &&
    pillars.strategie_onu < 50
  ) {
    return "Profil ONU émergent";
  }

  if (
    ["Master", "Doctorat"].includes(a.q1) &&
    yearsScore(a.q11) >= 5 &&
    pillars.strategie_onu < 60
  ) {
    return "Profil académique fort mais stratégie faible";
  }

  if (a.q5 === "Terrain" && a.q15 !== "Non" && a.q13 === "Oui") {
    return "Profil terrain opérationnel";
  }

  if (
    global >= 56 &&
    (pillars.strategie_onu < 60 || pillars.comprehension_onu < 60)
  ) {
    return "Profil compétitif mais mal positionné";
  }

  if (
    englishScore(a.q2) >= 8 &&
    a.q13 === "Oui" &&
    pillars.strategie_onu >= 70 &&
    pillars.preparation_candidature >= 70
  ) {
    return "Profil à fort potentiel international";
  }

  return global >= 56
    ? "Profil compétitif en consolidation"
    : "Profil à structurer";
}

function careerProjection(a, pillars, global) {
  const current = [];
  const future = [];

  const years = yearsScore(a.q11);
  const english = englishScore(a.q2);
  const academic = academicScore(a.q1);

  if (global <= 35) {
    current.push("UNV débutant", "Stages / programmes jeunes", "GS junior");
    future.push("UNV renforcé", "GS", "NO junior après consolidation");
  } else if (global <= 55) {
    current.push("UNV", "GS", "Consultant junior");
    future.push("NO junior", "FS débutant", "Consultant ONU");
  } else if (global <= 75) {
    current.push("UNV", "NO", "GS", "Consultant");
    future.push("P2 possible", "P3 envisageable à moyen terme", "Roster ONU après optimisation");
  } else {
    current.push("NO", "Consultant spécialisé", "P2 selon poste", "Roster ONU");
    future.push("P2/P3", "Senior Consultant", "Missions internationales compétitives");
  }

  if (academic >= 10 && english >= 8 && years >= 8 && !current.includes("P2")) {
    current.push("P2 selon exigences");
  }

  if (academic >= 10 && english >= 8 && years >= 10 && pillars.strategie_onu >= 70) {
    future.push("P3");
  }

  return {
    current: [...new Set(current)],
    future: [...new Set(future)]
  };
}

function productRecommendations(a, pillars, risks) {
  const recs = [];

  if (pillars.comprehension_onu < 60) {
    recs.push({
      key: "fondations",
      title: "PROGRAMME ONU FONDATIONS",
      reason: "Renforcer votre compréhension du système ONU, des grades, familles d’emplois et critères."
    });
  }

  if (pillars.preparation_candidature < 60) {
    recs.push({
      key: "application",
      title: "PROGRAMME MAÎTRISE DES OUTILS TECHNIQUES DE CANDIDATURE",
      reason: "Optimiser CV ONU, P11/PHP, Inspira, lettres et screening questions."
    });
  }

  if (pillars.strategie_onu < 60) {
    recs.push({
      key: "strategie",
      title: "PROGRAMME – POSITIONNEMENT STRATÉGIQUE",
      reason: "Utiliser une matrice de ciblage de poste, éviter les candidatures dispersées et construire une stratégie réaliste."
    });
  }

  if (pillars.preparation_entretien < 60) {
    recs.push({
      key: "interview",
      title: "PROGRAMME – INTERVIEW SUCCESS",
      reason: "Préparer CBI, STAR, CARL, PARLA et les réponses basées sur les compétences ONU."
    });
  }

  if (!recs.length) {
    recs.push({
      key: "strategie",
      title: "PROGRAMME – POSITIONNEMENT STRATÉGIQUE",
      reason: "Votre profil est intéressant : l’enjeu est maintenant de maximiser votre positionnement."
    });
  }

  return recs;
}

function personalizedMessage(profile, pillars, global) {
  if (pillars.preparation_candidature < 60 && pillars.competitivite_profil >= 65) {
    return "Votre expérience constitue une force importante, mais vos outils candidature réduisent actuellement votre compétitivité.";
  }

  if (pillars.competitivite_profil >= 65 && pillars.strategie_onu < 60) {
    return "Votre potentiel ONU est réel, mais votre stratégie candidature réduit actuellement vos chances.";
  }

  if (pillars.strategie_onu >= 65 && pillars.competitivite_profil < 55) {
    return "Votre compréhension stratégique est intéressante, mais votre expérience professionnelle reste encore limitée.";
  }

  if (global >= 76) {
    return "Votre profil est solide. Le prochain enjeu est l’exécution : ciblage, dossiers adaptés et entretien maîtrisé.";
  }

  return "Votre diagnostic montre un potentiel à structurer. Les bons ajustements peuvent améliorer nettement votre trajectoire ONU.";
}

function computeDiagnosis(answers) {
  const pillars = computePillars(answers);

  const global = Math.round(
    (
      pillars.comprehension_onu * PILLAR_WEIGHTS.comprehension_onu +
      pillars.competitivite_profil * PILLAR_WEIGHTS.competitivite_profil +
      pillars.preparation_candidature * PILLAR_WEIGHTS.preparation_candidature +
      pillars.strategie_onu * PILLAR_WEIGHTS.strategie_onu +
      pillars.preparation_entretien * PILLAR_WEIGHTS.preparation_entretien
    ) / 100
  );

  const niveau = levelFromScore(global);
  const risks = detectRisks(answers, pillars);
  const forces = detectForces(answers, pillars);
  const profile = detectProfile(answers, pillars, global);
  const projection = careerProjection(answers, pillars, global);
  const recommendations = productRecommendations(answers, pillars, risks);

  return {
    score_global: global,
    niveau,
    pillars,
    risks,
    forces,
    profile,
    projection,
    recommendations,
    message: personalizedMessage(profile, pillars, global),
    nuance: "Certaines agences peuvent accepter des profils atypiques lorsque l’expérience professionnelle est jugée fortement pertinente. Cette orientation reste indicative et dépend de l’agence, du poste, du lieu d’affectation, du niveau de concurrence et des besoins du recrutement.",
    generated_at: nowIso()
  };
}

async function verifyTurnstile(env, token, ip) {
  if (!env.TURNSTILE_SECRET_KEY) {
    return { ok: true, skipped: true };
  }

  if (!token) {
    return {
      ok: false,
      message: "Vérification anti-spam manquante."
    };
  }

  const form = new FormData();
  form.append("secret", env.TURNSTILE_SECRET_KEY);
  form.append("response", token);
  form.append("remoteip", ip);

  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: form
  });

  const data = await res.json();

  return {
    ok: !!data.success,
    data,
    message: "Vérification anti-spam échouée."
  };
}

async function enforceAttemptLimit(env, ipHash) {
  const max = Number(env.MAX_TESTS_PER_DAY || 3);
  const day = todayUTC();
  const now = nowIso();

  const existing = await env.DB.prepare(
    "SELECT count FROM attempts WHERE ip_hash = ? AND day = ?"
  )
    .bind(ipHash, day)
    .first();

  if (existing && existing.count >= max) {
    return {
      ok: false,
      message: `Limite atteinte : ${max} diagnostics gratuits par jour.`
    };
  }

  if (existing) {
    await env.DB.prepare(
      "UPDATE attempts SET count = count + 1, updated_at = ? WHERE ip_hash = ? AND day = ?"
    )
      .bind(now, ipHash, day)
      .run();
  } else {
    await env.DB.prepare(
      "INSERT INTO attempts (ip_hash, day, count, updated_at) VALUES (?, ?, 1, ?)"
    )
      .bind(ipHash, day, now)
      .run();
  }

  return { ok: true };
}

function missingAnswers(answers) {
  if (!answers) {
    return Object.keys(QUESTIONS);
  }

  return Object.keys(QUESTIONS).filter((key) => !answers[key]);
}

async function handleDiagnose(request, env) {
  const body = await readJson(request);

  if (!body || !body.answers) {
    return json({ error: "Payload invalide." }, 400);
  }

  const ip = getClientIp(request);

  const turnstile = await verifyTurnstile(env, body.turnstileToken, ip);

  if (!turnstile.ok) {
    return json({ error: turnstile.message }, 403);
  }

  const missing = missingAnswers(body.answers);

  if (missing.length) {
    return json(
      {
        error: "Réponses incomplètes.",
        missing,
        missingLabels: missing.map((key) => QUESTIONS[key] || key)
      },
      400
    );
  }

  const ipHash = await sha256(ip + "|" + (env.ADMIN_SECRET || "fallback"));
  const limit = await enforceAttemptLimit(env, ipHash);

  if (!limit.ok) {
    return json({ error: limit.message }, 429);
  }

  const result = computeDiagnosis(body.answers);
  const id = uuid();
  const sessionId = body.sessionId || uuid();

  await env.DB.prepare(
    "INSERT INTO diagnoses (id, created_at, session_id, ip_hash, user_agent, answers_json, result_json, score_global, niveau, profile) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
  )
    .bind(
      id,
      nowIso(),
      sessionId,
      ipHash,
      request.headers.get("user-agent") || "",
      JSON.stringify(body.answers),
      JSON.stringify(result),
      result.score_global,
      result.niveau,
      result.profile
    )
    .run();

  return json({
    diagnosisId: id,
    sessionId,
    result
  });
}

function normalizeLead(body) {
  return {
    name: String(body.name || "").trim(),
    email: String(body.email || "").trim().toLowerCase(),
    whatsapp: String(body.whatsapp || "").trim(),
    diagnosisId: String(body.diagnosisId || "").trim(),
    sessionId: String(body.sessionId || "").trim()
  };
}

function validEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function sendBrevoEmail(env, lead, result, leadId) {
  if (!env.BREVO_API_KEY || !env.CLIENT_EMAIL) {
    return { skipped: true };
  }

  const subject = `Nouveau prospect ONU - ${lead.name} - Score ${result.score_global}/100`;

  const html = `
    <h2>Nouveau prospect ONU</h2>
    <p><strong>Nom :</strong> ${escapeHtml(lead.name)}</p>
    <p><strong>Email :</strong> ${escapeHtml(lead.email)}</p>
    <p><strong>WhatsApp :</strong> ${escapeHtml(lead.whatsapp)}</p>
    <p><strong>Score :</strong> ${result.score_global}/100</p>
    <p><strong>Niveau :</strong> ${escapeHtml(result.niveau)}</p>
    <p><strong>Profil :</strong> ${escapeHtml(result.profile)}</p>
    <p><strong>Risques :</strong> ${escapeHtml(result.risks.map((r) => r.title).join(" ; "))}</p>
    <p><strong>Recommandations :</strong> ${escapeHtml(result.recommendations.map((r) => r.title).join(" ; "))}</p>
    <p><strong>ID Lead :</strong> ${leadId}</p>
  `;

  const payload = {
    sender: {
      name: env.FROM_NAME || "ONU Career Readiness Engine",
      email: env.FROM_EMAIL || env.CLIENT_EMAIL
    },
    to: [{ email: env.CLIENT_EMAIL }],
    subject,
    htmlContent: html
  };

  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": env.BREVO_API_KEY,
      "content-type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  return {
    ok: res.ok,
    status: res.status,
    body: await res.text().catch(() => "")
  };
}

function escapeHtml(str) {
  return String(str || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

async function handleLead(request, env) {
  const body = await readJson(request);

  if (!body) {
    return json({ error: "Payload invalide." }, 400);
  }

  const lead = normalizeLead(body);

  if (!lead.name || !validEmail(lead.email) || !lead.whatsapp) {
    return json({ error: "Nom, email et WhatsApp sont obligatoires." }, 400);
  }

  const ip = getClientIp(request);

  const turnstile = await verifyTurnstile(env, body.turnstileToken, ip);

  if (!turnstile.ok) {
    return json({ error: turnstile.message }, 403);
  }

  const diagnosis = await env.DB.prepare(
    "SELECT * FROM diagnoses WHERE id = ?"
  )
    .bind(lead.diagnosisId)
    .first();

  if (!diagnosis) {
    return json({ error: "Diagnostic introuvable. Relancez l’analyse." }, 404);
  }

  const result = JSON.parse(diagnosis.result_json);
  const id = uuid();
  const ipHash = await sha256(ip + "|" + (env.ADMIN_SECRET || "fallback"));

  await env.DB.prepare(
    "INSERT INTO leads (id, created_at, name, email, whatsapp, score_global, niveau, profile, risks_json, recommendations_json, result_json, session_id, ip_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
  )
    .bind(
      id,
      nowIso(),
      lead.name,
      lead.email,
      lead.whatsapp,
      result.score_global,
      result.niveau,
      result.profile,
      JSON.stringify(result.risks),
      JSON.stringify(result.recommendations),
      JSON.stringify(result),
      lead.sessionId || diagnosis.session_id,
      ipHash
    )
    .run();

  await env.DB.prepare(
    "UPDATE diagnoses SET saved_lead_id = ? WHERE id = ?"
  )
    .bind(id, lead.diagnosisId)
    .run();

  const emailStatus = await sendBrevoEmail(env, lead, result, id).catch((err) => ({
    ok: false,
    error: err.message
  }));

  return json({
    leadId: id,
    result,
    emailStatus
  });
}

function b64url(input) {
  let bytes;

  if (input instanceof ArrayBuffer) {
    bytes = new Uint8Array(input);
  } else if (input instanceof Uint8Array) {
    bytes = input;
  } else if (typeof input === "string") {
    bytes = new TextEncoder().encode(input);
  } else {
    bytes = new TextEncoder().encode(JSON.stringify(input));
  }

  let str = "";

  for (const b of bytes) {
    str += String.fromCharCode(b);
  }

  return btoa(str)
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
}

function b64urlDecode(s) {
  let value = String(s || "")
    .replaceAll("-", "+")
    .replaceAll("_", "/");

  while (value.length % 4) {
    value += "=";
  }

  return atob(value);
}

async function hmacSign(secret, data) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    {
      name: "HMAC",
      hash: "SHA-256"
    },
    false,
    ["sign"]
  );

  const sig = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(data)
  );

  return b64url(sig);
}

async function createAdminToken(env) {
  const payload = {
    role: "admin",
    exp: Date.now() + 1000 * 60 * 60
  };

  const data = b64url(JSON.stringify(payload));
  const sig = await hmacSign(env.ADMIN_SECRET || "dev-secret", data);

  return `${data}.${sig}`;
}

async function verifyAdmin(request, env) {
  const cookie = request.headers.get("cookie") || "";

  const token =
    cookie
      .split(";")
      .map((v) => v.trim())
      .find((v) => v.startsWith("admin_token="))
      ?.split("=")[1] ||
    request.headers.get("authorization")?.replace("Bearer ", "");

  if (!token || !token.includes(".")) {
    return false;
  }

  const [data, sig] = token.split(".");
  const expected = await hmacSign(env.ADMIN_SECRET || "dev-secret", data);

  if (sig !== expected) {
    return false;
  }

  try {
    const payload = JSON.parse(b64urlDecode(data));
    return payload.role === "admin" && payload.exp > Date.now();
  } catch (_) {
    return false;
  }
}

async function handleAdminLogin(request, env) {
  const body = await readJson(request);

  if (!body) {
    return json({ error: "Payload invalide." }, 400);
  }

  const user = body.username;
  const pass = body.password;

  if (
    user !== (env.ADMIN_USER || "admin") ||
    pass !== (env.ADMIN_PASSWORD || "change-moi-vite")
  ) {
    return json({ error: "Identifiants incorrects." }, 401);
  }

  const token = await createAdminToken(env);
  const secureCookie = new URL(request.url).protocol === "https:" ? "Secure; " : "";

  return json(
    { ok: true },
    200,
    {
      "set-cookie": `admin_token=${token}; HttpOnly; ${secureCookie}SameSite=Lax; Path=/; Max-Age=3600`
    }
  );
}

async function handleAdminLogout(request) {
  const secureCookie = new URL(request.url).protocol === "https:" ? "Secure; " : "";

  return json(
    { ok: true },
    200,
    {
      "set-cookie": `admin_token=; HttpOnly; ${secureCookie}SameSite=Lax; Path=/; Max-Age=0`
    }
  );
}

async function handleAdminLeads(request, env) {
  if (!(await verifyAdmin(request, env))) {
    return json({ error: "Non autorisé." }, 401);
  }

  const { results } = await env.DB.prepare(
    "SELECT id, created_at, name, email, whatsapp, score_global, niveau, profile, risks_json, recommendations_json FROM leads ORDER BY created_at DESC LIMIT 500"
  ).all();

  const leads = results.map((row) => ({
    ...row,
    risks: JSON.parse(row.risks_json || "[]"),
    recommendations: JSON.parse(row.recommendations_json || "[]")
  }));

  return json({ leads });
}

async function handleAdminStats(request, env) {
  if (!(await verifyAdmin(request, env))) {
    return json({ error: "Non autorisé." }, 401);
  }

  const total = await env.DB.prepare("SELECT COUNT(*) as c FROM leads").first();
  const avg = await env.DB.prepare("SELECT AVG(score_global) as a FROM leads").first();
  const recent = await env.DB.prepare(
    "SELECT COUNT(*) as c FROM leads WHERE created_at >= datetime('now','-7 days')"
  ).first();

  return json({
    total_leads: total?.c || 0,
    average_score: Math.round(avg?.a || 0),
    leads_7_days: recent?.c || 0
  });
}

function csvEscape(value) {
  const s = String(value ?? "");
  return `"${s.replaceAll('"', '""')}"`;
}

async function handleAdminExport(request, env) {
  if (!(await verifyAdmin(request, env))) {
    return text("Non autorisé", 401);
  }

  const { results } = await env.DB.prepare(
    "SELECT created_at, name, email, whatsapp, score_global, niveau, profile, risks_json, recommendations_json FROM leads ORDER BY created_at DESC"
  ).all();

  const header = [
    "date",
    "nom",
    "email",
    "whatsapp",
    "score",
    "niveau",
    "profil",
    "risques",
    "recommandations"
  ];

  const rows = results.map((r) => [
    r.created_at,
    r.name,
    r.email,
    r.whatsapp,
    r.score_global,
    r.niveau,
    r.profile,
    JSON.parse(r.risks_json || "[]").map((x) => x.title).join(" | "),
    JSON.parse(r.recommendations_json || "[]").map((x) => x.title).join(" | ")
  ]);

  const csv = [header, ...rows]
    .map((row) => row.map(csvEscape).join(","))
    .join("\n");

  return text(csv, 200, {
    "content-type": "text/csv; charset=utf-8",
    "content-disposition": `attachment; filename="leads-onu-${todayUTC()}.csv"`
  });
}

async function handleConfig(env) {
  return json({
    appName: env.APP_NAME || "ONU Career Readiness Engine™",
    clientName: env.CLIENT_NAME || "Votre Cabinet ONU",
    clientWhatsApp: env.CLIENT_WHATSAPP || "",
    turnstileSiteKey: env.TURNSTILE_SITE_KEY || "",
    packUrls: {
      fondations: env.PACK_FONDATIONS_URL || "#",
      application: env.PACK_APPLICATION_URL || "#",
      strategie: env.PACK_STRATEGIE_URL || "#",
      interview: env.PACK_INTERVIEW_URL || "#"
    }
  });
}

async function route(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;

  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: SECURITY_HEADERS
    });
  }

  if (path === "/api/config" && request.method === "GET") {
    return handleConfig(env);
  }

  if (path === "/api/diagnose" && request.method === "POST") {
    return handleDiagnose(request, env);
  }

  if (path === "/api/lead" && request.method === "POST") {
    return handleLead(request, env);
  }

  if (path === "/api/admin/login" && request.method === "POST") {
    return handleAdminLogin(request, env);
  }

  if (path === "/api/admin/logout" && request.method === "POST") {
    return handleAdminLogout(request);
  }

  if (path === "/api/admin/leads" && request.method === "GET") {
    return handleAdminLeads(request, env);
  }

  if (path === "/api/admin/stats" && request.method === "GET") {
    return handleAdminStats(request, env);
  }

  if (path === "/api/admin/export" && request.method === "GET") {
    return handleAdminExport(request, env);
  }

  if (path === "/api/health" && request.method === "GET") {
    return json({
      ok: true,
      time: nowIso()
    });
  }

  return env.ASSETS.fetch(request);
}

export default {
  async fetch(request, env, ctx) {
    try {
      const response = await route(request, env, ctx);
      const headers = new Headers(response.headers);

      for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
        headers.set(k, v);
      }

      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers
      });
    } catch (err) {
      console.error(err);

      return json(
        {
          error: "Erreur serveur",
          detail: err.message
        },
        500
      );
    }
  }
};