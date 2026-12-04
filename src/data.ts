/* Smart Leftover & Ingredient Tracker — shared data model and rule-based engine.
   This mirrors the Java models/services in the bundled downloadable project. */

export type Category =
  | 'Vegetables' | 'Fruits' | 'Dairy' | 'Meat & Poultry'
  | 'Bakery' | 'Grains' | 'Pantry';

export interface Ingredient {
  id: string;
  name: string;
  category: Category;
  quantity: number;
  unit: string;
  purchaseDate: string;
  expiryDate: string;
  location: string;
  notes: string;
}

export type LeftoverStatus = 'available' | 'consumed' | 'wasted';
export interface Leftover {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  preparedDate: string;
  useByDate: string;
  status: LeftoverStatus;
  source: string;
  notes: string;
}

export interface ShoppingItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  purchased: boolean;
  source: string;
}

export interface Activity {
  id: string;
  action: string;
  detail: string;
  time: string;
  kind: 'add' | 'consume' | 'waste' | 'shop' | 'system';
}

export interface RecipeIngredient { name: string; quantity: number; unit: string }
export interface Recipe {
  id: string;
  name: string;
  image: string;
  time: number;
  difficulty: 'Easy' | 'Medium' | 'Intermediate';
  description: string;
  ingredients: RecipeIngredient[];
  instructions: string[];
}

export const CATEGORIES: Category[] = ['Vegetables', 'Fruits', 'Dairy', 'Meat & Poultry', 'Bakery', 'Grains', 'Pantry'];
export const CATEGORY_IMAGE: Record<Category, string> = {
  Vegetables: '/images/vegetables.jpg',
  Fruits: '/images/ingredients.jpg',
  Dairy: '/images/dairy.jpg',
  'Meat & Poultry': '/images/ingredients.jpg',
  Bakery: '/images/bakery.jpg',
  Grains: '/images/pasta.jpg',
  Pantry: '/images/ingredients.jpg',
};
export const CATEGORY_EMOJI: Record<Category, string> = {
  Vegetables: '🥦', Fruits: '🍎', Dairy: '🥛', 'Meat & Poultry': '🍗',
  Bakery: '🥖', Grains: '🌾', Pantry: '🫙',
};
export const UNITS = ['pcs', 'kg', 'g', 'litre', 'ml', 'cups', 'pack', 'tbsp'];

