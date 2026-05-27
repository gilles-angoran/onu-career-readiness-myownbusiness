# Mini guide client — ONU Career Readiness Engine™

## 1. Utilisation côté prospect

Le prospect reçoit le lien public du simulateur.
Il répond aux questions, lance l'analyse, consulte ses résultats, découvre les solutions recommandées, puis laisse son nom, son email et son WhatsApp pour recevoir son rapport.

## 2. Données collectées

Quand le prospect soumet le formulaire, les informations suivantes sont enregistrées :

- nom ;
- email ;
- WhatsApp ;
- score global ;
- niveau ;
- profil détecté ;
- risques ;
- recommandations ;
- date.

## 3. Backoffice admin

Le client peut se connecter à :

```text
https://votre-lien-cloudflare.workers.dev/admin.html
```

Il peut :

- voir les prospects ;
- voir les scores ;
- voir les recommandations ;
- exporter les données en CSV.

## 4. Suivi commercial

Les prospects faibles ou moyens sont automatiquement orientés vers les packs adaptés :

- Pack Fondations ONU ;
- Pack Application Mastery ;
- Pack Positionnement Stratégique ;
- Pack Interview Success.

Le bouton WhatsApp permet au prospect de contacter directement le cabinet.

## 5. Rapport PDF

Le prospect peut enregistrer son rapport en PDF avec le bouton d'impression du navigateur.
