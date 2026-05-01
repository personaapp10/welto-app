// server.js — Backend per il Creatore di Post Social
// Installa dipendenze: npm install express cors node-fetch dotenv
// Avvia: node server.js

require('dotenv').config();
const express = require('express');
const cors    = require('cors');

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public')); // metti social_post_generator.html dentro /public

app.post('/genera', async (req, res) => {
  const { idea, tone } = req.body;

  if (!idea) return res.status(400).json({ error: 'Idea mancante' });

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 1000,
        messages: [{
          role: 'user',
          content: `Sei un esperto di social media marketing italiano. Idea: "${idea}". Tono: ${tone || 'professionale'}.
Genera 3 post per Instagram (con emoji e hashtag), Facebook (coinvolgente) e LinkedIn (professionale).
Rispondi SOLO con JSON senza nulla prima o dopo:
{"instagram":"...","facebook":"...","linkedin":"..."}`
        }]
      })
    });

    const data = await response.json();
    const text = data.content.filter(i => i.type === 'text').map(i => i.text).join('');
    const posts = JSON.parse(text.replace(/```json|```/g, '').trim());
    res.json(posts);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Errore del server: ' + err.message });
  }
});

app.post('/api/groq', async (req, res) => {
  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + process.env.GROQ_API_KEY
      },
      body: JSON.stringify(req.body)
    });
    const data = await response.json();
    res.status(response.status).json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Errore proxy Groq: ' + err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server avviato su http://localhost:${PORT}`);
});
