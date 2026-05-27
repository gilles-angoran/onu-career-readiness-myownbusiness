# Déploiement Cloudflare — guide simple

## 0. Pré-requis

Tu dois avoir :

- Node.js installé.
- Un compte Cloudflare gratuit.
- Le dossier de l'application sur ton ordinateur.

## 1. Installer les dépendances

Dans le dossier du projet :

```bash
npm install
```

## 2. Se connecter à Cloudflare

```bash
npx wrangler login
```

Une page navigateur va s'ouvrir. Connecte-toi à ton compte Cloudflare et autorise Wrangler.

## 3. Créer la base D1

```bash
npx wrangler d1 create onu-career-db
```

Cloudflare va afficher une configuration avec un `database_id`.
Copie ce `database_id` et colle-le dans `wrangler.toml` à la place de :

```text
REPLACE_WITH_YOUR_D1_DATABASE_ID
```

## 4. Appliquer les migrations D1

```bash
npx wrangler d1 migrations apply onu-career-db --remote
```

Cela crée les tables :

- `diagnoses`
- `leads`
- `attempts`

## 5. Configurer les secrets admin

Ne mets pas les mots de passe directement dans le code.
Utilise ces commandes :

```bash
npx wrangler secret put ADMIN_PASSWORD
```

Entre un vrai mot de passe fort.

Puis :

```bash
npx wrangler secret put ADMIN_SECRET
```

Entre une longue phrase secrète, par exemple une phrase de 40 caractères ou plus.

## 6. Configurer l'email automatique Brevo

Si tu veux que le client reçoive un email à chaque nouveau prospect :

```bash
npx wrangler secret put BREVO_API_KEY
```

Puis dans `wrangler.toml`, modifie :

```toml
CLIENT_EMAIL = "email-du-client@example.com"
FROM_EMAIL = "email-verifie@example.com"
FROM_NAME = "ONU Career Readiness Engine"
```

Si tu ne configures pas Brevo, l'application fonctionne quand même. Les leads seront visibles dans le backoffice.

## 7. Configurer WhatsApp et les liens commerciaux

Dans `wrangler.toml`, modifie :

```toml
CLIENT_WHATSAPP = "225XXXXXXXXXX"
PACK_FONDATIONS_URL = "https://..."
PACK_APPLICATION_URL = "https://..."
PACK_STRATEGIE_URL = "https://..."
PACK_INTERVIEW_URL = "https://..."
```

Le numéro WhatsApp doit être au format international sans `+`.

## 8. Déployer l'application

```bash
npx wrangler deploy
```

Cloudflare donnera un lien du type :

```text
https://onu-career-readiness-engine.<ton-compte>.workers.dev
```

## 9. Tester

Teste :

- page d'accueil ;
- questionnaire complet ;
- résultats ;
- capture lead ;
- rapport ;
- bouton WhatsApp ;
- backoffice admin ;
- export CSV.

Backoffice :

```text
https://ton-lien.workers.dev/admin.html
```

## 10. Livraison client

À remettre au client :

- lien public du simulateur ;
- lien admin ;
- identifiants admin ;
- mini guide d'utilisation ;
- consigne de ne pas partager le mot de passe admin.

## Limite honnête

Cette version est beaucoup plus adaptée à Cloudflare que l'ancienne application Node classique.
Le scoring est côté serveur et les leads sont stockés dans D1.
Cependant, aucune application web n'est impossible à copier à 100% côté interface. La vraie valeur protégée ici est le moteur de scoring côté serveur + les données + l'administration.
