import Groq from 'groq-sdk';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

async function queryMealDB(searchTerm) {
  try {
    const response = await fetch(
      `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(searchTerm.trim())}`
    );

    if (response.ok) {
      const data = await response.json();

      if (data?.meals?.length > 0 && data.meals[0].strMealThumb) {
        return data.meals[0].strMealThumb;
      }
    }
  } catch (err) {
    console.warn(`MealDB lookup error for "${searchTerm}":`, err.message);
  }

  return null;
}

async function fetchMealDBImage(dishName) {
  if (!dishName) {
    return 'https://foodish-api.com/images/rice/rice1.jpg';
  }

  let url = await queryMealDB(dishName);
  if (url) return url;

  const words = dishName
    .toLowerCase()
    .replace(/[-_]/g, ' ')
    .split(/\s+/);

  const stopWords = [
    'style',
    'classic',
    'easy',
    'homemade',
    'quick',
    'delicious',
    'authentic',
    'traditional',
    'special',
    'dish',
    'recipe',
    'meal',
    'food',
    'with',
    'and',
    'in',
    'the',
    'a',
    'of',
    'for',
  ];

  const cleanKeywords = words.filter(
    (word) => word && !stopWords.includes(word)
  );

  if (cleanKeywords.length > 1) {
    url = await queryMealDB(cleanKeywords.join(' '));
    if (url) return url;
  }

  const mainIngredient = cleanKeywords[cleanKeywords.length - 1];

  if (mainIngredient && mainIngredient.length > 2) {
    url = await queryMealDB(mainIngredient);
    if (url) return url;
  }

  const categoryMap = {
    rice: 'rice',
    biryani: 'biryani',
    pasta: 'pasta',
    pizza: 'pizza',
    burger: 'burger',
    dosa: 'dosa',
    idly: 'idly',
    samosa: 'samosa',
    chicken: 'butter-chicken',
    dessert: 'dessert',
  };

  for (const [key, category] of Object.entries(categoryMap)) {
    if (dishName.toLowerCase().includes(key)) {
      try {
        const response = await fetch(
          `https://foodish-api.com/api/images/${category}`
        );

        const data = await response.json();

        if (data?.image) return data.image;
      } catch {
        // Continue to fallback
      }
    }
  }

  return 'https://foodish-api.com/images/rice/rice1.jpg';
}

async function generateAI(prompt) {
  const completion = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    temperature: 0.7,
    messages: [
      {
        role: 'system',
        content: 'You are a master chef. Return only valid JSON.',
      },
      {
        role: 'user',
        content: prompt,
      },
    ],
    response_format: {
      type: 'json_object',
    },
  });

  return JSON.parse(completion.choices[0].message.content);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({
      error: 'Method not allowed',
    });
  }

  try {
    const { query } = req.body;

    if (!process.env.GROQ_API_KEY) {
      return res.status(500).json({
        error: 'GROQ_API_KEY is not configured on the server.',
      });
    }

    if (!query) {
      return res.status(400).json({
        error: 'Please provide a dish name.',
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

    recipe.image = await fetchMealDBImage(recipe.name || query);

    return res.status(200).json(recipe);
  } catch (error) {
    console.error('AI Generation Error:', error);

    return res.status(500).json({
      error: 'Failed to generate recipe. Please try again.',
    });
  }
}