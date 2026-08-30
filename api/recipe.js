import Groq from 'groq-sdk';
import { attachRecipeImage } from '../lib/recipeImageResolver.js';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

async function generateAI(prompt) {
  const completion = await groq.chat.completions.create({
    model: 'openai/gpt-oss-20b',
    temperature: 0.7,
    messages: [
      { role: 'system', content: 'You are a master chef. Return only valid JSON.' },
      { role: 'user', content: prompt },
    ],
    response_format: { type: 'json_object' },
  });

  return JSON.parse(completion.choices[0].message.content);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { query } = req.body;

    if (!process.env.GROQ_API_KEY) {
      return res.status(500).json({ error: 'GROQ_API_KEY is not configured on the server.' });
    }
    if (!query) {
      return res.status(400).json({ error: 'Please provide a dish name.' });
    }

    const recipe = await generateAI(`
Create a detailed recipe for: "${query}".

Return exactly this JSON structure:
{
  "name": "Full name of the dish",
  "description": "A short appetizing description.",
  "time": "45 mins",
  "servings": "4",
  "cuisine": "The cuisine or regional cooking style",
  "category": "The major dish category, such as biryani, curry, dosa, soup, or dessert",
  "mainIngredients": ["egg", "basmati rice"],
  "ingredients": ["1 cup rice", "2 eggs"],
  "instructions": ["Step 1...", "Step 2..."]
}
`);

    return res.status(200).json(await attachRecipeImage(recipe));
  } catch (error) {
    console.error('AI Generation Error:', error);
    return res.status(500).json({ error: 'Failed to generate recipe. Please try again.' });
  }
}
