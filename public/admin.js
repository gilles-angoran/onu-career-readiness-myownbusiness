const $ = (sel) => document.querySelector(sel);

async function init() {
  $("#login-form").addEventListener("submit", login);
  $("#logout-btn").addEventListener("click", logout);
  await loadAdmin();
}

async function login(e) {
  e.preventDefault();
  const form = new FormData(e.currentTarget);
  const response = await fetch("/api/admin/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ username: form.get("username"), password: form.get("password") })
  });
  const data = await response.json();
  if (!response.ok) {
    $("#login-status").textContent = data.error || "Connexion impossible.";
    return;
  }
  await loadAdmin();
}

async function logout() {
  await fetch("/api/admin/logout", { method: "POST" });
  $("#admin-section").classList.add("hidden");
  $("#login-section").classList.remove("hidden");
}

async function loadAdmin() {
  const [statsRes, leadsRes] = await Promise.all([
    fetch("/api/admin/stats"),
    fetch("/api/admin/leads")
  ]);
  if (!statsRes.ok || !leadsRes.ok) {
    $("#login-section").classList.remove("hidden");
    $("#admin-section").classList.add("hidden");
    return;
  }
  const stats = await statsRes.json();
  const leads = await leadsRes.json();
  $("#login-section").classList.add("hidden");
  $("#admin-section").classList.remove("hidden");
  $("#stat-total").textContent = stats.total_leads;
  $("#stat-score").textContent = `${stats.average_score}/100`;
  $("#stat-week").textContent = stats.leads_7_days;
  $("#leads-body").innerHTML = leads.leads.map(row).join("") || `<tr><td colspan="9">Aucun lead pour le moment.</td></tr>`;
}

function row(l) {
  return `<tr>
    <td>${formatDate(l.created_at)}</td>
    <td>${escapeHtml(l.name)}</td>
    <td>${escapeHtml(l.email)}</td>
    <td>${escapeHtml(l.whatsapp)}</td>
    <td><strong>${l.score_global}/100</strong></td>
    <td>${escapeHtml(l.niveau)}</td>
    <td>${escapeHtml(l.profile)}</td>
    <td>${(l.risks || []).map(x => escapeHtml(x.title)).join("<br>")}</td>
    <td>${(l.recommendations || []).map(x => escapeHtml(x.title)).join("<br>")}</td>
  </tr>`;
}

function formatDate(d) {
  try { return new Date(d).toLocaleString("fr-FR"); } catch { return d; }
}
function escapeHtml(str) {
  return String(str ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#039;");
}

init();
