// src/utils/groceryUtils.js

const CATEGORY_KEYWORDS = {
  Vegetables: [
    'onion', 'garlic', 'tomato', 'potato', 'carrot', 'spinach', 'ginger',
    'chili', 'chilli', 'pepper', 'capsicum', 'cucumber', 'cabbage', 'cauliflower',
    'coriander', 'cilantro', 'mint', 'mushroom', 'lemon', 'lime', 'pea', 'eggplant'
  ],
  Fruits: [
    'apple', 'banana', 'orange', 'berry', 'strawberry', 'mango', 'pineapple',
    'grape', 'avocado', 'lemon', 'lime', 'coconut'
  ],
  Dairy: [
    'milk', 'butter', 'cheese', 'paneer', 'curd', 'yogurt', 'yoghurt',
    'cream', 'ghee', 'mayonnaise'
  ],
  'Meat & Seafood': [
    'chicken', 'mutton', 'beef', 'pork', 'fish', 'prawn', 'shrimp',
    'egg', 'eggs', 'lamb', 'salmon', 'tuna'
  ],
  'Grains & Staples': [
    'rice', 'flour', 'atta', 'maida', 'dal', 'dhal', 'lentil', 'bread',
    'pasta', 'noodle', 'oil', 'sugar', 'salt', 'oats', 'semolina', 'rawa'
  ],
  'Spices & Seasonings': [
    'turmeric', 'cumin', 'mustard', 'cardamom', 'cinnamon', 'clove',
    'coriander powder', 'chili powder', 'garam masala', 'hing', 'asafoetida',
    'fenugreek', 'black pepper', 'bay leaf', 'oregano', 'basil'
  ]
};

/**
 * Categorize ingredient by name matching against keyword maps
 */
export const categorizeIngredient = (name) => {
  const lowerName = name.toLowerCase();
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some((kw) => lowerName.includes(kw))) {
      return category;
    }
  }
  return 'Other';
};

/**
 * Standardize name for grouping (lowercase & strip simple trailing 's')
 */
const normalizeIngredientName = (name) => {
  let cleaned = name.trim().toLowerCase();
  if (cleaned.endsWith('s') && !cleaned.endsWith('ss')) {
    cleaned = cleaned.slice(0, -1);
  }
  return cleaned;
};

/**
 * Parses ingredient string into quantity, unit, and item name
 * Example: "2 tbsp olive oil" -> { qty: 2, unit: "tbsp", name: "olive oil" }
 */
export const parseIngredient = (rawString) => {
  const trimmed = rawString.trim();
  const qtyMatch = trimmed.match(/^(\d+(?:\.\d+)?(?:\s*[/ -]\s*\d+(?:\.\d+)?)?)\s*(.*)$/);

  if (!qtyMatch) {
    return {
      qty: 1,
      unit: '',
      name: trimmed,
      category: categorizeIngredient(trimmed)
    };
  }

  const rawQty = qtyMatch[1].trim();
  const remainder = qtyMatch[2].trim();

  let qty = 1;
  if (rawQty.includes('/')) {
    const parts = rawQty.split(/\s+/);
    if (parts.length === 2) {
      const [num, den] = parts[1].split('/');
      qty = parseFloat(parts[0]) + parseFloat(num) / parseFloat(den);
    } else {
      const [num, den] = rawQty.split('/');
      qty = parseFloat(num) / parseFloat(den);
    }
  } else {
    qty = parseFloat(rawQty) || 1;
  }

  const unitMap = {
    tablespoon: 'tbsp', tablespoons: 'tbsp', tbsp: 'tbsp',
    teaspoon: 'tsp', teaspoons: 'tsp', tsp: 'tsp',
    cup: 'cup', cups: 'cup',
    gram: 'g', grams: 'g', g: 'g',
    kilogram: 'kg', kilograms: 'kg', kg: 'kg',
    milliliter: 'ml', milliliters: 'ml', ml: 'ml',
    liter: 'l', liters: 'l', l: 'l',
    ounce: 'oz', ounces: 'oz', oz: 'oz',
    pound: 'lb', pounds: 'lb', lb: 'lb', lbs: 'lb',
    clove: 'clove', cloves: 'clove',
    pinch: 'pinch', pinches: 'pinch',
    piece: 'piece', pieces: 'piece',
    can: 'can', cans: 'can',
    slice: 'slice', slices: 'slice',
  };
  
  const words = remainder.split(/\s+/);
  let unit = '';
  let name = remainder;
  const leadWord = words[0]?.toLowerCase();

  if (words.length > 1 && leadWord && unitMap[leadWord]) {
    unit = unitMap[leadWord];
    name = words.slice(1).join(' ');
  }

  return {
    qty,
    unit,
    name,
    category: categorizeIngredient(name)
  };
};

