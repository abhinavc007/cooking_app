import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import Groq from 'groq-sdk';
import fetch from 'node-fetch';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3001;

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

// Helper to hit TheMealDB API
async function queryMealDB(searchTerm) {
  try {
    const response = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(searchTerm.trim())}`);
    if (response.ok) {
      const data = await response.json();
      if (data && data.meals && data.meals.length > 0 && data.meals[0].strMealThumb) {
        return data.meals[0].strMealThumb;
      }
    }
  } catch (err) {
    console.warn(`MealDB lookup error for "${searchTerm}":`, err.message);
  }
  return null;
}

// Multi-tier smart food image fetcher (TheMealDB -> Keyword Fallback -> Foodish API)
async function fetchMealDBImage(dishName) {
  if (!dishName) return 'https://foodish-api.com/images/rice/rice1.jpg';

  // 1. Try exact name on TheMealDB
  let url = await queryMealDB(dishName);
  if (url) return url;

  // 2. Clean up AI prefixes like "Chinese-Style Fried Rice" -> "Fried Rice"
  const words = dishName.toLowerCase().replace(/[-_]/g, ' ').split(/\s+/);
  const stopWords = ['style', 'classic', 'easy', 'homemade', 'quick', 'delicious', 'authentic', 'traditional', 'special', 'dish', 'recipe', 'meal', 'food', 'with', 'and', 'in', 'the', 'a', 'of', 'for'];
  const cleanKeywords = words.filter(w => w && !stopWords.includes(w));
  
  if (cleanKeywords.length > 1) {
    const simplifiedQuery = cleanKeywords.join(' ');
    url = await queryMealDB(simplifiedQuery);
    if (url) return url;
  }

  // 3. Try last core dish word (e.g., "rice", "pizza", "pasta", "curry")
  const mainIngredient = cleanKeywords[cleanKeywords.length - 1];
  if (mainIngredient && mainIngredient.length > 2) {
    url = await queryMealDB(mainIngredient);
    if (url) return url;
  }

  // 4. Foodish API Fallback based on dish keywords
  const categoryMap = {
    rice: 'rice', biryani: 'biryani', pasta: 'pasta', pizza: 'pizza',
    burger: 'burger', dosa: 'dosa', idly: 'idly', samosa: 'samosa',
    chicken: 'butter-chicken', dessert: 'dessert'
  };

  for (const [key, cat] of Object.entries(categoryMap)) {
    if (dishName.toLowerCase().includes(key)) {
      try {
        const res = await fetch(`https://foodish-api.com/api/images/${cat}`);
        const data = await res.json();
        if (data && data.image) return data.image;
      } catch (e) { /* ignore fallback errors */ }
    }
  }

  // 5. Ultimate fallback: Guaranteed food image (never a landscape or tree)
  return 'https://foodish-api.com/images/rice/rice1.jpg';
}

async function generateAI(prompt) {
  const completion = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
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
  "ingredients": ["1 cup rice", "2 eggs"],
  "instructions": ["Step 1...", "Step 2..."]
}
`);

    // Fetch real image using smart pipeline
    recipe.image = await fetchMealDBImage(recipe.name || query);

    res.json(recipe);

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
      "ingredients": ["all ingredients with quantities"],
      "instructions": ["Step 1", "Step 2"]
    }
  ]
}
`);

    // Fetch images for suggested recipes
    const recipesWithImages = await Promise.all(
      (data.recipes || []).map(async (recipe) => ({
        ...recipe,
        image: await fetchMealDBImage(recipe.name)
      }))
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