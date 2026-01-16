export async function generateRoast(attemptCount: number, userName?: string): Promise<string> {
  try {
    const response = await fetch('https://blank-production-007d.up.railway.app/api/generate-roast', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ attemptCount, userName }),
    });

    const data = await response.json();
    return data.roast;
  } catch (error) {
    console.error('Error generating roast:', error);
    const fallbacks = [
      "weak move honestly",
      "cant even last five minutes",
      "commitment issues showing",
      "quitting is your brand",
      "your phone has better focus",
      "gave up before you started",
    ];
    return fallbacks[attemptCount % fallbacks.length];
  }
}