export const RECIPES: Recipe[] = [
  { id: 'r1', name: 'Vegetable Fried Rice', image: '/images/fried-rice.jpg', time: 20, difficulty: 'Easy',
    description: 'A quick, satisfying bowl of rice tossed with crisp vegetables and egg.',
    ingredients: [{ name: 'Rice', quantity: 2, unit: 'cups' }, { name: 'Egg', quantity: 2, unit: 'pcs' }, { name: 'Carrot', quantity: 1, unit: 'pcs' }, { name: 'Peas', quantity: 1, unit: 'cup' }, { name: 'Onion', quantity: 1, unit: 'pcs' }],
    instructions: ['Cook rice and let it cool completely.', 'Scramble the eggs in a hot pan and set aside.', 'Sauté onion, carrot and peas for 4 minutes.', 'Add rice, eggs and soy sauce; toss well for 5 minutes.', 'Serve hot with spring onions.'] },
  { id: 'r2', name: 'Tomato Omelette', image: '/images/omelette.jpg', time: 12, difficulty: 'Easy',
    description: 'Soft eggs folded around juicy tomatoes and herbs.',
    ingredients: [{ name: 'Egg', quantity: 3, unit: 'pcs' }, { name: 'Tomato', quantity: 2, unit: 'pcs' }, { name: 'Onion', quantity: 1, unit: 'pcs' }, { name: 'Cheese', quantity: 50, unit: 'g' }],
    instructions: ['Chop tomatoes and onions finely.', 'Whisk eggs with salt and pepper.', 'Cook onions and tomatoes in a little oil until soft.', 'Pour in eggs, sprinkle cheese and cover for 3 minutes.', 'Fold and serve with toast.'] },
  { id: 'r3', name: 'Vegetable Sandwich', image: '/images/sandwich.jpg', time: 10, difficulty: 'Easy',
    description: 'Layered bread with fresh vegetables and cheese.',
    ingredients: [{ name: 'Bread', quantity: 4, unit: 'slices' }, { name: 'Cheese', quantity: 4, unit: 'slices' }, { name: 'Tomato', quantity: 1, unit: 'pcs' }, { name: 'Cucumber', quantity: 1, unit: 'pcs' }, { name: 'Lettuce', quantity: 1, unit: 'pcs' }],
    instructions: ['Wash and slice all vegetables.', 'Toast the bread lightly.', 'Layer cheese, lettuce, tomato and cucumber.', 'Season, close the sandwich and cut diagonally.'] },
  { id: 'r4', name: 'Pasta Primavera', image: '/images/pasta.jpg', time: 25, difficulty: 'Medium',
    description: 'Pasta with a light garlic and garden vegetable sauce.',
    ingredients: [{ name: 'Pasta', quantity: 250, unit: 'g' }, { name: 'Tomato', quantity: 2, unit: 'pcs' }, { name: 'Carrot', quantity: 1, unit: 'pcs' }, { name: 'Peas', quantity: 1, unit: 'cup' }, { name: 'Garlic', quantity: 2, unit: 'cloves' }],
    instructions: ['Boil pasta in salted water until al dente.', 'Sauté garlic and vegetables in olive oil.', 'Add a splash of pasta water and toss.', 'Mix in pasta, season and finish with herbs.'] },
  { id: 'r5', name: 'Vegetable Soup', image: '/images/soup.jpg', time: 30, difficulty: 'Easy',
    description: 'A warming bowl that rescues vegetables nearing their expiry.',
    ingredients: [{ name: 'Carrot', quantity: 2, unit: 'pcs' }, { name: 'Potato', quantity: 2, unit: 'pcs' }, { name: 'Onion', quantity: 1, unit: 'pcs' }, { name: 'Celery', quantity: 2, unit: 'stalks' }, { name: 'Tomato', quantity: 2, unit: 'pcs' }],
    instructions: ['Dice all vegetables into small pieces.', 'Sauté onion and celery until fragrant.', 'Add remaining vegetables and 4 cups of water.', 'Simmer for 20 minutes, season and serve.'] },
  { id: 'r6', name: 'Potato Pancakes', image: '/images/bakery.jpg', time: 25, difficulty: 'Medium',
    description: 'Crispy golden pancakes made from boiled potatoes.',
    ingredients: [{ name: 'Potato', quantity: 3, unit: 'pcs' }, { name: 'Egg', quantity: 1, unit: 'pcs' }, { name: 'Onion', quantity: 1, unit: 'pcs' }, { name: 'Flour', quantity: 3, unit: 'tbsp' }],
    instructions: ['Boil and mash the potatoes.', 'Mix with egg, onion and flour.', 'Shape into small patties.', 'Pan-fry until golden on both sides and drain.'] },
  { id: 'r7', name: 'Egg Fried Rice', image: '/images/fried-rice.jpg', time: 15, difficulty: 'Easy',
    description: 'Classic quick fried rice with scrambled egg and spring onion.',
    ingredients: [{ name: 'Rice', quantity: 2, unit: 'cups' }, { name: 'Egg', quantity: 2, unit: 'pcs' }, { name: 'Onion', quantity: 1, unit: 'pcs' }, { name: 'Garlic', quantity: 2, unit: 'cloves' }],
    instructions: ['Keep cooked rice chilled before frying.', 'Scramble eggs and break into small pieces.', 'Fry garlic and onion, add rice and eggs.', 'Season with soy sauce and serve immediately.'] },
  { id: 'r8', name: 'Chicken Stir Fry', image: '/images/stir-fry.jpg', time: 22, difficulty: 'Medium',
    description: 'Tender chicken strips with crunchy vegetables.',
    ingredients: [{ name: 'Chicken', quantity: 400, unit: 'g' }, { name: 'Carrot', quantity: 1, unit: 'pcs' }, { name: 'Capsicum', quantity: 1, unit: 'pcs' }, { name: 'Onion', quantity: 1, unit: 'pcs' }, { name: 'Garlic', quantity: 2, unit: 'cloves' }],
    instructions: ['Slice chicken and marinate with soy sauce.', 'Heat a wok until smoking and add oil.', 'Stir fry chicken for 6 minutes, then vegetables.', 'Toss for 4 more minutes and serve with rice.'] },
  { id: 'r9', name: 'Tomato Pasta', image: '/images/tomato-pasta.jpg', time: 20, difficulty: 'Easy',
    description: 'Simple tomato sauce pasta with garlic and basil.',
    ingredients: [{ name: 'Pasta', quantity: 250, unit: 'g' }, { name: 'Tomato', quantity: 4, unit: 'pcs' }, { name: 'Garlic', quantity: 3, unit: 'cloves' }, { name: 'Cheese', quantity: 30, unit: 'g' }],
    instructions: ['Boil pasta until al dente.', 'Blend tomatoes into a smooth purée.', 'Cook garlic, add purée and simmer 8 minutes.', 'Toss pasta in sauce, top with cheese and basil.'] },
  { id: 'r10', name: 'Mixed Vegetable Curry', image: '/images/curry.jpg', time: 35, difficulty: 'Intermediate',
    description: 'A creamy, spice-rich curry using whatever vegetables you have.',
    ingredients: [{ name: 'Potato', quantity: 2, unit: 'pcs' }, { name: 'Carrot', quantity: 2, unit: 'pcs' }, { name: 'Peas', quantity: 1, unit: 'cup' }, { name: 'Onion', quantity: 2, unit: 'pcs' }, { name: 'Tomato', quantity: 2, unit: 'pcs' }],
    instructions: ['Sauté onions until golden.', 'Add spices, tomatoes and chopped vegetables.', 'Add 2 cups water and simmer 20 minutes.', 'Finish with coriander and serve with rice.'] },
  { id: 'r11', name: 'Garlic Bread', image: '/images/bakery.jpg', time: 12, difficulty: 'Easy',
    description: 'Golden bread brushed with garlic butter.',
    ingredients: [{ name: 'Bread', quantity: 6, unit: 'slices' }, { name: 'Garlic', quantity: 3, unit: 'cloves' }, { name: 'Butter', quantity: 30, unit: 'g' }, { name: 'Cheese', quantity: 30, unit: 'g' }],
    instructions: ['Mix softened butter with crushed garlic.', 'Spread over bread slices and sprinkle cheese.', 'Bake at 190°C for 8 minutes until golden.'] },
  { id: 'r12', name: 'Cheese Toast', image: '/images/omelette.jpg', time: 8, difficulty: 'Easy',
    description: 'Crisp toast with melted cheese and pepper.',
    ingredients: [{ name: 'Bread', quantity: 2, unit: 'slices' }, { name: 'Cheese', quantity: 40, unit: 'g' }, { name: 'Butter', quantity: 10, unit: 'g' }],
    instructions: ['Toast bread until crisp.', 'Butter the toast and cover with cheese.', 'Grill for 3 minutes until cheese bubbles.'] },
  { id: 'r13', name: 'Fruit Salad', image: '/images/vegetables.jpg', time: 10, difficulty: 'Easy',
    description: 'A bright bowl of fresh fruit with a honey dressing.',
    ingredients: [{ name: 'Apple', quantity: 2, unit: 'pcs' }, { name: 'Banana', quantity: 2, unit: 'pcs' }, { name: 'Orange', quantity: 2, unit: 'pcs' }, { name: 'Yogurt', quantity: 200, unit: 'g' }],
    instructions: ['Peel and chop all fruit into bite-size pieces.', 'Mix yogurt with a little honey.', 'Fold fruit into yogurt and chill for 10 minutes.'] },
  { id: 'r14', name: 'Rice & Beans Bowl', image: '/images/curry.jpg', time: 28, difficulty: 'Medium',
    description: 'A filling protein-rich bowl with rice, beans and vegetables.',
    ingredients: [{ name: 'Rice', quantity: 2, unit: 'cups' }, { name: 'Beans', quantity: 1, unit: 'cup' }, { name: 'Tomato', quantity: 2, unit: 'pcs' }, { name: 'Onion', quantity: 1, unit: 'pcs' }, { name: 'Capsicum', quantity: 1, unit: 'pcs' }],
    instructions: ['Cook rice and beans until tender.', 'Sauté onion, tomato and capsicum with spices.', 'Fold in rice and beans, simmer 5 minutes.', 'Serve with a spoonful of yogurt.'] },
  { id: 'r15', name: 'Creamy Mushroom Pasta', image: '/images/tomato-pasta.jpg', time: 24, difficulty: 'Medium',
    description: 'Comforting pasta with mushrooms, garlic and cream.',
    ingredients: [{ name: 'Pasta', quantity: 250, unit: 'g' }, { name: 'Mushroom', quantity: 200, unit: 'g' }, { name: 'Garlic', quantity: 2, unit: 'cloves' }, { name: 'Cream', quantity: 100, unit: 'ml' }, { name: 'Cheese', quantity: 30, unit: 'g' }],
    instructions: ['Boil pasta until al dente.', 'Sauté mushrooms until browned, add garlic.', 'Pour in cream and simmer gently.', 'Toss with pasta and grated cheese.'] },
];

