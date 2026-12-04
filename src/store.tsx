import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  Activity, Category, Ingredient, Leftover, LeftoverStatus, ShoppingItem,
  sampleIngredients, sampleLeftovers, sampleShopping, toKg, todayISO,
} from './data';

interface Toast { id: number; type: 'success' | 'error' | 'info'; message: string }
interface Store {
  ingredients: Ingredient[]; leftovers: Leftover[]; shopping: ShoppingItem[]; activity: Activity[];
  toasts: Toast[];
  readKeys: string[];
  markRead: (keys: string[]) => void;
  addIngredient: (i: Omit<Ingredient, 'id'>) => boolean;
  updateIngredient: (id: string, i: Omit<Ingredient, 'id'>) => boolean;
  deleteIngredient: (id: string) => void;
  useIngredient: (id: string) => void;
  addLeftover: (l: Omit<Leftover, 'id'>) => boolean;
  setLeftoverStatus: (id: string, status: LeftoverStatus) => void;
  deleteLeftover: (id: string) => void;
  addShopping: (name: string, quantity: number, unit: string, source?: string) => boolean;
  updateShopping: (id: string, patch: Partial<ShoppingItem>) => void;
  deleteShopping: (id: string) => void;
  addManyShopping: (items: { name: string; quantity: number; unit: string }[], source: string) => void;
  resetSample: () => void;
  clearAll: () => void;
  notify: (type: Toast['type'], message: string) => void;
  dismissToast: (id: number) => void;
  totals: {
    ingredients: number; leftovers: number; expiringToday: number; expiringSoon: number;
    expired: number; savedKg: number; wastedKg: number; addedKg: number; itemsAdded: number;
  };
}
const Ctx = createContext<Store | null>(null);
const KEY = 'slt_data_v1';
const READ_KEY = 'slt_read_notifications_v1';

