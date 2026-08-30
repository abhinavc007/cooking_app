import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import Groq from 'groq-sdk';
import { attachRecipeImage, resolveRecipeImage } from './lib/recipeImageResolver.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3001;

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

async function generateAI(prompt) {
  const completion = await groq.chat.completions.create({
    model: 'openai/gpt-oss-20b',
    temperature: 0.7,
    messages: [
      {
        role: 'system',
        content: 'You are a master chef. Return only valid JSON.'
      },
      {
        role: 'user',
        content: prompt
      }
    ],
    response_format: {
      type: 'json_object'
    }
  });

  return JSON.parse(completion.choices[0].message.content);
}

app.get('/api/recipe-image', async (req, res) => {
  const name = String(req.query.query || req.query.name || '').trim();
  if (!name) {
    return res.status(400).json({ error: 'Please provide a recipe name.' });
  }

  try {
    const image = await resolveRecipeImage({
      name,
      description: String(req.query.description || '').trim(),
      cuisine: String(req.query.cuisine || '').trim(),
      category: String(req.query.category || '').trim(),
      mainIngredients: String(req.query.mainIngredients || '')
        .split(',')
        .map((ingredient) => ingredient.trim())
        .filter(Boolean),
    });
    return res.json(image);
  } catch (error) {
    console.error('Recipe image lookup error:', error);
    return res.status(500).json({ error: 'Failed to find a recipe image.' });
  }
});

// Generate recipe
app.post('/api/recipe', async (req, res) => {
  try {
    const { query } = req.body;

    if (!process.env.GROQ_API_KEY) {
      return res.status(500).json({
        error: 'GROQ_API_KEY is not configured on the server.'
      });
    }

    if (!query) {
      return res.status(400).json({
        error: 'Please provide a dish name.'
      });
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

    const recipeWithImage = await attachRecipeImage(recipe);

    res.json(recipeWithImage);

  } catch (error) {
    console.error('AI Generation Error:', error);

    res.status(500).json({
      error: 'Failed to generate recipe. Please try again.'
    });
  }
});

// Pantry suggestions
app.post('/api/recipe/suggestions', async (req, res) => {
  try {
    const { tags } = req.body;

    if (!process.env.GROQ_API_KEY) {
      return res.status(500).json({
        error: 'GROQ_API_KEY is not configured on the server.'
      });
    }

    if (!tags || !Array.isArray(tags) || tags.length === 0) {
      return res.status(400).json({
        error: 'Please provide ingredients.'
      });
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
      (data.recipes || []).map(attachRecipeImage)
    );

    res.json(recipesWithImages);

  } catch (error) {
    console.error('AI Generation Error:', error);

    res.status(500).json({
      error: 'Failed to generate suggestions. Please try again.'
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