export function todayISO(): string { return toISO(new Date()); }
export function toISO(d: Date): string {
  const y = d.getFullYear(); const m = String(d.getMonth() + 1).padStart(2, '0'); const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
export function parseDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}
export function addDays(days: number): string { const d = new Date(); d.setDate(d.getDate() + days); return toISO(d); }
export function daysUntil(iso: string): number {
  const a = parseDate(iso); const b = parseDate(todayISO());
  return Math.round((a.getTime() - b.getTime()) / 86400000);
}
export function formatDate(iso: string): string {
  if (!iso) return '—';
  return parseDate(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}
export type Freshness = 'expired' | 'today' | 'soon' | 'fresh';
export function freshness(iso: string): Freshness {
  const d = daysUntil(iso);
  if (d < 0) return 'expired';
  if (d === 0) return 'today';
  if (d <= 3) return 'soon';
  return 'fresh';
}
export function freshnessLabel(iso: string): string {
  const d = daysUntil(iso);
  if (d < 0) return `Expired ${Math.abs(d)}d ago`;
  if (d === 0) return 'Expires today';
  if (d === 1) return 'Tomorrow';
  if (d <= 3) return `In ${d} days`;
  return `${d} days left`;
}
export function toKg(quantity: number, unit: string): number {
  const u = unit.toLowerCase();
  if (u === 'kg') return quantity;
  if (u === 'g') return quantity / 1000;
  if (u === 'ml' || u === 'l' || u === 'litre') return quantity / 1000;
  if (u === 'pcs' || u === 'slice' || u === 'slices' || u === 'pack') return quantity * 0.25;
  return quantity * 0.2;
}

export function sampleIngredients(): Ingredient[] {
  const s: [string, Category, number, string, number, string, string][] = [
    ['Tomato', 'Vegetables', 8, 'pcs', 2, 'Fridge — Vegetable drawer', 'Firm, use in pasta'],
    ['Carrot', 'Vegetables', 6, 'pcs', 5, 'Fridge — Vegetable drawer', 'Organic'],
    ['Onion', 'Vegetables', 10, 'pcs', 14, 'Pantry — Basket', ''],
    ['Potato', 'Vegetables', 5, 'kg', 9, 'Pantry — Dark shelf', ''],
    ['Peas', 'Vegetables', 2, 'cups', 1, 'Freezer — Drawer 2', 'Frozen'],
    ['Capsicum', 'Vegetables', 3, 'pcs', 3, 'Fridge — Vegetable drawer', ''],
    ['Mushroom', 'Vegetables', 200, 'g', 0, 'Fridge — Shelf 2', 'Use today'],
    ['Apple', 'Fruits', 5, 'pcs', 8, 'Fridge — Fruit drawer', ''],
    ['Banana', 'Fruits', 6, 'pcs', 4, 'Fruit bowl', 'Ripe'],
    ['Orange', 'Fruits', 4, 'pcs', 11, 'Fruit bowl', ''],
    ['Milk', 'Dairy', 1, 'litre', 2, 'Fridge — Door', ''],
    ['Cheese', 'Dairy', 300, 'g', 6, 'Fridge — Shelf 1', 'Block cheese'],
    ['Egg', 'Dairy', 12, 'pcs', 7, 'Fridge — Egg tray', ''],
    ['Yogurt', 'Dairy', 500, 'g', -1, 'Fridge — Shelf 2', 'Expired, dispose'],
    ['Butter', 'Dairy', 250, 'g', 18, 'Fridge — Door', ''],
    ['Cream', 'Dairy', 100, 'ml', 3, 'Fridge — Shelf 1', ''],
    ['Chicken', 'Meat & Poultry', 400, 'g', 1, 'Freezer — Drawer 1', 'Boneless'],
    ['Bread', 'Bakery', 1, 'pack', 2, 'Bread bin', 'Whole wheat'],
    ['Rice', 'Grains', 3, 'kg', 60, 'Pantry — Shelf 1', 'Basmati'],
    ['Pasta', 'Grains', 500, 'g', 45, 'Pantry — Shelf 2', 'Penne'],
    ['Beans', 'Pantry', 2, 'cups', 90, 'Pantry — Shelf 3', ''],
    ['Garlic', 'Pantry', 8, 'pcs', 20, 'Pantry — Basket', ''],
    ['Flour', 'Pantry', 1, 'kg', 75, 'Pantry — Shelf 1', ''],
  ];
  return s.map((x, i) => ({
    id: `ING-${String(1001 + i)}`, name: x[0], category: x[1], quantity: x[2], unit: x[3],
    purchaseDate: addDays(-Math.max(1, 12 - x[4])), expiryDate: addDays(x[4]), location: x[5], notes: x[6],
  }));
}
export function sampleLeftovers(): Leftover[] {
  const s: [string, number, string, number, number, LeftoverStatus, string][] = [
    ['Vegetable curry', 2, 'cups', -1, 2, 'available', 'Dinner'],
    ['Boiled rice', 3, 'cups', 0, 2, 'available', 'Lunch'],
    ['Tomato pasta', 1, 'pack', -3, -1, 'wasted', 'Dinner'],
    ['Chicken soup', 1, 'litre', -2, 1, 'consumed', 'Dinner'],
    ['Fried rice', 2, 'cups', -4, -2, 'consumed', 'Lunch'],
    ['Sandwich filling', 1, 'pack', -1, 1, 'available', 'Breakfast'],
  ];
  return s.map((x, i) => ({
    id: `LEFT-${String(2001 + i)}`, name: x[0], quantity: x[1], unit: x[2],
    preparedDate: addDays(x[3]), useByDate: addDays(x[4]), status: x[5], source: x[6], notes: '',
  }));
}
export function sampleShopping(): ShoppingItem[] {
  return [
    { id: 'SHOP-3001', name: 'Celery', quantity: 2, unit: 'stalks', purchased: false, source: 'Vegetable Soup' },
    { id: 'SHOP-3002', name: 'Beans', quantity: 1, unit: 'cup', purchased: false, source: 'Rice & Beans Bowl' },
    { id: 'SHOP-3003', name: 'Olive oil', quantity: 1, unit: 'bottle', purchased: true, source: 'Manual' },
  ];
}

export interface MatchResult {
  recipe: Recipe;
  matched: string[];
  missing: RecipeIngredient[];
  percent: number;
  score: number;
  urgency: number;
}
/** Rule-based matcher: exact / prefix / keyword overlap, expiry-weighted priority. */
export function recommendRecipes(recipes: Recipe[], ingredients: Ingredient[]): MatchResult[] {
  const available = ingredients.filter(i => i.quantity > 0 && freshness(i.expiryDate) !== 'expired');
  const urgen = (name: string) => available.filter(i => namesMatch(i.name, name) && daysUntil(i.expiryDate) <= 3).length;
  return recipes.map(recipe => {
    const matched: string[] = []; const missing: RecipeIngredient[] = [];
    recipe.ingredients.forEach(need => {
      const found = available.find(i => namesMatch(i.name, need.name) && quantityOK(i, need));
      if (found) matched.push(need.name); else missing.push(need);
    });
    const percent = Math.round((matched.length / recipe.ingredients.length) * 100);
    const urgency = matched.reduce((sum, n) => sum + urgen(n), 0);
    return { recipe, matched, missing, percent, score: percent * 10 + urgency * 12 - missing.length * 2, urgency };
  }).sort((a, b) => b.score - a.score);
}
function namesMatch(a: string, b: string): boolean {
  const x = a.toLowerCase().trim(); const y = b.toLowerCase().trim();
  if (x === y) return true;
  if (x.includes(y) || y.includes(x)) return y.length > 2 && x.length > 2;
  const aliases: Record<string, string[]> = {
    'capsicum': ['bell pepper'], 'egg': ['eggs'], 'tomato': ['tomatoes'], 'beans': ['bean'],
    'rice': ['basmati'], 'bread': ['whole wheat'], 'peas': ['green peas'], 'cheese': ['cheddar'],
    'chicken': ['chicken breast'], 'milk': ['whole milk'], 'potato': ['potatoes'],
  };
  return (aliases[y] || []).some(v => x.includes(v)) || (aliases[x] || []).some(v => y.includes(v));
}
function quantityOK(i: Ingredient, need: RecipeIngredient): boolean {
  if (i.unit === need.unit || i.unit === need.unit + 's') return i.quantity >= need.quantity * 0.4;
  return i.quantity > 0;
}
