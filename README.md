# Daily English Coach 🇬🇧

App web minimale pour apprendre l'anglais **15 minutes par jour**, avec **correction orale et écrite**, propulsée par l'API Mistral (`mistral-small-latest`) via le SDK TypeScript officiel.

## Fonctionnalités

- **Chat simple** avec un coach d'anglais (réponses en streaming)
- **Correction écrite** : chaque phrase en anglais est corrigée avec explication en français
- **Correction orale** : dictée vocale (bouton 🎤, Web Speech API) + conseils de prononciation
- **Synthèse vocale** : le coach lit ses réponses en anglais pour travailler l'oreille
- **Minuteur 15 min** intégré avec structure de session (échauffement → conversation → exercice → résumé)
- La clé API reste **uniquement côté serveur** (le navigateur ne la voit jamais)

## Structure

```
├── src/server.ts      # Serveur Express + SDK Mistral (clé API ici uniquement)
├── public/index.html  # Interface de chat (dictée vocale + synthèse + minuteur)
├── .env.example       # Modèle de configuration
└── package.json
```

## Installation

```bash
npm install
```

## Configuration

Créez un fichier `.env` ou exportez la variable d'environnement :

```bash
cp .env.example .env
# puis éditez .env avec votre clé depuis https://console.mistral.ai/
export MISTRAL_API_KEY="votre-cle-reelle"
```

Pour charger automatiquement un fichier `.env`, vous pouvez utiliser :

```bash
node --env-file=.env --import tsx src/server.ts
```

## Lancement en local

Mode développement (rechargement auto) :

```bash
npm run dev
```

Ou en production :

```bash
npm run build
npm start
```

Ouvrez ensuite **http://localhost:3000**.

> Note : la dictée vocale (🎤) nécessite Chrome ou Edge ; elle fonctionne sur `http://localhost` sans HTTPS.

## API

`POST /api/chat` — corps : `{ "message": "...", "sessionId": "..." }` (sessionId optionnel, gère l'historique de conversation côté serveur). Réponse : texte en streaming.
