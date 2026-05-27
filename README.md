# ONU Career Readiness Engine™ — Version Cloudflare

Cette version est conçue pour Cloudflare Workers + D1.
Elle remplace l'ancienne logique Node/Express classique par une architecture serverless plus adaptée à Cloudflare.

## Ce qui est inclus

- Interface premium responsive.
- Parcours utilisateur en 12 écrans.
- 26 questions.
- Moteur de scoring côté serveur.
- Score global sur 100.
- 5 piliers : Compréhension ONU, Compétitivité Profil, Préparation Candidature, Stratégie ONU, Préparation Entretien.
- Détection automatique des risques.
- Forces détectées.
- Profil utilisateur automatique.
- Projection carrière ONU.
- Recommandations commerciales dynamiques.
- Capture Nom / Email / WhatsApp.
- Stockage des leads dans Cloudflare D1.
- Backoffice admin.
- Export CSV.
- Rapport imprimable en PDF via le navigateur.
- Envoi email client via Brevo si la clé API est configurée.
- Lien WhatsApp dynamique.
- Limitation des diagnostics gratuits par jour.
- Base anti-copie front-end.

## Architecture

```text
public/               Interface utilisateur
src/worker.js         Backend Cloudflare Worker + moteur de scoring
migrations/           Schéma Cloudflare D1
wrangler.toml         Configuration Cloudflare
```

## Test local rapide

```bash
npm install
cp .dev.vars.example .dev.vars
npm run db:migrate:local
npm run dev
```

Puis ouvrir :

```text
http://localhost:8787
```

Backoffice :

```text
http://localhost:8787/admin.html
```

Identifiants locaux si tu gardes `.dev.vars.example` :

```text
Utilisateur : admin
Mot de passe : change-moi-vite
```

## Important avant livraison client

À modifier obligatoirement :

- `CLIENT_NAME`
- `CLIENT_WHATSAPP`
- `CLIENT_EMAIL`
- `ADMIN_PASSWORD`
- `ADMIN_SECRET`
- les liens produits : `PACK_FONDATIONS_URL`, `PACK_APPLICATION_URL`, `PACK_STRATEGIE_URL`, `PACK_INTERVIEW_URL`

Les secrets ne doivent jamais être écrits publiquement dans le code.