/**
 * Smart-combines list of new raw ingredients into existing state list
 */
export const combineGroceryItems = (existingItems = [], newRawIngredients = []) => {
  const itemMap = new Map();
  const orderKeys = [];

  const parseItem = (input) => {
    let rawStr = '';
    let isChecked = false;
    let category = '';
    let existingId = null;

    if (typeof input === 'string') {
      rawStr = input;
    } else if (input && typeof input === 'object') {
      isChecked = Boolean(input.checked || input.completed);
      category = input.category || '';
      existingId = input.id || null;

      if (input.quantity && input.name) {
        rawStr = input.quantity === 'As needed' ? input.name : `${input.quantity} ${input.name}`;
      } else {
        rawStr = input.name || input.text || '';
      }
    }

    const parsed = parseIngredient(rawStr);
    const key = normalizeIngredientName(parsed.name);
    return {
      ...parsed,
      key,
      category: category || parsed.category || categorizeIngredient(parsed.name),
      checked: isChecked,
      id: existingId
    };
  };

  // 1. Process existing items
  existingItems.forEach((item) => {
    const parsed = parseItem(item);
    if (!parsed.key) return;

    if (!itemMap.has(parsed.key)) {
      itemMap.set(parsed.key, {
        id: parsed.id || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: parsed.name,
        qty: parsed.qty,
        unit: parsed.unit,
        key: parsed.key,
        category: parsed.category,
        checked: parsed.checked,
      });
      orderKeys.push(parsed.key);
    } else {
      const existing = itemMap.get(parsed.key);
      if (existing.unit === parsed.unit || !existing.unit || !parsed.unit) {
        existing.qty += parsed.qty;
        if (!existing.unit && parsed.unit) existing.unit = parsed.unit;
      }
      if (parsed.checked) existing.checked = true;
    }
  });

  // 2. Process incoming new raw items
  newRawIngredients.forEach((rawStr) => {
    const parsed = parseItem(rawStr);
    if (!parsed.key) return;

    if (itemMap.has(parsed.key)) {
      const existing = itemMap.get(parsed.key);
      if (existing.unit === parsed.unit || !existing.unit || !parsed.unit) {
        existing.qty += parsed.qty;
        if (!existing.unit && parsed.unit) existing.unit = parsed.unit;
      } else {
        existing.qtyNote = (existing.qtyNote ? existing.qtyNote + ', ' : '') + `${parsed.qty} ${parsed.unit || ''}`.trim();
      }
    } else {
      itemMap.set(parsed.key, {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: parsed.name,
        qty: parsed.qty,
        unit: parsed.unit,
        key: parsed.key,
        category: parsed.category,
        checked: false,
      });
      orderKeys.push(parsed.key);
    }
  });

  // 3. Format into final items array
  return orderKeys.map((key) => {
    const item = itemMap.get(key);

    let displayName = item.name;
    if (item.qty > 1 && !item.unit && !displayName.toLowerCase().endsWith('s') && !displayName.toLowerCase().endsWith('es')) {
      displayName = `${displayName}s`;
    }

    let quantityStr = '';
    if (item.unit) {
      const displayUnit = item.qty > 1 && item.unit === 'cup' ? 'cups' : (item.qty > 1 && item.unit === 'clove' ? 'cloves' : item.unit);
      quantityStr = `${item.qty} ${displayUnit}`;
    } else {
      quantityStr = `${item.qty}`;
    }

    if (item.qtyNote) {
      quantityStr += ` (+ ${item.qtyNote})`;
    }

    return {
      id: item.id,
      name: displayName,
      quantity: quantityStr,
      key: item.key,
      category: item.category,
      checked: item.checked,
    };
  });
};