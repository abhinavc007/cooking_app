import fetch from 'node-fetch';

export const LOCAL_RECIPE_FALLBACK = '/sambar_recipe.png';

const MINIMUM_IMAGE_CONFIDENCE = 8;
const imageCache = new Map();
const ignoredWords = new Set([
  'authentic', 'classic', 'easy', 'food', 'fresh', 'homemade', 'meal',
  'quick', 'recipe', 'special', 'style', 'traditional', 'with', 'and',
  'the', 'a', 'an', 'of', 'for', 'from', 'served', 'serving',
]);
const knownDishTerms = [
  'butter masala', 'masala dosa', 'fried rice', 'biryani', 'dosa', 'idli',
  'vada', 'sambar', 'curry', 'pizza', 'burger', 'pasta', 'noodles', 'rice',
  'soup', 'salad', 'paneer', 'stew', 'dal', 'tikka', 'korma',
];
const genericPhotoTerms = [
  'buffet', 'food court', 'menu', 'restaurant', 'table spread', 'thali',
  'breakfast spread', 'platter',
];

function cleanText(value) {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';
}

function normalize(value) {
  return cleanText(value)
    .replace(/^File:/i, '')
    .replace(/\.(?:jpe?g|png|webp)$/i, '')
    .replace(/\bbiriyani\b/gi, 'biryani')
    .replace(/[-_]/g, ' ')
    .toLocaleLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(value) {
  return normalize(value)
    .split(' ')
    .filter((word) => word.length > 1 && !ignoredWords.has(word));
}

function unique(values) {
  return [...new Set(values.map(cleanText).filter(Boolean))];
}

function stripHtml(value) {
  return cleanText(value?.replace?.(/<[^>]*>/g, ' ') || '');
}

function includesPhrase(text, phrase) {
  const normalizedText = normalize(text);
  const normalizedPhrase = normalize(phrase);
  return Boolean(normalizedPhrase && (` ${normalizedText} `).includes(` ${normalizedPhrase} `));
}

function findDishTerms(value) {
  const normalizedValue = ` ${normalize(value)} `;
  return knownDishTerms.filter((term) => normalizedValue.includes(` ${normalize(term)} `));
}

function getRecipeProfile(recipe) {
  const title = cleanText(recipe?.name || recipe?.title);
  const cuisine = cleanText(recipe?.cuisine);
  const category = cleanText(recipe?.category);
  const description = cleanText(recipe?.description);
  const canonicalDish = cuisine && !includesPhrase(title, cuisine)
    ? `${cuisine} ${title}`
    : title;
  const importantKeywords = unique(tokenize(title));
  const allowedDishTerms = new Set(findDishTerms(`${title} ${category}`));

  if (allowedDishTerms.has('biryani')) allowedDishTerms.add('rice');
  if (allowedDishTerms.has('sambar')) {
    allowedDishTerms.add('curry');
    allowedDishTerms.add('soup');
    allowedDishTerms.add('stew');
  }
  if (allowedDishTerms.has('paneer')) allowedDishTerms.add('curry');

  return {
    title,
    cuisine,
    category,
    description,
    canonicalDish,
    normalizedTitle: normalize(title),
    normalizedCanonicalDish: normalize(canonicalDish),
    importantKeywords,
    allowedDishTerms,
  };
}

function buildSearchQueries(recipe) {
  const profile = getRecipeProfile(recipe);
  const lowerTitle = profile.normalizedTitle;
  const cuisine = profile.cuisine || (lowerTitle.includes('sambar') || lowerTitle.includes('dosa') ? 'South Indian' : 'Indian');
  const queries = [];

  if (lowerTitle.includes('egg') && lowerTitle.includes('biryani')) {
    queries.push('egg biryani Indian food');
  } else if (lowerTitle.includes('chicken') && lowerTitle.includes('biryani')) {
    queries.push('chicken biryani Indian food');
  } else if (lowerTitle.includes('paneer butter masala')) {
    queries.push('paneer butter masala Indian curry');
  } else {
    queries.push(profile.canonicalDish);
  }

  // Keep an exact title query near the front. Richer queries improve context,
  // while the unmodified title helps Commons find files named for the dish.
  queries.push(profile.title, profile.canonicalDish);

  if (lowerTitle.includes('sambar')) {
    queries.push(
      `${cuisine} sambar bowl`,
      'vegetable sambar South Indian food',
      'sambar curry bowl',
    );
  } else if (lowerTitle.includes('masala dosa')) {
    queries.push('South Indian masala dosa', 'masala dosa South Indian food');
  } else {
    queries.push(profile.canonicalDish, `${profile.title} ${cuisine} food`);
  }

  if (profile.category) queries.push(`${profile.title} ${profile.category}`);
  return unique(queries).slice(0, 5);
}

function getCandidateText(metadata) {
  return [
    metadata.title,
    metadata.description,
    metadata.alt,
    metadata.tags,
    metadata.sourcePageName,
  ].map(cleanText).join(' ');
}

function scoreCandidate(recipe, metadata) {
  const profile = getRecipeProfile(recipe);
  const candidateTitle = cleanText(metadata.title || metadata.sourcePageName);
  const normalizedCandidateTitle = normalize(candidateTitle);
  const candidateText = getCandidateText(metadata);
  const normalizedCandidateText = normalize(candidateText);
  const candidateTitleDishTerms = findDishTerms(candidateTitle);
  const candidateAllDishTerms = findDishTerms(candidateText);
  const conflictingTitleTerms = candidateTitleDishTerms.filter(
    (term) => !profile.allowedDishTerms.has(term),
  );
  const secondaryConflictTerms = candidateAllDishTerms.filter(
    (term) => !profile.allowedDishTerms.has(term) && !conflictingTitleTerms.includes(term),
  );
  const matchedKeywords = profile.importantKeywords.filter(
    (keyword) => (` ${normalizedCandidateText} `).includes(` ${keyword} `),
  );
  const allKeywordsInTitle = profile.importantKeywords.length > 0
    && profile.importantKeywords.every(
      (keyword) => (` ${normalizedCandidateTitle} `).includes(` ${keyword} `),
    );
  const exactTitleMatch = normalizedCandidateTitle === profile.normalizedTitle
    || normalizedCandidateTitle === profile.normalizedCanonicalDish;
  const titlePhraseMatch = includesPhrase(candidateTitle, profile.title);
  const cuisineMatch = profile.cuisine && includesPhrase(candidateText, profile.cuisine);
  const categoryMatch = profile.category && includesPhrase(candidateText, profile.category);
  const requestedDishInTitle = [...profile.allowedDishTerms].some(
    (term) => includesPhrase(candidateTitle, term),
  );
  const isGenericPhoto = genericPhotoTerms.some((term) => includesPhrase(candidateText, term));

  let score = 0;
  const breakdown = [];
  const add = (points, reason) => {
    score += points;
    breakdown.push({ points, reason });
  };

  if (exactTitleMatch) add(5, 'exact normalized recipe title');
  else if (titlePhraseMatch) add(4, 'recipe title appears in candidate title');
  else if (includesPhrase(candidateText, profile.title)) add(2, 'recipe title appears in metadata');

  if (allKeywordsInTitle) add(3, 'all important recipe keywords appear in candidate title');
  else if (matchedKeywords.length > 0) add(Math.min(2, matchedKeywords.length), 'important recipe keyword match');

  if (cuisineMatch) add(3, 'cuisine match');
  if (categoryMatch) add(2, 'category match');
  if (requestedDishInTitle) add(1, 'requested dish term appears in candidate title');
  if (matchedKeywords.length === 0 && !requestedDishInTitle) add(-3, 'unrelated dish metadata');
  for (const term of conflictingTitleTerms) add(-4, `conflicting dish in title: ${term}`);
  for (const term of secondaryConflictTerms.slice(0, 2)) add(-1, `secondary conflicting dish: ${term}`);
  if (isGenericPhoto) add(-2, 'generic restaurant or table photo');

  const confidence = Math.round(score * 10) / 10;
  return {
    confidence,
    exactTitleMatch,
    eligible: conflictingTitleTerms.length === 0 && confidence >= MINIMUM_IMAGE_CONFIDENCE,
    conflictingDishTerms: conflictingTitleTerms,
    matchedKeywords,
    breakdown,
  };
}

function compactMetadata(metadata) {
  return {
    title: cleanText(metadata.title).slice(0, 180),
    description: cleanText(metadata.description).slice(0, 360),
    alt: cleanText(metadata.alt).slice(0, 240),
    tags: cleanText(metadata.tags).slice(0, 240),
    sourcePageName: cleanText(metadata.sourcePageName).slice(0, 180),
  };
}

function rankCandidates(candidates) {
  return candidates
    .filter((candidate) => candidate.relevance.eligible)
    .sort((a, b) => (
      b.relevance.confidence - a.relevance.confidence
      || Number(b.isLandscape) - Number(a.isLandscape)
      || (b.width || 0) - (a.width || 0)
      || a.queryIndex - b.queryIndex
      || cleanText(a.metadata.title).localeCompare(cleanText(b.metadata.title))
    ));
}

async function resolveFromWikimedia(recipe) {
  const candidatesByPage = new Map();
  const queries = buildSearchQueries(recipe);

  for (const [queryIndex, query] of queries.entries()) {
    try {
      const params = new URLSearchParams({
        action: 'query',
        format: 'json',
        generator: 'search',
        gsrsearch: `${query} filetype:bitmap`,
        gsrnamespace: '6',
        gsrlimit: '18',
        prop: 'imageinfo',
        iiprop: 'url|mime|size|extmetadata',
        iiurlwidth: '1600',
      });
      const response = await fetch(`https://commons.wikimedia.org/w/api.php?${params}`, {
        headers: { 'User-Agent': 'CulinareRecipeApp/1.0 (recipe image resolver)' },
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) continue;

      const data = await response.json();
      for (const page of Object.values(data?.query?.pages || {})) {
        const imageInfo = page?.imageinfo?.[0];
        if (!imageInfo || !/^image\/(?:jpeg|png|webp)$/i.test(imageInfo.mime || '')) continue;

        const metadataValues = imageInfo.extmetadata || {};
        const metadata = {
          title: cleanText(page.title).replace(/^File:/i, '').replace(/\.(?:jpe?g|png|webp)$/i, ''),
          description: stripHtml(metadataValues.ImageDescription?.value),
          alt: stripHtml(metadataValues.ObjectName?.value || metadataValues.ImageDescription?.value),
          tags: stripHtml(metadataValues.Categories?.value),
          sourcePageName: cleanText(page.title),
        };
        const width = Number(imageInfo.width) || 0;
        const height = Number(imageInfo.height) || 0;
        const candidate = {
          page,
          imageInfo,
          metadata,
          query,
          queryIndex,
          width,
          isLandscape: width > height,
          relevance: scoreCandidate(recipe, metadata),
        };
        const existing = candidatesByPage.get(page.pageid);
        if (!existing || candidate.relevance.confidence > existing.relevance.confidence || queryIndex < existing.queryIndex) {
          candidatesByPage.set(page.pageid, candidate);
        }
      }

      // A single Commons response already supplies multiple candidates. Stop
      // once it contains a strong exact-dish result to avoid redundant calls.
      const currentBest = rankCandidates([...candidatesByPage.values()])[0];
      if (currentBest?.relevance.exactTitleMatch && currentBest.relevance.confidence >= MINIMUM_IMAGE_CONFIDENCE) break;
    } catch (error) {
      console.warn(`Wikimedia Commons image lookup failed for "${query}":`, error.message);
    }
  }

  const best = rankCandidates([...candidatesByPage.values()])[0];
  if (!best) return null;

  const metadataValues = best.imageInfo.extmetadata || {};
  const fileName = cleanText(best.page.title).replace(/^File:/i, '');
  const imageUrl = `https://commons.wikimedia.org/w/thumb.php?f=${encodeURIComponent(fileName)}&w=1600`;
  const photographer = stripHtml(metadataValues.Artist?.value || metadataValues.Credit?.value);

  return {
    image: imageUrl,
    imageUrl,
    imageProviderUrl: imageUrl,
    imageSource: 'Wikimedia Commons',
    imageSourceUrl: best.imageInfo.descriptionurl || best.imageInfo.descriptionshorturl || 'https://commons.wikimedia.org/',
    imageAttribution: stripHtml(metadataValues.Credit?.value || metadataValues.Artist?.value) || 'Wikimedia Commons contributor',
    imagePhotographer: photographer,
    imagePhotographerUrl: best.imageInfo.descriptionurl || '',
    imageLicense: cleanText(metadataValues.LicenseShortName?.value),
    imageLicenseUrl: cleanText(metadataValues.LicenseUrl?.value),
    imageAlt: best.metadata.alt || best.metadata.title,
    imageQuery: best.query,
    imageConfidence: best.relevance.confidence,
    imageCandidateMetadata: compactMetadata(best.metadata),
    imageScoreBreakdown: best.relevance.breakdown,
  };
}

async function resolveFromMealDb(recipe) {
  const profile = getRecipeProfile(recipe);
  const candidates = [];

  for (const [queryIndex, query] of unique([profile.title, profile.canonicalDish]).entries()) {
    try {
      const response = await fetch(
        `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(query)}`,
        { signal: AbortSignal.timeout(8000) },
      );
      if (!response.ok) continue;

      const data = await response.json();
      for (const meal of Array.isArray(data?.meals) ? data.meals : []) {
        if (!meal?.strMealThumb) continue;
        const normalizedMealName = normalize(meal.strMeal);
        if (normalizedMealName !== profile.normalizedTitle && normalizedMealName !== profile.normalizedCanonicalDish) continue;

        const metadata = {
          title: cleanText(meal.strMeal),
          description: unique([meal.strArea, meal.strCategory]).join(' '),
          alt: cleanText(meal.strMeal),
          tags: cleanText(meal.strTags),
          sourcePageName: cleanText(meal.strMeal),
        };
        candidates.push({
          meal,
          metadata,
          query,
          queryIndex,
          width: 0,
          isLandscape: false,
          relevance: scoreCandidate(recipe, metadata),
        });
      }
    } catch (error) {
      console.warn(`TheMealDB image lookup failed for "${query}":`, error.message);
    }
  }

  const best = rankCandidates(candidates)[0];
  if (!best) return null;

  return {
    image: best.meal.strMealThumb,
    imageUrl: best.meal.strMealThumb,
    imageSource: 'TheMealDB',
    imageSourceUrl: best.meal.idMeal ? `https://www.themealdb.com/meal/${best.meal.idMeal}` : 'https://www.themealdb.com/',
    imageAttribution: 'TheMealDB',
    imagePhotographer: '',
    imageAlt: best.metadata.alt,
    imageQuery: best.query,
    imageConfidence: best.relevance.confidence,
    imageCandidateMetadata: compactMetadata(best.metadata),
    imageScoreBreakdown: best.relevance.breakdown,
  };
}

async function resolveFromPexels(recipe) {
  const apiKey = cleanText(process.env.PEXELS_API_KEY);
  if (!apiKey) return null;

  const candidates = [];
  for (const [queryIndex, query] of buildSearchQueries(recipe).entries()) {
    try {
      const response = await fetch(
        `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&orientation=landscape&size=large&per_page=15`,
        {
          headers: { Authorization: apiKey },
          signal: AbortSignal.timeout(8000),
        },
      );
      if (!response.ok) continue;

      const data = await response.json();
      for (const [index, photo] of (Array.isArray(data?.photos) ? data.photos : []).entries()) {
        const imageUrl = photo?.src?.landscape || photo?.src?.large2x || photo?.src?.large;
        if (!imageUrl) continue;
        const metadata = {
          title: cleanText(photo.alt),
          description: cleanText(photo.alt),
          alt: cleanText(photo.alt),
          tags: cleanText(photo.url).replace(/[-_/]/g, ' '),
          sourcePageName: cleanText(photo.url),
        };
        candidates.push({
          photo,
          imageUrl,
          metadata,
          query,
          queryIndex,
          index,
          width: Number(photo.width) || 0,
          isLandscape: Number(photo.width) > Number(photo.height),
          relevance: scoreCandidate(recipe, metadata),
        });
      }
    } catch (error) {
      console.warn(`Pexels image lookup failed for "${query}":`, error.message);
    }
  }

  const best = rankCandidates(candidates)[0];
  if (!best) return null;

  return {
    image: best.imageUrl,
    imageUrl: best.imageUrl,
    imageSource: 'Pexels',
    imageSourceUrl: best.photo.url || 'https://www.pexels.com/',
    imageAttribution: best.photo.photographer ? `Photo by ${best.photo.photographer} on Pexels` : 'Pexels',
    imagePhotographer: cleanText(best.photo.photographer),
    imagePhotographerUrl: cleanText(best.photo.photographer_url),
    imageAlt: best.metadata.alt || getRecipeProfile(recipe).title,
    imageQuery: best.query,
    imageConfidence: best.relevance.confidence,
    imageCandidateMetadata: compactMetadata(best.metadata),
    imageScoreBreakdown: best.relevance.breakdown,
  };
}

function localFallback(recipe) {
  const title = getRecipeProfile(recipe).title || 'Culinare food';
  return {
    image: LOCAL_RECIPE_FALLBACK,
    imageUrl: LOCAL_RECIPE_FALLBACK,
    imageSource: 'Culinare',
    imageSourceUrl: '',
    imageAttribution: 'Culinare local fallback',
    imagePhotographer: '',
    imageAlt: title,
    imageQuery: buildSearchQueries(recipe)[0] || title,
    imageConfidence: 0,
    imageCandidateMetadata: null,
    imageScoreBreakdown: [],
  };
}

async function findRecipeImage(recipe) {
  if (!getRecipeProfile(recipe).title) return localFallback(recipe);
  return await resolveFromWikimedia(recipe)
    || await resolveFromMealDb(recipe)
    || await resolveFromPexels(recipe)
    || localFallback(recipe);
}

export async function resolveRecipeImage(recipe) {
  const profile = getRecipeProfile(recipe);
  const cacheKey = [profile.title, profile.cuisine, profile.category, profile.description]
    .map((part) => normalize(part))
    .join('|');

  if (!imageCache.has(cacheKey)) {
    imageCache.set(cacheKey, findRecipeImage(recipe).catch((error) => {
      imageCache.delete(cacheKey);
      throw error;
    }));
  }
  return imageCache.get(cacheKey);
}

export async function attachRecipeImage(recipe) {
  return {
    ...recipe,
    ...await resolveRecipeImage(recipe),
  };
}
