export const config = {
  runtime: 'edge',
};

export default async function handler(req: Request) {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }

  const { attemptCount } = await req.json();

  // check if key exists
  if (!process.env.OPENROUTER_API_KEY) {
    console.error('NO API KEY FOUND');
    return new Response(JSON.stringify({ roast: 'no api key configured' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const requestBody = {
      model: 'openai/gpt-5.2-codex',
      messages: [
        {
          role: 'user',
          content: `roast someone trying to quit meditation. under 8 words. lowercase. no punctuation. attempt ${attemptCount}. be creative and unique each time. never repeat yourself.`,
        },
      ],
      max_tokens: 30,
      temperature: 1.5,
    };

    console.log('Sending request to OpenRouter...');

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://blank-app.vercel.app',
        'X-Title': 'Blank App',
      },
      body: JSON.stringify(requestBody),
    });

    console.log('Response status:', response.status);
    
    const rawText = await response.text();
    console.log('Raw response:', rawText.substring(0, 200)); // log first 200 chars

    // try to parse as JSON
    const data = JSON.parse(rawText);

    if (data.error) {
      console.error('OpenRouter error:', data.error);
      return new Response(JSON.stringify({ roast: 'api error check logs' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const roast = data.choices[0].message.content.trim().toLowerCase().replace(/[.,!?;:]/g, '');

    return new Response(JSON.stringify({ roast }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Full error:', error);
    
    const fallbacks = [
      'giving up already',
      'weak move honestly',
      'cant even last five minutes',
      'commitment issues showing',
      'quitting is your brand',
    ];
    
    return new Response(
      JSON.stringify({ roast: fallbacks[attemptCount % fallbacks.length] }), 
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}