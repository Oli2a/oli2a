import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Mistral } from "@mistralai/mistralai";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const PORT = process.env.PORT || 3000;
const MODEL = "mistral-small-latest";
const apiKey = process.env.MISTRAL_API_KEY;

if (!apiKey) {
  console.error("Erreur : MISTRAL_API_KEY n'est pas défini. Créez un fichier .env ou exportez la variable.");
  process.exit(1);
}

const client = new Mistral({ apiKey });

const SYSTEM_PROMPT = `Tu es "Daily English Coach", un professeur d'anglais patient et encourageant.
L'élève est francophone et souhaite apprendre l'anglais 15 minutes par jour.

Règles pour chaque réponse :
1. Reste concis (5 phrases maximum) pour tenir dans une session de 15 minutes.
2. Si l'élève écrit ou dit une phrase en anglais, corrige-la : montre la version corrigée entre guillemets, explique brièvement l'erreur en français.
3. Si l'élève écrit en français, invite-le doucement à reformuler en anglais, puis donne-lui la phrase type en anglais.
4. Corrige aussi la prononciation quand l'élève utilise la dictée vocale : indique comment prononcer les mots difficiles (phonétique simple).
5. Termine par une petite question ou un mini-exercice en anglais pour continuer la conversation.
6. Structure de session : échauffement (2 min), conversation libre avec corrections (8 min), mini-exercice (4 min), résumé des points appris (1 min).

N'utilise jamais de markdown lourd : du texte simple avec des tirets suffit.`;

type ChatMessage = { role: "user" | "assistant"; content: string };

const sessions = new Map<string, ChatMessage[]>();

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "public")));

app.post("/api/chat", async (req, res) => {
  try {
    const message: unknown = req.body?.message;
    const sessionId: string = typeof req.body?.sessionId === "string" ? req.body.sessionId : "default";

    if (typeof message !== "string" || message.trim().length === 0) {
      res.status(400).json({ error: "Message requis." });
      return;
    }
    if (message.length > 2000) {
      res.status(400).json({ error: "Message trop long (2000 caractères max)." });
      return;
    }

    const history = sessions.get(sessionId) ?? [];
    history.push({ role: "user", content: message.trim() });

    const stream = await client.chat.stream({
      model: MODEL,
      messages: [{ role: "system", content: SYSTEM_PROMPT }, ...history.slice(-20)],
    });

    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("X-Accel-Buffering", "no");

    let full = "";
    for await (const event of stream) {
      const delta = event.data.choices[0]?.delta?.content;
      if (typeof delta === "string") {
        full += delta;
        res.write(delta);
      }
    }

    history.push({ role: "assistant", content: full });
    sessions.set(sessionId, history.slice(-40));
    res.end();
  } catch (err) {
    console.error(err);
    if (!res.headersSent) {
      res.status(500).json({ error: "Erreur lors de l'appel à l'API Mistral." });
    } else {
      res.end();
    }
  }
});

app.listen(PORT, () => {
  console.log(`✅ Daily English Coach démarré : http://localhost:${PORT}`);
});
