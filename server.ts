import express from 'express';
import { fileURLToPath } from 'url';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json());

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

app.post('/api/parse-context', async (req, res) => {
  try {
    const { rawText, sourceAssistant } = req.body;
    
    if (!rawText) {
      return res.status(400).json({ error: 'rawText is required' });
    }

    const systemInstruction = `You are an expert AI context extractor and migration assistant.
The user wants to convert raw chat logs, memory notes, or assistant history into a strictly formatted migration output with these 5 categories in this exact order:
1. Demographics information: Preferred names, profession, education and general residence.
2. Interests and preferences: Sustained, active engagements (not just owning an object or a one-time purchase).
3. Relationships: Confirmed, sustained relationships.
4. Dated events, projects and plans: A log of significant, recent activities.
5. Instructions: Rules that the user explicitly asked to follow going forwards ('always do X', 'never do Y' and corrections to behaviour). Only include rules from stored memories, not from conversations.

CRITICAL PRONOUN RULES:
- Avoid using ANY first-person pronouns (I, my, me, mine) and ANY second-person pronouns (you, your, yours).
- Instead, refer to the individual as 'the user' or use neutral phrasing.
- Preserve the user's words verbatim where possible, especially for instructions and preferences.

FORMAT REQUIREMENT:
Divide the content into labelled sections using the categories above. Try to include verbatim quotes from prompts that justify each entry. Structure each entry using this format:
The user's name is <name>.
- Evidence: User said 'call me <name>'. Date: [YYYY-MM-DD].

Also, at the very end of the output, complete the sentence:
Imported from: ${sourceAssistant || 'ChatGPT'}

Return a JSON object containing the formatted text block and extracted structured items.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: `Please extract and format the context from the following raw notes/chat history:\n\n${rawText}`,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            formattedOutput: {
              type: Type.STRING,
              description: "The complete final text output formatted precisely according to the prompt instructions, including the 5 categories and ending with 'Imported from: [source]'"
            }
          },
          required: ["formattedOutput"]
        }
      }
    });

    const data = JSON.parse(response.text || '{}');
    res.json(data);
  } catch (err: any) {
    console.error('Error parsing context:', err);
    res.status(500).json({ error: err.message || 'Failed to parse context' });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${port}`);
  });
}

startServer();
