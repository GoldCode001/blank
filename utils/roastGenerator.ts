
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

export async function generateRoast(attemptCount: number): Promise<string> {
  try {
    const response = await fetch('/api/generate-roast', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ attemptCount }),
    });

    const data = await response.json();
    return data.roast;
  } catch (error) {
    console.error('Error generating roast:', error);
    const fallbacks = [
      "weak",
      "pathetic",
      "embarrassing",
      "commitment issues much",
      "your ancestors are disappointed",
      "this is why you dont finish things",
      "cant even sit still for 5 minutes",
    ];
    return fallbacks[attemptCount % fallbacks.length];
  }
}