import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import fetch from 'node-fetch';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// middleware
app.use(cors());
app.use(express.json());

// store recent roasts to avoid repetition
const recentRoasts = [];

app.post('/api/generate-roast', async (req, res) => {
  const { attemptCount } = req.body;

  if (!process.env.OPENROUTER_API_KEY) {
    return res.status(500).json({ roast: 'no api key configured' });
  }

  // add randomness to force diversity
  const randomSeed = Math.random().toString(36).substring(7);
  const timestamp = Date.now();

  try {
    const requestBody = {
      model: 'openai/gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `you roast people who quit meditation sessions. rules:
1. NEVER repeat roasts. be wildly creative
2. under 8 words total
3. all lowercase, no punctuation
4. vary styles: sarcastic, philosophical, savage, absurd
5. banned words: weak, pathetic, embarrassing, ancestors, commitment

recent roasts to AVOID: ${recentRoasts.slice(-10).join(', ')}

seed: ${randomSeed}-${timestamp}`,
        },
        {
          role: 'user',
          content: `attempt ${attemptCount}. someone quit meditation early. roast them uniquely. ${attemptCount > 5 ? 'they keep failing' : 'new quitter'} ${attemptCount > 10 ? 'absolutely pathetic at this point' : ''}`,
        },
      ],
      max_tokens: 40,
      temperature: 1.7,
      top_p: 0.95,
      frequency_penalty: 2.0,
      presence_penalty: 2.0,
    };

    console.log(`[${new Date().toISOString()}] Attempt ${attemptCount} - Generating roast...`);

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://blank-app.railway.app',
        'X-Title': 'Blank App',
      },
      body: JSON.stringify(requestBody),
    });

    const data = await response.json();

    if (data.error) {
      console.error('OpenRouter error:', data.error);
      return res.status(500).json({ roast: 'api error occurred' });
    }

    let roast = data.choices[0].message.content.trim().toLowerCase();
    
    // clean up
    roast = roast.replace(/[.,!?;:"']/g, '');
    
    // store to avoid repetition
    recentRoasts.push(roast);
    if (recentRoasts.length > 20) {
      recentRoasts.shift();
    }

    console.log(`[${new Date().toISOString()}] Generated: "${roast}"`);

    res.json({ roast });
  } catch (error) {
    console.error('Error:', error);
    
    const fallbacks = [
      'giving up already',
      'cant even last five minutes',
      'quitting is your comfort zone',
      'impressive lack of discipline',
      'your phone has better focus',
      'even goldfish outlast you',
    ];
    
    res.status(500).json({ roast: fallbacks[attemptCount % fallbacks.length] });
  }
});

// health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`🔥 Backend running on port ${PORT}`);
});


PORT=3000