function seedActivity(): Activity[] {
  return [
    { id: 'A1', action: 'Sample data loaded', detail: '23 ingredients and 6 leftovers', time: 'Today, 09:15', kind: 'system' },
    { id: 'A2', action: 'Leftover consumed', detail: 'Chicken soup — 1 litre', time: 'Today, 08:40', kind: 'consume' },
    { id: 'A3', action: 'Ingredient added', detail: 'Mushroom — 200 g', time: 'Yesterday, 19:20', kind: 'add' },
    { id: 'A4', action: 'Shopping item added', detail: 'Celery — 2 stalks', time: 'Yesterday, 18:05', kind: 'shop' },
    { id: 'A5', action: 'Food wasted', detail: 'Tomato pasta — 1 pack', time: '2 days ago', kind: 'waste' },
  ];
}
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return {
        ingredients: Array.isArray(p.ingredients) ? p.ingredients : [],
        leftovers: Array.isArray(p.leftovers) ? p.leftovers : [],
        shopping: Array.isArray(p.shopping) ? p.shopping : [],
        activity: Array.isArray(p.activity) ? p.activity : [],
      };
    }
  } catch (e) { console.warn('Corrupted local records ignored', e); }
  return { ingredients: sampleIngredients(), leftovers: sampleLeftovers(), shopping: sampleShopping(), activity: seedActivity() };
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const initial = useMemo(load, []);
  const [ingredients, setIngredients] = useState<Ingredient[]>(initial.ingredients);
  const [leftovers, setLeftovers] = useState<Leftover[]>(initial.leftovers);
  const [shopping, setShopping] = useState<ShoppingItem[]>(initial.shopping);
  const [activity, setActivity] = useState<Activity[]>(initial.activity);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [readKeys, setReadKeys] = useState<string[]>(() => {
    try { const r = JSON.parse(localStorage.getItem(READ_KEY) || '[]'); return Array.isArray(r) ? r : []; }
    catch { return []; }
  });
  useEffect(() => {
    try { localStorage.setItem(READ_KEY, JSON.stringify(readKeys)); } catch { /* storage unavailable */ }
  }, [readKeys]);
  const markRead = (keys: string[]) => setReadKeys(r => Array.from(new Set([...r, ...keys])));

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify({ ingredients, leftovers, shopping, activity })); }
    catch (e) { console.warn('Save failed', e); }
  }, [ingredients, leftovers, shopping, activity]);

  const notify = (type: Toast['type'], message: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts(t => [...t, { id, type, message }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4200);
  };
  const log = (action: string, detail: string, kind: Activity['kind']) => {
    const time = new Date().toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
    setActivity(a => [{ id: `A${Date.now()}`, action, detail, time, kind }, ...a].slice(0, 60));
  };
  const nextId = (prefix: string, list: { id: string }[]) => {
    const nums = list.map(x => Number(x.id.split('-')[1])).filter(n => !isNaN(n));
    return `${prefix}-${Math.max(3000, ...nums) + 1}`;
  };

  const addIngredient: Store['addIngredient'] = (i) => {
    if (!i.name.trim() || i.quantity <= 0 || !i.expiryDate || (i.expiryDate < i.purchaseDate)) {
      notify('error', 'Please check: name, positive quantity and valid dates are required.'); return false;
    }
    setIngredients(list => [...list, { ...i, id: nextId('ING', list) }]);
    log('Ingredient added', `${i.name} — ${i.quantity} ${i.unit}`, 'add');
    notify('success', `${i.name} added to your inventory`); return true;
  };
  const updateIngredient: Store['updateIngredient'] = (id, i) => {
    if (!i.name.trim() || i.quantity <= 0 || (i.expiryDate < i.purchaseDate)) {
      notify('error', 'Validation failed: check name, quantity and dates.'); return false;
    }
    setIngredients(list => list.map(x => x.id === id ? { ...i, id } : x));
    log('Ingredient updated', i.name, 'add'); notify('success', `${i.name} updated`); return true;
  };
  const deleteIngredient = (id: string) => {
    const item = ingredients.find(x => x.id === id);
    setIngredients(list => list.filter(x => x.id !== id));
    log('Ingredient removed', item?.name || id, 'system'); notify('info', `${item?.name || 'Item'} removed`);
  };
  const useIngredient = (id: string) => {
    const item = ingredients.find(x => x.id === id); if (!item) return;
    log('Ingredient consumed', `${item.name} — ${item.quantity} ${item.unit}`, 'consume');
    setIngredients(list => list.filter(x => x.id !== id));
    notify('success', `${item.name} marked as consumed — food saved!`);
  };
  const addLeftover: Store['addLeftover'] = (l) => {
    if (!l.name.trim() || l.quantity <= 0 || l.useByDate < l.preparedDate) {
      notify('error', 'Please enter a name, positive quantity and a use-by date after preparation.'); return false;
    }
    setLeftovers(list => [...list, { ...l, id: nextId('LEFT', list) }]);
    log('Leftover recorded', `${l.name} — ${l.quantity} ${l.unit}`, 'add');
    notify('success', `${l.name} saved in leftovers`); return true;
  };
  const setLeftoverStatus = (id: string, status: LeftoverStatus) => {
    const item = leftovers.find(x => x.id === id); if (!item) return;
    setLeftovers(list => list.map(x => x.id === id ? { ...x, status } : x));
    log(status === 'wasted' ? 'Food wasted' : status === 'consumed' ? 'Leftover consumed' : 'Leftover available', `${item.name} — ${item.quantity} ${item.unit}`, status === 'wasted' ? 'waste' : status === 'consumed' ? 'consume' : 'system');
    notify(status === 'wasted' ? 'error' : 'success', status === 'wasted' ? `${item.name} recorded as waste` : status === 'consumed' ? `${item.name} marked as consumed` : `${item.name} is available again`);
  };
  const deleteLeftover = (id: string) => {
    const item = leftovers.find(x => x.id === id);
    setLeftovers(list => list.filter(x => x.id !== id));
    log('Leftover removed', item?.name || id, 'system'); notify('info', 'Leftover record deleted');
  };
  const addShopping: Store['addShopping'] = (name, quantity, unit, source = 'Manual') => {
    if (!name.trim() || quantity <= 0) { notify('error', 'Enter an item name and a positive quantity.'); return false; }
    setShopping(list => [...list, { id: nextId('SHOP', list), name: name.trim(), quantity, unit, purchased: false, source }]);
    log('Shopping item added', `${name} — ${quantity} ${unit}`, 'shop'); notify('success', `${name} added to shopping list`); return true;
  };
  const updateShopping: Store['updateShopping'] = (id, patch) => {
    setShopping(list => list.map(x => x.id === id ? { ...x, ...patch } : x));
    if (patch.purchased === true) { const item = shopping.find(x => x.id === id); log('Item purchased', item?.name || id, 'shop'); notify('success', 'Marked as purchased'); }
  };
  const deleteShopping = (id: string) => { setShopping(list => list.filter(x => x.id !== id)); notify('info', 'Shopping item removed'); };
  const addManyShopping: Store['addManyShopping'] = (items, source) => {
    const existing = new Set(shopping.filter(s => !s.purchased).map(s => s.name.toLowerCase()));
    const fresh = items.filter(i => !existing.has(i.name.toLowerCase()));
    if (!fresh.length) { notify('info', 'All missing ingredients are already on your list'); return; }
    setShopping(list => [...list, ...fresh.map((i, n) => ({ id: `SHOP-${Date.now() + n}`, ...i, purchased: false, source }))]);
    log('Missing ingredients suggested', `${fresh.length} item(s) from ${source}`, 'shop');
    notify('success', `${fresh.length} missing ingredient(s) added to shopping list`);
  };
  const resetSample = () => {
    setIngredients(sampleIngredients()); setLeftovers(sampleLeftovers()); setShopping(sampleShopping()); setActivity(seedActivity());
    log('Sample data restored', 'Demo records reloaded', 'system'); notify('success', 'Sample data restored');
  };
  const clearAll = () => {
    setIngredients([]); setLeftovers([]); setShopping([]); setActivity([]);
    notify('info', 'All records cleared — start with a clean kitchen');
  };

  const totals = useMemo(() => {
    const d = (iso: string) => Math.round((new Date(iso + 'T00:00:00').getTime() - new Date(todayISO() + 'T00:00:00').getTime()) / 86400000);
    const wastedKg = leftovers.filter(l => l.status === 'wasted').reduce((s, l) => s + toKg(l.quantity, l.unit), 0)
      + ingredients.filter(i => d(i.expiryDate) < -3).reduce((s, i) => s + toKg(i.quantity, i.unit), 0) * 0.15;
    return {
      ingredients: ingredients.length,
      leftovers: leftovers.filter(l => l.status === 'available').length,
      expiringToday: ingredients.filter(i => d(i.expiryDate) === 0).length + leftovers.filter(l => l.status === 'available' && d(l.useByDate) === 0).length,
      expiringSoon: ingredients.filter(i => d(i.expiryDate) > 0 && d(i.expiryDate) <= 3).length + leftovers.filter(l => l.status === 'available' && d(l.useByDate) > 0 && d(l.useByDate) <= 3).length,
      expired: ingredients.filter(i => d(i.expiryDate) < 0).length + leftovers.filter(l => l.status === 'available' && d(l.useByDate) < 0).length,
      savedKg: leftovers.filter(l => l.status === 'consumed').reduce((s, l) => s + toKg(l.quantity, l.unit), 0),
      wastedKg,
      addedKg: ingredients.reduce((s, i) => s + toKg(i.quantity, i.unit), 0),
      itemsAdded: activity.filter(a => a.action === 'Ingredient added').length || ingredients.length,
    };
  }, [ingredients, leftovers, activity]);

  return <Ctx.Provider value={{ ingredients, leftovers, shopping, activity, toasts, readKeys, markRead, addIngredient, updateIngredient, deleteIngredient, useIngredient, addLeftover, setLeftoverStatus, deleteLeftover, addShopping, updateShopping, deleteShopping, addManyShopping, resetSample, clearAll, notify, dismissToast: id => setToasts(t => t.filter(x => x.id !== id)), totals }}>{children}</Ctx.Provider>;
}
export function useStore() { const c = useContext(Ctx); if (!c) throw new Error('useStore outside provider'); return c; }
export type { Category };
