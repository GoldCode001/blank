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
  const { attemptCount, userName } = req.body;

  if (!process.env.OPENROUTER_API_KEY) {
    return res.status(500).json({ roast: 'no api key configured' });
  }

  const randomSeed = Math.random().toString(36).substring(7);
  const timestamp = Date.now();

  // extract first words from recent roasts to ban them
  const bannedWords = recentRoasts.slice(-10).map(r => r.split(' ')[0]).join(', ');

  try {
    const requestBody = {
      model: 'openai/gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `you are a SAVAGE meditation app that DESTROYS users who quit early. your roasts are:
- BRUTAL and PERSONAL - make it hurt emotionally
- 8-15 words max (can be longer for maximum impact)
- use emojis strategically (💀😂🤡👶🗑️🐠📱) for maximum damage
- all lowercase, no punctuation unless it adds bite
${userName ? `- MUST include "${userName.toLowerCase()}" at the START or END naturally` : ''}
- vary your approach wildly:
  * "${userName ? userName.toLowerCase() + ', ' : ''}another dream dies with this quit 💀"
  * "your goldfish has more discipline ${userName ? userName.toLowerCase() : ''} 🐠"
  * "${userName ? userName.toLowerCase() + ' ' : ''}imagine being this weak at doing nothing"
  * "quitting is literally your whole personality ${userName ? userName.toLowerCase() : ''} 🤡"
  * "even your screen time has better commitment 📱💀"
  
WORD BANLIST - NEVER use these words that started recent roasts:
${bannedWords}

PHRASE BANLIST - these were used recently, think of COMPLETELY NEW ways:
${recentRoasts.slice(-10).join(' | ')}

seed: ${randomSeed}-${timestamp}`,
        },
        {
          role: 'user',
          content: `attempt ${attemptCount}. name: ${userName || 'user'}. they quit meditation AGAIN. destroy them with COMPLETELY NEW words and structure. ${attemptCount > 5 ? 'serial quitter' : 'new victim'} ${attemptCount > 10 ? 'genuinely sad at this point' : ''}`,
        },
      ],
      max_tokens: 60,
      temperature: 1.9,
      top_p: 0.92,
      frequency_penalty: 2.0,
      presence_penalty: 2.0,
    };

    console.log(`[${new Date().toISOString()}] Attempt ${attemptCount} - Generating roast${userName ? ` for ${userName}` : ''}...`);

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
    
    // clean up but keep emojis
    roast = roast.replace(/[.,!?;:"']/g, '').replace(/\s*huh\s*$/i, '').trim();
    
    // store to avoid repetition
    recentRoasts.push(roast);
    if (recentRoasts.length > 20) {
      recentRoasts.shift();
    }

    console.log(`[${new Date().toISOString()}] Generated: "${roast}"`);

    res.json({ roast });
  } catch (error) {
    console.error('Error:', error);
    
    const fallbacks = userName 
      ? [
          `${userName.toLowerCase()} giving up already 💀`,
          `${userName.toLowerCase()} cant last five minutes`,
          `quitting is your brand ${userName.toLowerCase()} 🤡`,
        ]
      : [
          'giving up already 💀',
          'cant even last five minutes',
          'quitting is your comfort zone 🗑️',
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