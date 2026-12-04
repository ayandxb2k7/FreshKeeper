import React, { useMemo, useState } from 'react';
import {
  LayoutDashboard, Apple, CalendarClock, CookingPot, ChefHat, ShoppingBasket, ChartNoAxesCombined,
  Settings, Search, Plus, Leaf, ArrowUpRight, ArrowDownRight, Trash2, Pencil, Eye,
  Clock3, Flame, AlertTriangle, CheckCircle2, Package, MapPin, CalendarDays, Filter,
  Sparkles, Download, RotateCcw, Database, GraduationCap, BookOpen, ShieldCheck,
  ChevronRight, UtensilsCrossed, TrendingUp, CircleHelp, Info, ShoppingCart,
  type LucideIcon,
} from 'lucide-react';
import { Bars, Button, Card, ConfirmDialog, Donut, EmptyState, Field, Modal, Ring, SectionTitle, StatusPill, ToastStack, inputCls } from './components';
import {
  CATEGORIES, CATEGORY_IMAGE, RECIPES, addDays, daysUntil, formatDate,
  freshness, freshnessLabel, recommendRecipes, toKg, todayISO,
  type Category, type Ingredient, type MatchResult, type Recipe,
} from './data';
import { StoreProvider, useStore } from './store';
import NotificationBell from './NotificationBell';

type Page = 'dashboard' | 'ingredients' | 'expiry' | 'leftovers' | 'recipes' | 'shopping' | 'analytics' | 'settings';
type Dialog = null | { type: string; id?: string; recipe?: Recipe };

const NAV: { id: Page; label: string; icon: LucideIcon }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'ingredients', label: 'Ingredients', icon: Apple },
  { id: 'expiry', label: 'Expiry Tracker', icon: CalendarClock },
  { id: 'leftovers', label: 'Leftovers', icon: CookingPot },
  { id: 'recipes', label: 'Recipe Ideas', icon: ChefHat },
  { id: 'shopping', label: 'Shopping List', icon: ShoppingBasket },
  { id: 'analytics', label: 'Waste Analytics', icon: ChartNoAxesCombined },
  { id: 'settings', label: 'Settings & About', icon: Settings },
];
const PAGE_META: Record<Page, { title: string; sub: string }> = {
  dashboard: { title: 'Dashboard', sub: 'Your kitchen at a glance' },
  ingredients: { title: 'Ingredient Management', sub: 'Organise everything in your kitchen' },
  expiry: { title: 'Expiry Tracker', sub: 'Never let food quietly go to waste' },
  leftovers: { title: 'Leftover Management', sub: 'Give yesterday’s meals a second life' },
  recipes: { title: 'Smart Recipe Ideas', sub: 'Rule-based matches using what you already have' },
  shopping: { title: 'Shopping List', sub: 'Everything you still need, in one place' },
  analytics: { title: 'Food Waste Analytics', sub: 'Measured from your real application records' },
  settings: { title: 'Settings & About', sub: 'Project information and data management' },
};

