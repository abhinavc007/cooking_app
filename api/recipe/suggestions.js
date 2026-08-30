import Groq from 'groq-sdk';
import { attachRecipeImage } from '../../lib/recipeImageResolver.js';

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
    const { tags } = req.body;

    if (!process.env.GROQ_API_KEY) {
      return res.status(500).json({ error: 'GROQ_API_KEY is not configured on the server.' });
    }
    if (!tags || !Array.isArray(tags) || tags.length === 0) {
      return res.status(400).json({ error: 'Please provide ingredients.' });
    }

    const data = await generateAI(`
The user has these ingredients:
${tags.join(', ')}

Suggest exactly 2 different recipes.

Return this JSON structure:
{
  "recipes": [
    {
      "id": 1,
      "name": "Recipe Name",
      "match": 85,
      "time": "20 mins",
      "have": ["ingredient 1"],
      "missing": ["ingredient 2"],
      "description": "Short description",
      "servings": "2",
      "cuisine": "Cuisine or regional style",
      "category": "Major dish category",
      "mainIngredients": ["ingredient 1", "ingredient 2"],
      "ingredients": ["all ingredients with quantities"],
      "instructions": ["Step 1", "Step 2"]
    }
  ]
}
`);

    const recipesWithImages = await Promise.all(
      (data.recipes || []).map(attachRecipeImage),
    );

    return res.status(200).json(recipesWithImages);
  } catch (error) {
    console.error('AI Generation Error:', error);
    return res.status(500).json({ error: 'Failed to generate suggestions. Please try again.' });
  }
}
