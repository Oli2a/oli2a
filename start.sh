#!/bin/bash
cd "$(dirname "$0")"

if ! command -v node >/dev/null 2>&1; then
  echo ""
  echo "  Node.js n'est pas installe."
  echo "  1. Ouvrez https://nodejs.org"
  echo "  2. Telechargez la version LTS et installez-la"
  echo "  3. Relancez ce fichier"
  echo ""
  read -r -p "Appuyez sur Entree pour fermer..."
  exit 1
fi

if [ ! -f .env ]; then
  echo "  Premiere utilisation : collez votre cle API Mistral."
  echo "  Vous pouvez la copier sur https://console.mistral.ai/"
  read -r -p "Cle API puis Entree: " KEY
  echo "MISTRAL_API_KEY=$KEY" > .env
  echo ""
fi

if [ ! -d node_modules ]; then
  echo "  Installation en cours (1-2 minutes, une seule fois)..."
  npm install
  echo ""
fi

echo "  Demarrage du Daily English Coach..."
echo "  Votre navigateur va s'ouvrir sur http://localhost:3000"
(
  sleep 4
  if command -v open >/dev/null 2>&1; then open http://localhost:3000
  else xdg-open http://localhost:3000; fi
) &
node --env-file=.env --import tsx src/server.ts