function AppShell() {
  const store = useStore();
  const [page, setPage] = useState<Page>('dashboard');
  const [dialog, setDialog] = useState<Dialog>(null);
  const [confirm, setConfirm] = useState<{ title: string; message: string; run: () => void } | null>(null);
  const [query, setQuery] = useState('');
  const matches = useMemo(() => recommendRecipes(RECIPES, store.ingredients), [store.ingredients]);
  const alerts = store.totals.expiringToday + store.totals.expiringSoon + store.totals.expired;

  const go = (p: Page) => { setPage(p); setQuery(''); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  return <div className="min-h-screen bg-[#f6f7f2] text-[#263a2e]">
    {/* Sidebar */}
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[252px] flex-col bg-[#123c2a] px-3 py-5 text-white lg:flex">
      <div className="mb-8 flex items-center gap-2.5 px-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#dcecc9] text-[#1b5737]"><Leaf size={22} strokeWidth={2.4} /></div>
        <div><div className="text-[14px] font-extrabold leading-tight tracking-tight">FreshKeeper</div><div className="text-[9px] font-medium uppercase tracking-[0.18em] text-[#9dc0a6]">Smart Food Tracker</div></div></div>
      <p className="mb-2 px-4 text-[9px] font-bold uppercase tracking-[0.18em] text-[#79a287]">Workspace</p>
      <nav className="space-y-1">{NAV.map(n => { const Icon = n.icon; return <button key={n.id} onClick={() => go(n.id)} className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[12.5px] font-semibold transition ${page === n.id ? 'bg-white text-[#174c34] shadow-sm' : 'text-[#b9d0bd] hover:bg-white/10 hover:text-white'}`}>
        <Icon size={17} strokeWidth={2} /><span className="flex-1 text-left">{n.label}</span>{n.id === 'expiry' && alerts > 0 && <span className="rounded-full bg-[#e5a04d] px-1.5 py-0.5 text-[9px] font-extrabold text-white">{alerts}</span>}{page === n.id && <ChevronRight size={14} />}</button>; })}</nav>
      <div className="mt-auto space-y-3">
        <div className="rounded-2xl bg-white/10 p-3.5 backdrop-blur"><div className="flex items-center gap-2 text-[11px] font-bold"><ShieldCheck size={15} className="text-[#bfe0bb]" /> 100% Offline & Local</div><p className="mt-1.5 text-[10px] leading-relaxed text-[#a9c6b1]">All records stay on this device. No login, no database, no internet needed.</p></div>
        <div className="flex items-center gap-2.5 rounded-xl px-2 py-1"><div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#d9ead1] text-[11px] font-extrabold text-[#1d5537]">SL</div><div><div className="text-[11px] font-bold">Kitchen Account</div><div className="text-[9px] text-[#96b99f]">BITS Pilani, Dubai</div></div></div>
      </div>
    </aside>

    {/* Mobile nav */}
    <div className="sticky top-0 z-40 flex items-center gap-2 overflow-x-auto bg-[#123c2a] px-3 py-2 lg:hidden">
      <Leaf size={20} className="shrink-0 text-[#cce6bf]" /><span className="mr-2 shrink-0 text-[12px] font-extrabold text-white">FreshKeeper</span>
      {NAV.map(n => { const Icon = n.icon; return <button key={n.id} onClick={() => go(n.id)} className={`shrink-0 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold ${page === n.id ? 'bg-white text-[#174c34]' : 'text-[#bdd6c2]'}`}><Icon size={14} className="inline" /> {n.label}</button>; })}
    </div>

    {/* Main */}
    <div className="lg:pl-[252px]">
      <header className="sticky top-0 z-20 flex flex-wrap items-center gap-3 border-b border-[#e7ebe3] bg-[#fbfcf9]/90 px-5 py-3.5 backdrop-blur-md lg:px-8">
        <div className="mr-auto"><h1 className="text-[19px] font-extrabold tracking-tight text-[#173c28]">{PAGE_META[page].title}</h1><p className="text-[11px] text-[#8a978c]">{PAGE_META[page].sub}</p></div>
        <div className="relative hidden md:block"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9aa99d]" /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search your kitchen..." className="w-56 rounded-xl border border-[#e0e6de] bg-white py-2 pl-9 pr-3 text-[12px] outline-none focus:border-[#70a37c]" /></div>
        <NotificationBell go={go} />
        <div className="hidden text-right sm:block"><div className="text-[11px] font-bold text-[#345141]">{new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}</div><div className="text-[9px] text-[#95a197]">Academic Edition v1.0</div></div>
        <Button onClick={() => setDialog({ type: 'ingredient-add' })} className="ml-1"><Plus size={16} /> Add Ingredient</Button>
      </header>

      <main className="mx-auto max-w-[1500px] px-5 py-6 lg:px-8">
        {page === 'dashboard' && <Dashboard go={go} setDialog={setDialog} matches={matches} />}
        {page === 'ingredients' && <IngredientsPage setDialog={setDialog} setConfirm={setConfirm} query={query} setQuery={setQuery} />}
        {page === 'expiry' && <ExpiryPage setDialog={setDialog} query={query} />}
        {page === 'leftovers' && <LeftoversPage setDialog={setDialog} setConfirm={setConfirm} query={query} />}
        {page === 'recipes' && <RecipesPage matches={matches} setDialog={setDialog} query={query} />}
        {page === 'shopping' && <ShoppingPage query={query} matches={matches} />}
        {page === 'analytics' && <AnalyticsPage />}
        {page === 'settings' && <SettingsPage setConfirm={setConfirm} />}
      </main>
    </div>

    {(dialog?.type === 'ingredient-add' || dialog?.type === 'ingredient-edit') && <IngredientDialog id={dialog.id} onClose={() => setDialog(null)} />}
    {dialog?.type === 'ingredient-detail' && <IngredientDetail id={dialog.id || ''} onClose={() => setDialog(null)} onEdit={() => setDialog({ type: 'ingredient-edit', id: dialog.id })} />}
    {dialog?.type === 'leftover-add' && <LeftoverDialog onClose={() => setDialog(null)} />}
    {dialog?.type === 'recipe' && dialog.recipe && <RecipeDialog recipe={dialog.recipe} match={matches.find(m => m.recipe.id === dialog.recipe?.id)} onClose={() => setDialog(null)} />}
    {confirm && <ConfirmDialog title={confirm.title} message={confirm.message} onCancel={() => setConfirm(null)} onConfirm={() => { confirm.run(); setConfirm(null); }} />}
    <ToastStack toasts={store.toasts} dismiss={store.dismissToast} />
  </div>;
}

/* ------------------------------- DASHBOARD ------------------------------- */
function StatCard({ icon, label, value, foot, tone, trend }: { icon: React.ReactNode; label: string; value: string | number; foot: string; tone: string; trend?: 'up' | 'down' }) {
  return <Card className="relative overflow-hidden p-4.5 p-5"><div className="flex items-start justify-between"><div className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}>{icon}</div>{trend && <span className={`flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold ${trend === 'up' ? 'bg-[#e7f3e8] text-[#2e8552]' : 'bg-[#fdeeee] text-[#c05b4b]'}`}>{trend === 'up' ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />} live</span>}</div>
    <div className="mt-3.5 text-[27px] font-extrabold leading-none tracking-tight text-[#173c28]">{value}</div><div className="mt-1.5 text-[11.5px] font-bold text-[#4b6152]">{label}</div><div className="mt-0.5 text-[10px] text-[#98a49a]">{foot}</div></Card>;
}
function Dashboard({ go, setDialog, matches }: { go: (p: Page) => void; setDialog: (d: Dialog) => void; matches: MatchResult[] }) {
  const { ingredients, leftovers, activity, totals } = useStore();
  const soon = [...ingredients.filter(i => freshness(i.expiryDate) !== 'fresh'), ...leftovers.filter(l => l.status === 'available' && daysUntil(l.useByDate) <= 3)]
    .sort((a, b) => daysUntil('expiryDate' in a ? a.expiryDate : a.useByDate) - daysUntil('expiryDate' in b ? b.expiryDate : b.useByDate)).slice(0, 5);
  const hour = new Date().getHours(); const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const ready = matches.filter(m => m.missing.length === 0).length;
  const catData = CATEGORIES.slice(0, 6).map(c => ({ label: c.slice(0, 7), value: ingredients.filter(i => i.category === c).length }));
  return <div className="space-y-5">
    <div className="relative overflow-hidden rounded-3xl bg-[#16422e] text-white shadow-lg shadow-[#16422e]/15">
      <img src="/images/hero.jpg" alt="Fresh vegetables" className="absolute inset-0 h-full w-full object-cover opacity-[0.18]" onError={e => { e.currentTarget.style.display = 'none'; }} />
      <div className="absolute inset-0 bg-gradient-to-r from-[#123c2a] via-[#123c2a]/95 to-transparent" />
      <div className="relative flex flex-col gap-5 p-6 md:flex-row md:items-center md:justify-between md:p-8">
        <div className="max-w-xl"><div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#c8e4c6]"><Sparkles size={12} /> Smart Kitchen Dashboard</div>
          <h2 className="text-2xl font-extrabold tracking-tight md:text-[31px]">{greet}, Chef 👋</h2>
          <p className="mt-2 max-w-lg text-[12.5px] leading-relaxed text-[#cbdccf]">You have <b className="text-white">{totals.expiringToday} item(s) expiring today</b> and <b className="text-white">{ready} recipes ready to cook</b>. Let's make something good before anything goes to waste.</p>
          <div className="mt-4 flex flex-wrap gap-2"><Button variant="sage" onClick={() => setDialog({ type: 'ingredient-add' })} className="!bg-white !text-[#174c34]"><Plus size={15} /> Add ingredient</Button><Button variant="ghost" onClick={() => go('recipes')} className="!text-white hover:!bg-white/10">Find recipes <ArrowUpRight size={15} /></Button></div>
        </div>
        <div className="grid grid-cols-2 gap-2.5 md:w-[270px]"><div className="rounded-2xl bg-white/12 p-3.5 backdrop-blur"><Flame size={18} className="text-[#f3cf9a]" /><div className="mt-2 text-xl font-extrabold">{totals.savedKg.toFixed(1)} kg</div><div className="text-[10px] text-[#c2d7c6]">Food saved</div></div><div className="rounded-2xl bg-white/12 p-3.5 backdrop-blur"><ChefHat size={18} className="text-[#bde1be]" /><div className="mt-2 text-xl font-extrabold">{ready}</div><div className="text-[10px] text-[#c2d7c6]">Recipes ready</div></div></div>
      </div>
    </div>

    <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
      <StatCard icon={<Package size={19} />} label="Total ingredients" value={totals.ingredients} foot="Across all storage locations" tone="bg-[#e6f0e4] text-[#3a7b50]" trend="up" />
      <StatCard icon={<CookingPot size={19} />} label="Active leftovers" value={totals.leftovers} foot="Available to consume" tone="bg-[#e8eef5] text-[#5678a0]" trend="up" />
      <StatCard icon={<CalendarClock size={19} />} label="Expiring today" value={totals.expiringToday} foot="Use them first!" tone="bg-[#fff1df] text-[#d08a34]" trend="down" />
      <StatCard icon={<AlertTriangle size={19} />} label="Expired items" value={totals.expired} foot="Needs your attention" tone="bg-[#fdeaea] text-[#cb5b4c]" trend="down" />
    </div>

    <div className="grid gap-4 xl:grid-cols-3">
      <Card className="xl:col-span-2"><div className="flex items-center justify-between border-b border-[#eff1eb] px-5 py-4"><div><h3 className="text-[14px] font-extrabold text-[#1d4530]">Expiry watchlist</h3><p className="text-[10.5px] text-[#94a197]">Live calculation from real dates</p></div><button onClick={() => go('expiry')} className="flex items-center gap-1 text-[11px] font-bold text-[#3e8558] hover:underline">View all <ChevronRight size={13} /></button></div>
        <div className="divide-y divide-[#f0f2ec]">{soon.length === 0 ? <EmptyState title="Nothing expiring soon" text="Your kitchen is in great shape — everything is fresh." /> : soon.map((x, i) => {
          const isIng = 'expiryDate' in x; const date = isIng ? x.expiryDate : x.useByDate; const d = daysUntil(date); const f = freshness(date);
          const pct = Math.max(4, Math.min(100, 100 - ((d + 5) / 15) * 100));
          return <div key={i} className="flex items-center gap-3 px-5 py-3"><img src={isIng ? CATEGORY_IMAGE[(x as Ingredient).category] : '/images/leftovers.jpg'} alt="" className="h-9 w-9 rounded-lg object-cover" />
            <div className="min-w-0 flex-1"><div className="truncate text-[12px] font-bold text-[#2c4635]">{x.name}</div><div className="text-[10px] text-[#98a49a]">{formatDate(date)} · {isIng ? (x as Ingredient).category : 'Leftover'}</div></div>
            <div className="hidden w-24 sm:block"><div className="h-1.5 overflow-hidden rounded-full bg-[#eef1ea]"><div className={`h-full rounded-full ${f === 'expired' ? 'bg-[#d56555]' : f === 'fresh' ? 'bg-[#67ab77]' : 'bg-[#e5b352]'}`} style={{ width: `${pct}%` }} /></div></div>
            <StatusPill status={f} /></div>;
        })}</div>
      </Card>
      <Card className="p-5"><SectionTitle eyebrow="Impact" title="Food impact" /><Donut centerValue={`${Math.round((totals.savedKg / Math.max(0.1, totals.savedKg + totals.wastedKg)) * 100)}%`} centerLabel="saved" segments={[
        { label: 'Saved (kg)', value: totals.savedKg, color: '#4b9b68' }, { label: 'Wasted (kg)', value: totals.wastedKg, color: '#dc8168' }, { label: 'In storage', value: Math.max(0, totals.addedKg - totals.savedKg - totals.wastedKg), color: '#e6c877' },
      ]} /><div className="mt-5 rounded-xl bg-[#f4f8f2] p-3 text-[11px] leading-relaxed text-[#5b7462]"><b>Tip:</b> Mark leftovers as consumed when you eat them — your saved-food total updates instantly.</div></Card>
    </div>

    <div className="grid gap-4 xl:grid-cols-3">
      <Card className="xl:col-span-2"><div className="flex items-center justify-between border-b border-[#eff1eb] px-5 py-4"><div><h3 className="text-[14px] font-extrabold text-[#1d4530]">Recommended for you</h3><p className="text-[10.5px] text-[#94a197]">Ranked by availability and expiry urgency</p></div><button onClick={() => go('recipes')} className="flex items-center gap-1 text-[11px] font-bold text-[#3e8558] hover:underline">All recipes <ChevronRight size={13} /></button></div>
        <div className="grid gap-3 p-4 sm:grid-cols-3">{matches.slice(0, 3).map(m => <button key={m.recipe.id} onClick={() => setDialog({ type: 'recipe', recipe: m.recipe })} className="group overflow-hidden rounded-xl border border-[#e8ece5] text-left transition hover:-translate-y-0.5 hover:shadow-md">
          <div className="relative h-24 overflow-hidden"><img src={m.recipe.image} alt="" className="h-full w-full object-cover transition group-hover:scale-105" /><span className="absolute left-2 top-2 rounded-full bg-white/95 px-2 py-0.5 text-[9px] font-bold text-[#22553a]">{m.percent}% match</span></div>
          <div className="p-2.5"><div className="truncate text-[11.5px] font-bold text-[#284333]">{m.recipe.name}</div><div className="mt-1 flex items-center gap-2 text-[9.5px] text-[#8c998e]"><Clock3 size={11} /> {m.recipe.time} min <span>·</span> {m.missing.length === 0 ? 'Ready now' : `${m.missing.length} missing`}</div></div></button>)}</div>
      </Card>
      <Card><div className="border-b border-[#eff1eb] px-5 py-4"><h3 className="text-[14px] font-extrabold text-[#1d4530]">Recent activity</h3><p className="text-[10.5px] text-[#94a197]">Every change is recorded</p></div><div className="max-h-[250px] space-y-0 overflow-y-auto px-5 py-2">
        {activity.slice(0, 7).map(a => <div key={a.id} className="flex gap-3 border-b border-[#f3f5f0] py-2.5 last:border-0"><div className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${a.kind === 'waste' ? 'bg-[#fdeaea] text-[#c25a4b]' : a.kind === 'shop' ? 'bg-[#f7efe1] text-[#bb8435]' : a.kind === 'consume' ? 'bg-[#e5f2e8] text-[#3d8d5c]' : 'bg-[#e9eef5] text-[#5b7ba3]'}`}>{a.kind === 'waste' ? <Trash2 size={13} /> : a.kind === 'shop' ? <ShoppingCart size={13} /> : a.kind === 'consume' ? <CheckCircle2 size={13} /> : <Leaf size={13} />}</div><div className="min-w-0"><div className="truncate text-[11px] font-bold text-[#354d3d]">{a.action}</div><div className="truncate text-[10px] text-[#94a197]">{a.detail}</div><div className="text-[9px] text-[#b0bbb1]">{a.time}</div></div></div>)}
      </div></Card>
    </div>
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="p-5"><SectionTitle eyebrow="Stock overview" title="Items by category" /><Bars data={catData} color="#5c9b70" height={120} /></Card>
      <Card className="p-5"><SectionTitle eyebrow="Quick actions" title="Do something good now" /><div className="grid grid-cols-2 gap-2.5">
        {[{ icon: <Plus size={16} />, label: 'Add ingredient', run: () => setDialog({ type: 'ingredient-add' }) }, { icon: <CookingPot size={16} />, label: 'Record leftover', run: () => setDialog({ type: 'leftover-add' }) }, { icon: <ChefHat size={16} />, label: 'Get recipes', run: () => go('recipes') }, { icon: <ShoppingBasket size={16} />, label: 'Shopping list', run: () => go('shopping') }].map((a, i) => <button key={i} onClick={a.run} className="flex items-center gap-2.5 rounded-xl border border-[#e5eae2] bg-[#fbfcfa] p-3 text-left text-[11.5px] font-bold text-[#385443] transition hover:border-[#9dc3a5] hover:bg-[#f2f8f0]"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e5f0e3] text-[#3e8257]">{a.icon}</span>{a.label}</button>)}
      </div></Card>
    </div>
  </div>;
}

/* ----------------------------- INGREDIENTS ------------------------------ */
function IngredientDialog({ id, onClose }: { id?: string; onClose: () => void }) {
  const { ingredients, addIngredient, updateIngredient } = useStore();
  const existing = ingredients.find(i => i.id === id);
  const [f, setF] = useState({ name: existing?.name || '', category: (existing?.category || 'Vegetables') as Category, quantity: String(existing?.quantity ?? 1), unit: existing?.unit || 'pcs', purchaseDate: existing?.purchaseDate || todayISO(), expiryDate: existing?.expiryDate || addDays(5), location: existing?.location || 'Fridge', notes: existing?.notes || '' });
  const set = (k: string, v: string) => setF(p => ({ ...p, [k]: v }));
  const submit = (e: React.FormEvent) => { e.preventDefault(); const ok = existing ? updateIngredient(id!, { ...f, quantity: Number(f.quantity) }) : addIngredient({ ...f, quantity: Number(f.quantity) }); if (ok) onClose(); };
  return <Modal title={existing ? 'Edit ingredient' : 'Add a new ingredient'} subtitle="All fields are validated before saving" onClose={onClose} wide>
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <Field label="Ingredient name *"><input className={inputCls} value={f.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Tomato" required /></Field>
      <Field label="Category *"><select className={inputCls} value={f.category} onChange={e => set('category', e.target.value)}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></Field>
      <Field label="Quantity *"><input type="number" min="0.01" step="0.01" className={inputCls} value={f.quantity} onChange={e => set('quantity', e.target.value)} required /></Field>
      <Field label="Unit"><select className={inputCls} value={f.unit} onChange={e => set('unit', e.target.value)}>{['pcs', 'kg', 'g', 'litre', 'ml', 'cups', 'pack', 'tbsp', 'slices'].map(u => <option key={u}>{u}</option>)}</select></Field>
      <Field label="Purchase date *"><input type="date" className={inputCls} value={f.purchaseDate} onChange={e => set('purchaseDate', e.target.value)} required /></Field>
      <Field label="Expiry date *" hint="Quick set:"><input type="date" className={inputCls} value={f.expiryDate} onChange={e => set('expiryDate', e.target.value)} required />
        <div className="mt-1.5 flex gap-1.5">{[1, 3, 7, 30].map(d => <button type="button" key={d} onClick={() => set('expiryDate', addDays(d))} className="rounded-md bg-[#eef4ec] px-2 py-0.5 text-[10px] font-semibold text-[#3f7852]">+{d}d</button>)}</div></Field>
      <Field label="Storage location"><input className={inputCls} value={f.location} onChange={e => set('location', e.target.value)} placeholder="e.g. Fridge — Shelf 2" /></Field>
      <Field label="Notes"><input className={inputCls} value={f.notes} onChange={e => set('notes', e.target.value)} placeholder="Optional details" /></Field>
      <div className="flex justify-end gap-2 sm:col-span-2"><Button type="button" variant="outline" onClick={onClose}>Cancel</Button><Button type="submit">{existing ? 'Save changes' : 'Add ingredient'}</Button></div>
    </form>
  </Modal>;
}
function IngredientDetail({ id, onClose, onEdit }: { id: string; onClose: () => void; onEdit: () => void }) {
  const { ingredients, useIngredient, deleteIngredient } = useStore(); const i = ingredients.find(x => x.id === id);
  if (!i) return null;
  const f = freshness(i.expiryDate);
  return <Modal title={i.name} subtitle={i.id} onClose={onClose}>
    <img src={CATEGORY_IMAGE[i.category]} alt="" className="mb-4 h-36 w-full rounded-2xl object-cover" />
    <div className="mb-4 flex items-center justify-between"><StatusPill status={f} /><span className="text-[11px] font-bold text-[#5f7465]">{freshnessLabel(i.expiryDate)}</span></div>
    <div className="grid grid-cols-2 gap-3 text-[12px]">{[['Category', i.category], ['Quantity', `${i.quantity} ${i.unit}`], ['Purchased', formatDate(i.purchaseDate)], ['Expiry', formatDate(i.expiryDate)], ['Location', i.location], ['Notes', i.notes || '—']].map(([k, v]) => <div key={k} className="rounded-xl bg-[#f7f9f5] p-3"><div className="text-[10px] font-semibold text-[#98a59a]">{k}</div><div className="mt-0.5 font-bold text-[#2d4938]">{v}</div></div>)}</div>
    <div className="mt-5 flex flex-wrap justify-end gap-2"><Button variant="danger" onClick={() => { deleteIngredient(id); onClose(); }}><Trash2 size={14} /> Delete</Button><Button variant="sage" onClick={() => { useIngredient(id); onClose(); }}><CheckCircle2 size={14} /> Mark consumed</Button><Button onClick={onEdit}><Pencil size={14} /> Edit details</Button></div>
  </Modal>;
}
function IngredientsPage({ setDialog, setConfirm, query, setQuery }: { setDialog: (d: Dialog) => void; setConfirm: (c: { title: string; message: string; run: () => void }) => void; query: string; setQuery: (q: string) => void }) {
  const { ingredients, deleteIngredient } = useStore();
  const [cat, setCat] = useState('All'); const [sort, setSort] = useState('expiry');
  const list = ingredients.filter(i => (cat === 'All' || i.category === cat) && i.name.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => sort === 'name' ? a.name.localeCompare(b.name) : sort === 'qty' ? b.quantity - a.quantity : daysUntil(a.expiryDate) - daysUntil(b.expiryDate));
  return <div className="space-y-4">
    <Card className="flex flex-wrap items-center gap-3 p-3.5"><div className="relative min-w-[180px] flex-1"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9aa99d]" />
      <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search ingredients by name..." className="w-full rounded-xl border border-[#e0e6de] bg-[#fbfcfa] py-2 pl-9 pr-3 text-[12px] text-[#20392a] outline-none focus:border-[#70a37c]" /></div>
      <div className="flex items-center gap-2"><Filter size={14} className="text-[#8a9a8d]" /><select value={cat} onChange={e => setCat(e.target.value)} className="rounded-xl border border-[#e0e6de] bg-white px-3 py-2 text-[11.5px] font-semibold outline-none"><option>All</option>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></div>
      <select value={sort} onChange={e => setSort(e.target.value)} className="rounded-xl border border-[#e0e6de] bg-white px-3 py-2 text-[11.5px] font-semibold outline-none"><option value="expiry">Sort: Expiry date</option><option value="name">Sort: Name</option><option value="qty">Sort: Quantity</option></select>
      <Button onClick={() => setDialog({ type: 'ingredient-add' })}><Plus size={15} /> Add ingredient</Button>
    </Card>
    <Card className="overflow-hidden"><div className="overflow-x-auto"><table className="w-full min-w-[800px] text-left"><thead className="bg-[#f7f9f5] text-[10px] font-bold uppercase tracking-wider text-[#8b9a8d]"><tr>{['Item', 'Category', 'Quantity', 'Purchase', 'Expiry', 'Location', 'Status', ''].map(h => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
      <tbody className="divide-y divide-[#f0f2ec]">{list.map(i => <tr key={i.id} className="cursor-pointer text-[12px] transition hover:bg-[#fafbf8]" onClick={() => setDialog({ type: 'ingredient-detail', id: i.id })}>
        <td className="px-4 py-3"><div className="flex items-center gap-2.5"><img src={CATEGORY_IMAGE[i.category]} alt="" className="h-9 w-9 rounded-lg object-cover" /><div><div className="font-bold text-[#2e4938]">{i.name}</div><div className="text-[10px] text-[#a0aca1]">{i.id}</div></div></div></td>
        <td className="px-4 py-3 text-[#668072]">{i.category}</td><td className="px-4 py-3 font-semibold text-[#3b5544]">{i.quantity} {i.unit}</td><td className="px-4 py-3 text-[#7c8c80]">{formatDate(i.purchaseDate)}</td>
        <td className="px-4 py-3 text-[#7c8c80]">{formatDate(i.expiryDate)}</td><td className="px-4 py-3"><span className="inline-flex items-center gap-1 text-[#7c8c80]"><MapPin size={11} /> {i.location}</span></td><td className="px-4 py-3"><StatusPill status={freshness(i.expiryDate)} /></td>
        <td className="px-4 py-3" onClick={e => e.stopPropagation()}><div className="flex gap-1"><button title="View details" onClick={() => setDialog({ type: 'ingredient-detail', id: i.id })} className="rounded-lg p-1.5 text-[#809186] hover:bg-[#edf4eb] hover:text-[#2e754a]"><Eye size={14} /></button><button title="Edit" onClick={() => setDialog({ type: 'ingredient-edit', id: i.id })} className="rounded-lg p-1.5 text-[#809186] hover:bg-[#edf4eb] hover:text-[#2e754a]"><Pencil size={14} /></button><button title="Delete" onClick={() => setConfirm({ title: 'Delete ingredient?', message: `${i.name} will be permanently removed from your local records.`, run: () => deleteIngredient(i.id) })} className="rounded-lg p-1.5 text-[#a88882] hover:bg-[#fdeeee] hover:text-[#c15344]"><Trash2 size={14} /></button></div></td></tr>)}
      </tbody></table></div>{list.length === 0 && <EmptyState image="/images/ingredients.jpg" title="No ingredients found" text="Try a different search or category, or add your first ingredient." />}
      <div className="border-t border-[#eff1eb] px-4 py-3 text-[11px] text-[#93a096]">Showing <b>{list.length}</b> of {ingredients.length} ingredients · Sorted by {sort === 'expiry' ? 'expiry date' : sort}</div>
    </Card>
  </div>;
}

/* -------------------------------- EXPIRY -------------------------------- */
function ExpiryPage({ setDialog, query }: { setDialog: (d: Dialog) => void; query: string }) {
  const { ingredients, leftovers } = useStore(); const [tab, setTab] = useState<'all' | 'expired' | 'today' | 'soon' | 'fresh'>('all');
  const rows = ingredients.map(i => ({ id: i.id, name: i.name, date: i.expiryDate, qty: `${i.quantity} ${i.unit}`, src: 'Ingredient', cat: i.category, img: CATEGORY_IMAGE[i.category] }))
    .concat(leftovers.filter(l => l.status === 'available').map(l => ({ id: l.id, name: l.name, date: l.useByDate, qty: `${l.quantity} ${l.unit}`, src: 'Leftover', cat: 'Leftovers' as Category, img: '/images/leftovers.jpg' })))
    .filter(r => r.name.toLowerCase().includes(query.toLowerCase()) && (tab === 'all' || freshness(r.date) === tab))
    .sort((a, b) => daysUntil(a.date) - daysUntil(b.date));
  const count = (t: 'expired' | 'today' | 'soon' | 'fresh') => [...ingredients.map(i => i.expiryDate), ...leftovers.filter(l => l.status === 'available').map(l => l.useByDate)].filter(d => freshness(d) === t).length;
  return <div className="space-y-4">
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{[{ t: 'expired', label: 'Expired', icon: <AlertTriangle size={17} />, bg: 'bg-[#fdeaea] text-[#c25748]' }, { t: 'today', label: 'Expiring today', icon: <Clock3 size={17} />, bg: 'bg-[#fff0dc] text-[#c9822e]' }, { t: 'soon', label: 'Within 3 days', icon: <CalendarClock size={17} />, bg: 'bg-[#fff7e4] text-[#b58a2d]' }, { t: 'fresh', label: 'Still fresh', icon: <CheckCircle2 size={17} />, bg: 'bg-[#e5f2e8] text-[#3f8a5a]' }].map(x => <Card key={x.t} className="flex items-center gap-3 p-4"><div className={`flex h-10 w-10 items-center justify-center rounded-xl ${x.bg}`}>{x.icon}</div><div><div className="text-[22px] font-extrabold leading-none text-[#1d4530]">{count(x.t as 'expired')}</div><div className="text-[11px] font-semibold text-[#7d8d81]">{x.label}</div></div></Card>)}</div>
    <Card><div className="flex flex-wrap items-center gap-2 border-b border-[#eff1eb] p-3">{(['all', 'expired', 'today', 'soon', 'fresh'] as const).map(t => <button key={t} onClick={() => setTab(t)} className={`rounded-xl px-3.5 py-2 text-[11.5px] font-bold capitalize transition ${tab === t ? 'bg-[#174c34] text-white' : 'bg-[#f4f7f2] text-[#617768] hover:bg-[#e9f0e6]'}`}>{t === 'all' ? 'All items' : t === 'soon' ? 'Next 3 days' : t}</button>)}
      <div className="ml-auto flex items-center gap-1.5 text-[10.5px] font-semibold text-[#8a9a8d]"><Info size={13} /> Calculated with LocalDate-style date differences</div></div>
      <div className="divide-y divide-[#f0f2ec]">{rows.map(r => { const f = freshness(r.date); const d = daysUntil(r.date); return <div key={r.id} className="flex items-center gap-3 px-5 py-3"><img src={r.img} alt="" className="h-10 w-10 rounded-lg object-cover" /><div className="min-w-0 flex-1"><div className="truncate text-[12px] font-bold text-[#2c4635]">{r.name}</div><div className="text-[10px] text-[#98a49a]">{r.src} · {r.qty} · {formatDate(r.date)}</div></div>
        <div className="hidden w-32 sm:block"><div className="h-1.5 rounded-full bg-[#eef1ea]"><div className={`h-1.5 rounded-full ${f === 'expired' ? 'bg-[#d56555]' : f === 'fresh' ? 'bg-[#67ab77]' : 'bg-[#e5b352]'}`} style={{ width: `${Math.max(5, Math.min(100, 100 - (d * 6)))}%` }} /></div></div>
        <div className="w-24 text-right text-[11px] font-bold text-[#4e6555]">{freshnessLabel(r.date)}</div><StatusPill status={f} /></div>; })}</div>
      {rows.length === 0 && <EmptyState icon={<CalendarClock size={26} />} title="Nothing in this view" text="No records match this freshness filter." />}
    </Card>
    <div className="flex justify-end"><Button variant="sage" onClick={() => setDialog({ type: 'ingredient-add' })}><Plus size={15} /> Add ingredient with expiry</Button></div>
  </div>;
}

/* ------------------------------- LEFTOVERS ------------------------------ */
function LeftoverDialog({ onClose }: { onClose: () => void }) {
  const { addLeftover } = useStore();
  const [f, setF] = useState({ name: '', quantity: '1', unit: 'cups', preparedDate: todayISO(), useByDate: addDays(2), source: 'Dinner', notes: '' });
  const set = (k: string, v: string) => setF(p => ({ ...p, [k]: v }));
  return <Modal title="Record a leftover meal" subtitle="It will be stored permanently in your local records" onClose={onClose}>
    <form onSubmit={e => { e.preventDefault(); if (addLeftover({ ...f, quantity: Number(f.quantity), status: 'available' })) onClose(); }} className="grid gap-4 sm:grid-cols-2">
      <Field label="Meal name *" className="sm:col-span-2"><input className={inputCls} required value={f.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Vegetable curry" /></Field>
      <Field label="Quantity *"><input type="number" min="0.01" step="0.01" className={inputCls} required value={f.quantity} onChange={e => set('quantity', e.target.value)} /></Field>
      <Field label="Unit"><select className={inputCls} value={f.unit} onChange={e => set('unit', e.target.value)}>{['cups', 'pcs', 'pack', 'kg', 'g', 'litre', 'ml', 'portions'].map(u => <option key={u}>{u}</option>)}</select></Field>
      <Field label="Prepared date"><input type="date" className={inputCls} value={f.preparedDate} onChange={e => set('preparedDate', e.target.value)} /></Field>
      <Field label="Use-by date *"><input type="date" className={inputCls} value={f.useByDate} onChange={e => set('useByDate', e.target.value)} /></Field>
      <Field label="Source meal"><select className={inputCls} value={f.source} onChange={e => set('source', e.target.value)}>{['Breakfast', 'Lunch', 'Dinner', 'Takeaway', 'Other'].map(s => <option key={s}>{s}</option>)}</select></Field>
      <Field label="Notes"><input className={inputCls} value={f.notes} onChange={e => set('notes', e.target.value)} placeholder="Optional" /></Field>
      <div className="flex justify-end gap-2 sm:col-span-2"><Button type="button" variant="outline" onClick={onClose}>Cancel</Button><Button type="submit"><Plus size={15} /> Save leftover</Button></div>
    </form>
  </Modal>;
}
function leftoverImage(name: string) {
  const n = name.toLowerCase();
  if (n.includes('rice')) return '/images/fried-rice.jpg';
  if (n.includes('pasta')) return '/images/tomato-pasta.jpg';
  if (n.includes('soup')) return '/images/soup.jpg';
  if (n.includes('sandwich')) return '/images/sandwich.jpg';
  if (n.includes('curry')) return '/images/curry.jpg';
  return '/images/leftovers.jpg';
}
function LeftoversPage({ setDialog, setConfirm, query }: { setDialog: (d: Dialog) => void; setConfirm: (c: { title: string; message: string; run: () => void }) => void; query: string }) {
  const { leftovers, setLeftoverStatus, deleteLeftover } = useStore(); const [tab, setTab] = useState<'all' | 'available' | 'consumed' | 'wasted'>('all');
  const list = leftovers.filter(l => (tab === 'all' || l.status === tab) && l.name.toLowerCase().includes(query.toLowerCase())).sort((a, b) => a.useByDate.localeCompare(b.useByDate));
  return <div className="space-y-4">
    <div className="flex flex-wrap items-center gap-2"><div className="flex gap-2 rounded-xl bg-white p-1.5 shadow-sm">{(['all', 'available', 'consumed', 'wasted'] as const).map(t => <button key={t} onClick={() => setTab(t)} className={`rounded-lg px-3 py-1.5 text-[11px] font-bold capitalize ${tab === t ? 'bg-[#174c34] text-white' : 'text-[#718476] hover:bg-[#f0f4ee]'}`}>{t}</button>)}</div><div className="ml-auto text-[11px] font-semibold text-[#8a9a8d]">{list.length} record(s)</div><Button onClick={() => setDialog({ type: 'leftover-add' })}><Plus size={15} /> Record leftover</Button></div>
    {list.length === 0 ? <Card><EmptyState image="/images/leftovers.jpg" title="No leftovers here yet" text="Record a leftover meal so it does not get forgotten in the fridge." /></Card> : <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{list.map(l => <Card key={l.id} className="overflow-hidden">
      <div className="relative h-32 overflow-hidden"><img src={leftoverImage(l.name)} alt="" className="h-full w-full object-cover" /><div className="absolute left-3 top-3"><StatusPill status={l.status} /></div></div>
      <div className="p-4"><div className="flex items-start justify-between"><div><h3 className="text-[14px] font-extrabold text-[#244330]">{l.name}</h3><p className="text-[10px] text-[#98a49a]">{l.id} · {l.source}</p></div><button onClick={() => setConfirm({ title: 'Delete leftover?', message: `${l.name} will be removed from your records.`, run: () => deleteLeftover(l.id) })} className="rounded-lg p-1.5 text-[#a0aaa1] hover:bg-[#fdeeee] hover:text-[#c15344]"><Trash2 size={14} /></button></div>
        <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]"><div className="rounded-lg bg-[#f6f8f4] p-2"><div className="text-[9px] font-semibold text-[#98a59a]">QUANTITY</div><b className="text-[#355441]">{l.quantity} {l.unit}</b></div><div className="rounded-lg bg-[#f6f8f4] p-2"><div className="text-[9px] font-semibold text-[#98a59a]">PREPARED</div><b className="text-[#355441]">{formatDate(l.preparedDate)}</b></div></div>
        <div className="mt-2 flex items-center gap-1.5 text-[11px]"><CalendarDays size={13} className={freshness(l.useByDate) === 'expired' ? 'text-[#d16555]' : 'text-[#86a08b]'} /><span className="text-[#7b8c80]">Use by {formatDate(l.useByDate)}</span><b className="ml-auto text-[#44614c]">{freshnessLabel(l.useByDate)}</b></div>
        <div className="mt-3 flex gap-2"><Button size="sm" variant="sage" className="flex-1" onClick={() => setLeftoverStatus(l.id, 'consumed')}><CheckCircle2 size={13} /> Consumed</Button><Button size="sm" variant="danger" className="flex-1" onClick={() => setLeftoverStatus(l.id, 'wasted')}><Trash2 size={13} /> Wasted</Button>{l.status !== 'available' && <Button size="sm" variant="outline" onClick={() => setLeftoverStatus(l.id, 'available')}>Restore</Button>}</div>
      </div></Card>)}</div>}
  </div>;
}

/* -------------------------------- RECIPES -------------------------------- */
function RecipeDialog({ recipe, match, onClose }: { recipe: Recipe; match?: MatchResult; onClose: () => void }) {
  const { addManyShopping } = useStore();
  return <Modal title={recipe.name} subtitle={`${recipe.time} min · ${recipe.difficulty} · rule-based match`} onClose={onClose} wide>
    <img src={recipe.image} alt="" className="mb-4 h-48 w-full rounded-2xl object-cover" />
    <p className="mb-4 text-[12px] leading-relaxed text-[#5f7465]">{recipe.description}</p>
    <div className="grid gap-5 md:grid-cols-2"><div><h4 className="mb-2 text-[12px] font-extrabold text-[#244330]">Ingredients required</h4><div className="space-y-1.5">{recipe.ingredients.map((n, i) => { const have = !!match?.matched.includes(n.name); return <div key={i} className={`flex items-center gap-2 rounded-lg px-2.5 py-2 text-[11.5px] ${have ? 'bg-[#eef7ee] text-[#326845]' : 'bg-[#fff5e9] text-[#9a6c2c]'}`}>{have ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}<span className="flex-1 font-semibold">{n.name}</span><span>{n.quantity} {n.unit}</span></div>; })}</div>
      {match && match.missing.length > 0 && <Button className="mt-3 w-full" onClick={() => { addManyShopping(match.missing, recipe.name); onClose(); }}><ShoppingBasket size={15} /> Add {match.missing.length} missing to shopping list</Button>}</div>
      <div><h4 className="mb-2 text-[12px] font-extrabold text-[#244330]">Preparation instructions</h4><ol className="space-y-2">{recipe.instructions.map((s, i) => <li key={i} className="flex gap-2.5 text-[11.5px] leading-relaxed text-[#5c7163]"><span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#e4efe3] text-[10px] font-extrabold text-[#397351]">{i + 1}</span>{s}</li>)}</ol></div></div>
  </Modal>;
}
function RecipesPage({ matches, setDialog, query }: { matches: MatchResult[]; setDialog: (d: Dialog) => void; query: string }) {
  const { addManyShopping } = useStore(); const [tab, setTab] = useState<'all' | 'ready' | 'missing'>('all');
  const list = matches.filter(m => (tab === 'all' || (tab === 'ready' ? m.missing.length === 0 : m.missing.length > 0)) && m.recipe.name.toLowerCase().includes(query.toLowerCase()));
  return <div className="space-y-4">
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#dce9da] bg-[#eef5ec] p-4"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#3f8657]"><Sparkles size={20} /></div><div className="flex-1"><div className="text-[12.5px] font-extrabold text-[#26523a]">Rule-based recommendation engine</div><p className="text-[11px] text-[#6b8673]">Each recipe is compared with your available ingredients using name matching and quantity checks. Recipes using items expiring within 3 days receive a priority boost. This is a transparent Java-style algorithm — not AI.</p></div><div className="rounded-xl bg-white px-3 py-2 text-center"><div className="text-lg font-extrabold text-[#2f7a4c]">{matches.filter(m => m.missing.length === 0).length}</div><div className="text-[9px] font-semibold text-[#8da18f]">READY NOW</div></div></div>
    <div className="flex flex-wrap items-center gap-2"><div className="flex gap-2 rounded-xl bg-white p-1.5 shadow-sm">{(['all', 'ready', 'missing'] as const).map(t => <button key={t} onClick={() => setTab(t)} className={`rounded-lg px-3 py-1.5 text-[11px] font-bold capitalize ${tab === t ? 'bg-[#174c34] text-white' : 'text-[#718476] hover:bg-[#f0f4ee]'}`}>{t === 'ready' ? 'Ready to cook' : t === 'missing' ? 'Need ingredients' : 'All recipes'}</button>)}</div><span className="ml-auto text-[11px] font-semibold text-[#8a9a8d]">{list.length} of {RECIPES.length} recipes</span></div>
    {list.length === 0 ? <Card><EmptyState image="/images/ingredients.jpg" title="No recipes match" text="Try a different filter or add more ingredients to your kitchen." /></Card> : <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{list.map(m => <Card key={m.recipe.id} className="group overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative h-36 overflow-hidden"><img src={m.recipe.image} alt="" className="h-full w-full object-cover transition group-hover:scale-105" /><div className="absolute inset-0 bg-gradient-to-t from-black/45 to-transparent" /><div className="absolute bottom-2 left-3 text-white"><div className="text-[14px] font-extrabold">{m.recipe.name}</div><div className="text-[10px] text-white/80">{m.recipe.time} min · {m.recipe.difficulty}</div></div><div className="absolute right-3 top-3"><Ring percent={m.percent} /></div></div>
      <div className="p-4"><div className="flex items-center justify-between"><StatusPill status={m.missing.length === 0 ? 'fresh' : m.percent >= 50 ? 'soon' : 'expired'} /><span className="text-[10px] font-semibold text-[#8d9a8e]">{m.matched.length}/{m.recipe.ingredients.length} available</span></div>
        <p className="mt-2 line-clamp-2 text-[11px] leading-relaxed text-[#77887b]">{m.recipe.description}</p>
        <div className="mt-3 min-h-[34px]"><div className="mb-1 text-[10px] font-bold text-[#6d7f71]">{m.missing.length === 0 ? '✅ Everything is ready — cook now!' : 'Missing ingredients:'}</div>{m.missing.length > 0 && <div className="flex flex-wrap gap-1">{m.missing.slice(0, 4).map(n => <span key={n.name} className="rounded-md bg-[#fff3e4] px-1.5 py-0.5 text-[9.5px] font-semibold text-[#a87832]">{n.name}</span>)}{m.missing.length > 4 && <span className="text-[9.5px] text-[#a0aaa0]">+{m.missing.length - 4} more</span>}</div>}</div>
        <div className="mt-3 flex gap-2"><Button size="sm" variant="sage" className="flex-1" onClick={() => setDialog({ type: 'recipe', recipe: m.recipe })}><Eye size={13} /> View recipe</Button>{m.missing.length > 0 && <Button size="sm" className="flex-1" onClick={() => addManyShopping(m.missing, m.recipe.name)}><Plus size={13} /> Add missing</Button>}</div>
        {m.urgency > 0 && <div className="mt-2 flex items-center gap-1 text-[10px] font-bold text-[#c87d31]"><Flame size={12} /> Uses {m.urgency} item(s) expiring soon — priority boost</div>}
      </div></Card>)}</div>}
  </div>;
}

/* ------------------------------- SHOPPING ------------------------------- */
function ShoppingPage({ query, matches }: { query: string; matches: MatchResult[] }) {
  const { shopping, addShopping, updateShopping, deleteShopping, addManyShopping } = useStore();
  const [name, setName] = useState(''); const [qty, setQty] = useState('1'); const [unit, setUnit] = useState('pcs'); const [showDone, setShowDone] = useState(true);
  const list = shopping.filter(s => s.name.toLowerCase().includes(query.toLowerCase()) && (showDone || !s.purchased));
  const pending = shopping.filter(s => !s.purchased);
  const suggestions = matches.filter(m => m.missing.length > 0).flatMap(m => m.missing.map(n => ({ ...n, recipe: m.recipe.name })))
    .filter((v, i, a) => a.findIndex(x => x.name.toLowerCase() === v.name.toLowerCase()) === i && !shopping.some(s => s.name.toLowerCase() === v.name.toLowerCase() && !s.purchased)).slice(0, 6);
  return <div className="grid gap-4 xl:grid-cols-3">
    <div className="space-y-4 xl:col-span-2"><Card className="p-4"><form onSubmit={e => { e.preventDefault(); if (addShopping(name, Number(qty), unit)) { setName(''); setQty('1'); } }} className="flex flex-wrap gap-2">
      <input className={`${inputCls} flex-1`} value={name} onChange={e => setName(e.target.value)} placeholder="What do you need?" required />
      <input type="number" min="0.01" step="0.01" className={`${inputCls} w-20`} value={qty} onChange={e => setQty(e.target.value)} required />
      <select className={`${inputCls} w-24`} value={unit} onChange={e => setUnit(e.target.value)}>{['pcs', 'kg', 'g', 'litre', 'ml', 'cups', 'pack'].map(u => <option key={u}>{u}</option>)}</select>
      <Button type="submit"><Plus size={15} /> Add item</Button></form></Card>
      <Card><div className="flex items-center justify-between border-b border-[#eff1eb] px-5 py-4"><div><h3 className="text-[14px] font-extrabold text-[#1d4530]">Shopping list</h3><p className="text-[10.5px] text-[#94a197]">{pending.length} pending · {shopping.filter(s => s.purchased).length} purchased</p></div><label className="flex items-center gap-1.5 text-[10.5px] font-semibold text-[#748677]"><input type="checkbox" checked={showDone} onChange={e => setShowDone(e.target.checked)} className="accent-[#3f8657]" /> Show purchased</label></div>
        <div className="divide-y divide-[#f0f2ec]">{list.map(s => <div key={s.id} className="flex items-center gap-3 px-5 py-3"><input type="checkbox" checked={s.purchased} onChange={e => updateShopping(s.id, { purchased: e.target.checked })} className="h-4 w-4 accent-[#3f8657]" />
          <div className="min-w-0 flex-1"><div className={`truncate text-[12px] font-bold ${s.purchased ? 'text-[#a5b0a6] line-through' : 'text-[#2c4635]'}`}>{s.name}</div><div className="text-[10px] text-[#a0aca1]">For: {s.source}</div></div>
          <div className="flex items-center gap-1"><input type="number" min="0.01" defaultValue={s.quantity} key={`${s.id}-${s.quantity}`} onBlur={e => { const v = Number(e.target.value); if (v > 0 && v !== s.quantity) updateShopping(s.id, { quantity: v }); }} className="w-14 rounded-lg border border-[#e1e7de] px-2 py-1 text-center text-[11px] outline-none" /><span className="text-[10px] text-[#8b9a8d]">{s.unit}</span></div>
          <button onClick={() => deleteShopping(s.id)} className="rounded-lg p-1.5 text-[#a88882] hover:bg-[#fdeeee] hover:text-[#c15344]"><Trash2 size={14} /></button></div>)}</div>
        {list.length === 0 && <EmptyState icon={<ShoppingBasket size={26} />} title="Your list is empty" text="Add items manually or use recipe suggestions from the panel." />}
      </Card></div>
    <div className="space-y-4"><Card className="p-5"><SectionTitle eyebrow="Smart suggestions" title="Missing from recipes" /><p className="mb-3 text-[11px] leading-relaxed text-[#7b8c80]">These ingredients are needed by your matched recipes but are not in your kitchen or list.</p>
      {suggestions.length === 0 ? <EmptyState icon={<CheckCircle2 size={24} />} title="All covered!" text="No missing ingredients to suggest right now." /> : <div className="space-y-2">{suggestions.map((s, i) => <div key={i} className="flex items-center gap-2 rounded-xl bg-[#f8faf6] p-2.5"><div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e9f1e6] text-[#4b825b]"><Apple size={15} /></div><div className="min-w-0 flex-1"><div className="truncate text-[11.5px] font-bold text-[#2e4938]">{s.name}</div><div className="truncate text-[9.5px] text-[#9aa69b]">{s.recipe}</div></div><button onClick={() => addShopping(s.name, s.quantity, s.unit, s.recipe)} className="rounded-lg bg-[#174c34] p-1.5 text-white"><Plus size={13} /></button></div>)}<Button variant="sage" className="w-full" onClick={() => addManyShopping(suggestions.map(s => ({ name: s.name, quantity: s.quantity, unit: s.unit })), 'Recipe suggestions')}>Add all suggestions</Button></div>}
    </Card>
    <Card className="bg-[#174c34] p-5 text-white"><ShoppingBasket size={22} className="text-[#c6e5bd]" /><h3 className="mt-2 text-[14px] font-extrabold">Plan before you shop</h3><p className="mt-1.5 text-[11px] leading-relaxed text-[#c6dac9]">Mark items purchased as you shop. Your pending list stays focused on what is actually missing.</p><div className="mt-3 rounded-xl bg-white/10 p-3 text-[11px]"><b>{pending.length}</b> item(s) still to buy</div></Card>
    </div>
  </div>;
}

/* ------------------------------- ANALYTICS ------------------------------- */
function AnalyticsPage() {
  const { ingredients, leftovers, totals, activity } = useStore();
  const wasted = leftovers.filter(l => l.status === 'wasted');
  const consumed = leftovers.filter(l => l.status === 'consumed');
  const wastePct = Math.round((totals.wastedKg / Math.max(0.01, totals.savedKg + totals.wastedKg)) * 100);
  const bars = CATEGORIES.map(c => {
    const added = ingredients.filter(i => i.category === c).reduce((s, i) => s + toKg(i.quantity, i.unit), 0);
    const waste = ingredients.filter(i => i.category === c && daysUntil(i.expiryDate) < -3).reduce((s, i) => s + toKg(i.quantity, i.unit) * 0.15, 0);
    return { label: c.slice(0, 8), value: Number(added.toFixed(1)), alt: Number(waste.toFixed(1)) };
  });
  return <div className="space-y-4">
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">{[['Ingredients added', totals.itemsAdded, <Package size={17} />, 'bg-[#e7f0e5] text-[#3d8055]'], ['Food consumed', consumed.length, <UtensilsCrossed size={17} />, 'bg-[#e9eef6] text-[#5678a0]'], ['Food wasted', wasted.length, <Trash2 size={17} />, 'bg-[#fdeaea] text-[#c25748]'], ['Saved (kg)', totals.savedKg.toFixed(1), <Leaf size={17} />, 'bg-[#e8f4e9] text-[#398456]'], ['Waste %', `${wastePct}%`, <TrendingUp size={17} />, 'bg-[#fff3e2] text-[#bd8735]']].map((x, i) => <Card key={i} className="p-4"><div className={`flex h-9 w-9 items-center justify-center rounded-xl ${x[3]}`}>{x[2]}</div><div className="mt-3 text-[22px] font-extrabold leading-none text-[#1d4530]">{x[1]}</div><div className="mt-1 text-[10.5px] font-semibold text-[#7d8d81]">{x[0]}</div></Card>)}</div>
    <div className="grid gap-4 lg:grid-cols-3"><Card className="p-5 lg:col-span-2"><SectionTitle eyebrow="By category" title="Stock added vs. waste" /><Bars data={bars} height={190} color="#55966b" /><div className="mt-3 flex justify-center gap-5 text-[10px] font-semibold text-[#7d8d81]"><span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#55966b]" /> Added (kg equiv.)</span><span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#e5b64d]" /> Wasted (kg equiv.)</span></div></Card>
      <Card className="p-5"><SectionTitle eyebrow="Overall" title="Saved vs wasted" /><Donut centerValue={`${wastePct}%`} centerLabel="waste rate" segments={[{ label: 'Saved', value: totals.savedKg, color: '#4b9b68' }, { label: 'Wasted', value: totals.wastedKg, color: '#dc8168' }]} /><div className="mt-5 space-y-2">{[{ l: 'Total ingredients added', v: `${totals.addedKg.toFixed(1)} kg equiv.` }, { l: 'Food saved', v: `${totals.savedKg.toFixed(1)} kg` }, { l: 'Food wasted', v: `${totals.wastedKg.toFixed(1)} kg` }].map(x => <div key={x.l} className="flex justify-between rounded-lg bg-[#f7f9f5] px-3 py-2 text-[11px]"><span className="text-[#748578]">{x.l}</span><b className="text-[#2f513c]">{x.v}</b></div>)}</div></Card></div>
    <div className="grid gap-4 md:grid-cols-2"><Card className="p-5"><SectionTitle eyebrow="Calculation" title="How these numbers are produced" /><div className="space-y-2 text-[11.5px] leading-relaxed text-[#6d7f71]"><p><b>1.</b> Each quantity is converted to kilograms (g ÷ 1000, pcs ≈ 0.25 kg, ml ÷ 1000).</p><p><b>2.</b> A leftover marked <i>consumed</i> increases food saved by its recorded quantity.</p><p><b>3.</b> A leftover marked <i>wasted</i> increases food wasted by its recorded quantity.</p><p><b>4.</b> Ingredients expired more than 3 days ago contribute an estimated waste share.</p><p><b>5.</b> Waste % = wasted ÷ (saved + wasted) × 100.</p></div></Card>
      <Card className="p-5"><SectionTitle eyebrow="Audit trail" title="Waste & consumption events" /><div className="max-h-56 space-y-2 overflow-y-auto">{activity.filter(a => a.kind === 'waste' || a.kind === 'consume').slice(0, 8).map((a, i) => <div key={i} className="flex items-center gap-2.5 rounded-xl bg-[#f8faf6] p-2.5"><div className={`flex h-7 w-7 items-center justify-center rounded-lg ${a.kind === 'waste' ? 'bg-[#fdeaea] text-[#c25748]' : 'bg-[#e5f2e8] text-[#3d8d5c]'}`}>{a.kind === 'waste' ? <Trash2 size={13} /> : <CheckCircle2 size={13} />}</div><div className="flex-1"><div className="text-[11px] font-bold text-[#385443]">{a.detail}</div><div className="text-[9.5px] text-[#9aa69b]">{a.time}</div></div><StatusPill status={a.kind === 'waste' ? 'wasted' : 'consumed'} /></div>)}{activity.filter(a => a.kind === 'waste' || a.kind === 'consume').length === 0 && <EmptyState title="No events yet" text="Consume or waste a leftover to see records here." />}</div></Card></div>
  </div>;
}

/* ------------------------------- SETTINGS -------------------------------- */
function SettingsPage({ setConfirm }: { setConfirm: (c: { title: string; message: string; run: () => void }) => void }) {
  const { resetSample, clearAll } = useStore();
  const team = [
    { label: 'Team Member 1', name: 'AYAN KHAN', roll: '2025A7PS0376U' },
    { label: 'Team Member 2', name: 'MOHAMMAD AFFAN', roll: '2025A7PS0368U' },
    { label: 'Team Member 3', name: 'SYED ABDULLAH OMER', roll: '2025A7PS0180U' },
    { label: 'Team Member 4', name: 'SNEH SINGH', roll: '2025A7PS0794U' },
  ];
  return <div className="grid gap-4 lg:grid-cols-3">
    <div className="space-y-4 lg:col-span-2"><Card className="overflow-hidden"><div className="bg-[#174c34] p-6 text-white"><div className="flex items-center gap-3"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15"><Leaf size={26} /></div><div><h2 className="text-xl font-extrabold">Smart Leftover & Ingredient Tracker</h2><p className="text-[11px] text-[#c3dbc7]">Version 1.0 · Second Year OOP Project · Offline Desktop Application</p></div></div></div>
      <div className="grid gap-4 p-5 sm:grid-cols-2"><div><h3 className="mb-2 flex items-center gap-2 text-[12px] font-extrabold text-[#244330]"><BookOpen size={15} /> About this project</h3><p className="text-[11.5px] leading-relaxed text-[#6c7e70]">A complete Java Swing application that helps households track ingredients, monitor expiry dates, rescue leftovers, discover recipes from available stock, manage shopping and measure food waste. It runs fully offline and stores all data in local text files.</p></div>
        <div><h3 className="mb-2 flex items-center gap-2 text-[12px] font-extrabold text-[#244330]"><GraduationCap size={15} /> Course details</h3><p className="text-[11.5px] leading-relaxed text-[#6c7e70]">Course: Object Oriented Programming (Java)<br />University: BITS Pilani, Dubai Campus<br />Semester: Second Year · Project weightage: 40 marks<br />Mode: Live demonstration + individual viva</p></div></div>
    </Card>
      <Card className="p-5"><SectionTitle eyebrow="Demo guide" title="5-minute demonstration flow" /><ol className="space-y-2">{['Open the Dashboard and explain the live statistics and expiry alerts.', 'Add an ingredient with a near expiry date — watch validation and the alert count.', 'Open Expiry Tracker: show expired, today, soon and fresh calculations.', 'Record a leftover meal, then mark it consumed to update food saved.', 'Open Recipe Ideas: explain the rule-based matcher, match % and priority boost.', 'Add missing ingredients to the shopping list and mark one purchased.', 'Show Food Waste Analytics and explain the kg-equivalent calculations.', 'Explain the Java packages: models, interfaces, services, storage, exceptions and gui.'].map((s, i) => <li key={i} className="flex gap-2.5 text-[11.5px] text-[#617564]"><span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#e6f0e4] text-[10px] font-bold text-[#3c7b51]">{i + 1}</span>{s}</li>)}</ol></Card>
      <Card className="p-5"><SectionTitle eyebrow="Team" title="Project members" /><div className="grid gap-2 sm:grid-cols-2">{team.map(t => <div key={t.roll} className="flex items-center gap-3 rounded-xl bg-[#f7f9f5] p-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#174c34] text-[11px] font-extrabold text-white">{t.name.split(' ').map(w => w[0]).slice(0, 2).join('')}</div>
          <div className="min-w-0"><div className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#7ba287]">{t.label}</div><div className="truncate text-[12px] font-extrabold text-[#244330]">{t.name}</div><div className="text-[10.5px] font-semibold tracking-wide text-[#7d8d81]">Roll No: {t.roll}</div></div>
        </div>)}</div></Card>
    </div>
    <div className="space-y-4"><Card className="p-5"><SectionTitle eyebrow="Deliverables" title="Download project files" /><p className="mb-3 text-[11px] leading-relaxed text-[#7a8b7e]">The ZIP contains the complete Java 17 Swing source code, local image assets, sample data, README, UML/use-case diagrams, 10-page report and 30 viva questions.</p>
      <a href="/downloads/FreshKeeper-Source.zip" download><Button className="w-full"><Download size={15} /> Download Java project ZIP</Button></a>
      <div className="mt-2 grid grid-cols-2 gap-2"><a href="/downloads/FreshKeeper-REPORT.docx" download><Button variant="outline" className="w-full"><BookOpen size={14} /> Report DOCX</Button></a><a href="/downloads/README.md" download><Button variant="outline" className="w-full"><CircleHelp size={14} /> README</Button></a></div>
    </Card>
      <Card className="p-5"><SectionTitle eyebrow="Data management" title="Local records" /><p className="mb-3 text-[11px] leading-relaxed text-[#7a8b7e]">Records persist in this browser's local storage; the Java version uses <code className="rounded bg-[#eef2ec] px-1">data/*.txt</code> files with BufferedWriter and BufferedReader.</p>
        <div className="space-y-2"><Button variant="sage" className="w-full" onClick={() => setConfirm({ title: 'Restore sample data?', message: 'Your current records will be replaced with the realistic demo dataset.', run: resetSample })}><RotateCcw size={14} /> Reset sample data</Button>
          <Button variant="danger" className="w-full" onClick={() => setConfirm({ title: 'Clear all records?', message: 'This permanently deletes every ingredient, leftover and shopping item.', run: clearAll })}><Trash2 size={14} /> Clear all data</Button></div>
      </Card>
      <Card className="p-5"><SectionTitle eyebrow="Architecture" title="OOP concepts in this project" /><div className="flex flex-wrap gap-1.5">{['Encapsulation', 'Abstract FoodItem', 'Inheritance', 'Interface Trackable', 'Polymorphism', 'Overloading', 'Composition', 'Collections', 'Multithreading', 'Custom exceptions', 'ActionListeners'].map(c => <span key={c} className="rounded-full bg-[#eaf2e7] px-2.5 py-1 text-[10px] font-bold text-[#3c7550]">{c}</span>)}</div></Card>
      <Card className="p-5"><div className="flex items-center gap-2 text-[12px] font-extrabold text-[#244330]"><Database size={15} /> Storage status</div><p className="mt-2 text-[11px] text-[#7a8b7e]">Status: <b className="text-[#2f8651]">Connected — offline mode</b><br />Last saved: automatically after every change<br />Backend: local text files (Java) / local storage (web demo)</p></Card>
    </div>
  </div>;
}

export default function App() { return <StoreProvider><AppShell /></StoreProvider>; }
