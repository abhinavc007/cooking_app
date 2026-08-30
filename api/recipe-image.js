import { resolveRecipeImage } from '../lib/recipeImageResolver.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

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
    return res.status(200).json(image);
  } catch (error) {
    console.error('Recipe image lookup error:', error);
    return res.status(500).json({ error: 'Failed to find a recipe image.' });
  }
}
