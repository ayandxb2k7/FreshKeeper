import React from 'react';
import { AlertCircle, CheckCircle2, Info, X, Leaf } from 'lucide-react';
import { cn } from './utils/cn';

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn('rounded-2xl border border-[#e7e9e2] bg-white shadow-[0_2px_14px_rgba(21,52,37,0.045)]', className)}>{children}</div>;
}
export function Button({ variant = 'primary', size = 'md', className, children, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'sage' | 'ghost' | 'danger' | 'outline'; size?: 'sm' | 'md' }) {
  const styles = {
    primary: 'bg-[#174c34] text-white hover:bg-[#0f3b28] shadow-sm shadow-[#174c34]/20',
    sage: 'bg-[#e3eee2] text-[#245c3d] hover:bg-[#d5e7d3]',
    ghost: 'bg-transparent text-[#5c6b61] hover:bg-[#f1f4ee]',
    danger: 'bg-[#fdecea] text-[#b64032] hover:bg-[#fbdad5]',
    outline: 'border border-[#d9e0d7] bg-white text-[#2f4638] hover:border-[#9dbfa4]',
  };
  return <button {...rest} className={cn('inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50', size === 'sm' ? 'px-3 py-1.5 text-[12px]' : 'px-4 py-2.5 text-[13px]', styles[variant], className)}>{children}</button>;
}
export function StatusPill({ status }: { status: 'expired' | 'today' | 'soon' | 'fresh' | 'available' | 'consumed' | 'wasted' }) {
  const map: Record<string, string> = {
    expired: 'bg-[#fdeaea] text-[#b93b30]', today: 'bg-[#fff0dd] text-[#b46a17]', soon: 'bg-[#fff6e3] text-[#a8771b]',
    fresh: 'bg-[#e6f3e7] text-[#277348]', available: 'bg-[#e6f3e7] text-[#277348]',
    consumed: 'bg-[#e8eef7] text-[#43628f]', wasted: 'bg-[#fdeaea] text-[#b93b30]',
  };
  const label: Record<string, string> = { expired: 'Expired', today: 'Today', soon: 'Soon', fresh: 'Fresh', available: 'Available', consumed: 'Consumed', wasted: 'Wasted' };
  return <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold', map[status])}><span className="h-1.5 w-1.5 rounded-full bg-current" />{label[status]}</span>;
}
export function Field({ label, children, hint, className }: { label: string; children: React.ReactNode; hint?: string; className?: string }) {
  return <label className={cn('block', className)}><span className="mb-1.5 block text-[12px] font-semibold text-[#40574a]">{label}</span>{children}{hint && <span className="mt-1 block text-[11px] text-[#8b988e]">{hint}</span>}</label>;
}
export const inputCls = 'w-full rounded-xl border border-[#dce3d9] bg-[#fbfcfa] px-3 py-2.5 text-[13px] text-[#20392a] outline-none transition focus:border-[#5f9a72] focus:bg-white focus:ring-2 focus:ring-[#5f9a72]/15 placeholder:text-[#a7b2a8]';

export function Modal({ title, subtitle, children, onClose, wide }: { title: string; subtitle?: string; children: React.ReactNode; onClose: () => void; wide?: boolean }) {
  React.useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h);
  }, [onClose]);
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#10291b]/45 p-4 backdrop-blur-[3px]" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
    <div className={cn('max-h-[92vh] w-full overflow-y-auto rounded-3xl bg-white shadow-2xl', wide ? 'max-w-4xl' : 'max-w-lg')}>
      <div className="sticky top-0 z-10 flex items-start justify-between border-b border-[#eef0ea] bg-white px-6 py-5">
        <div><h3 className="text-lg font-bold text-[#173c28]">{title}</h3>{subtitle && <p className="mt-0.5 text-[12px] text-[#849187]">{subtitle}</p>}</div>
        <button onClick={onClose} className="rounded-lg p-1.5 text-[#87948a] transition hover:bg-[#f0f3ee] hover:text-[#244c34]"><X size={18} /></button>
      </div>
      <div className="px-6 py-5">{children}</div>
    </div>
  </div>;
}
export function ConfirmDialog({ title, message, onConfirm, onCancel }: { title: string; message: string; onConfirm: () => void; onCancel: () => void }) {
  return <Modal title={title} onClose={onCancel}>
    <div className="flex gap-4"><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#fff1e8] text-[#d27726]"><AlertCircle size={22} /></div>
      <p className="pt-2 text-[13px] leading-relaxed text-[#5d6c61]">{message}</p></div>
    <div className="mt-6 flex justify-end gap-2"><Button variant="outline" onClick={onCancel}>Cancel</Button><Button variant="danger" onClick={onConfirm}>Yes, continue</Button></div>
  </Modal>;
}
export function EmptyState({ icon, title, text, image }: { icon?: React.ReactNode; title: string; text: string; image?: string }) {
  return <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
    {image ? <img src={image} alt="" className="mb-4 h-28 w-40 rounded-2xl object-cover opacity-80" /> : <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e8f1e6] text-[#3c7a50]">{icon || <Leaf size={24} />}</div>}
    <h3 className="text-[15px] font-bold text-[#294331]">{title}</h3><p className="mt-1 max-w-sm text-[12px] text-[#88958b]">{text}</p>
  </div>;
}
export function Donut({ segments, centerLabel, centerValue }: { segments: { value: number; color: string; label: string }[]; centerLabel: string; centerValue: string }) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  let offset = 0;
  return <div className="flex items-center gap-6">
    <div className="relative h-36 w-36 shrink-0"><svg viewBox="0 0 42 42" className="h-full w-full -rotate-90">
      <circle cx="21" cy="21" r="15.9" fill="none" stroke="#f0f3ee" strokeWidth="5" />
      {segments.map((s, i) => { const len = (s.value / total) * 100; const el = <circle key={i} cx="21" cy="21" r="15.9" fill="none" stroke={s.color} strokeWidth="5" strokeDasharray={`${len} ${100 - len}`} strokeDashoffset={-offset} strokeLinecap="butt" />; offset += len; return el; })}
    </svg><div className="absolute inset-0 flex flex-col items-center justify-center"><span className="text-2xl font-extrabold text-[#173c28]">{centerValue}</span><span className="text-[10px] font-medium text-[#91a095]">{centerLabel}</span></div></div>
    <div className="space-y-2.5">{segments.map((s, i) => <div key={i} className="flex items-center gap-2 text-[11px]"><span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} /><span className="text-[#6f7f74]">{s.label}</span><b className="ml-auto text-[#294331]">{s.value.toFixed(1)}</b></div>)}</div>
  </div>;
}
export function Bars({ data, color = '#4d8a60', height = 130 }: { data: { label: string; value: number; alt?: number }[]; color?: string; height?: number }) {
  const max = Math.max(1, ...data.map(d => Math.max(d.value, d.alt || 0)));
  return <div className="flex items-end gap-3" style={{ height }}>
    {data.map((d, i) => <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
      <div className="flex w-full flex-1 items-end justify-center gap-1">
        <div className="w-1/2 max-w-5 rounded-t-md transition-all" style={{ height: `${(d.value / max) * 100}%`, background: color }} title={`${d.label}: ${d.value.toFixed(1)}`} />
        {d.alt !== undefined && <div className="w-1/2 max-w-5 rounded-t-md bg-[#e5b64d]" style={{ height: `${(d.alt / max) * 100}%` }} title={`Waste: ${d.alt.toFixed(1)}`} />}
      </div><span className="w-full truncate text-center text-[10px] font-medium text-[#8a978c]">{d.label}</span>
    </div>)}
  </div>;
}
export function Ring({ percent, size = 54 }: { percent: number; size?: number }) {
  const r = 18; const c = 2 * Math.PI * r;
  return <div className="relative shrink-0" style={{ width: size, height: size }}><svg viewBox="0 0 44 44" className="h-full w-full -rotate-90"><circle cx="22" cy="22" r={r} fill="none" stroke="#e9eee6" strokeWidth="5" /><circle cx="22" cy="22" r={r} fill="none" stroke={percent === 100 ? '#3f9a63' : percent >= 50 ? '#e0a746' : '#d9825c'} strokeWidth="5" strokeLinecap="round" strokeDasharray={`${(percent / 100) * c} ${c}`} /></svg><span className="absolute inset-0 flex items-center justify-center text-[10px] font-extrabold text-[#244a33]">{percent}%</span></div>;
}
export function ToastStack({ toasts, dismiss }: { toasts: { id: number; type: 'success' | 'error' | 'info'; message: string }[]; dismiss: (id: number) => void }) {
  return <div className="fixed bottom-5 right-5 z-[100] flex w-[340px] max-w-[calc(100vw-2rem)] flex-col gap-2">
    {toasts.map(t => <div key={t.id} className="animate-[slideIn_.25s_ease-out] rounded-2xl border border-[#e4eae1] bg-white p-3.5 shadow-[0_12px_35px_rgba(16,41,27,.16)]">
      <div className="flex items-start gap-2.5">
        {t.type === 'success' ? <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-[#3b9c61]" /> : t.type === 'error' ? <AlertCircle size={18} className="mt-0.5 shrink-0 text-[#d05a4b]" /> : <Info size={18} className="mt-0.5 shrink-0 text-[#6e93b7]" />}
        <p className="flex-1 text-[12px] font-medium leading-relaxed text-[#33493b]">{t.message}</p>
        <button onClick={() => dismiss(t.id)} className="text-[#a0aaa1] hover:text-[#365443]"><X size={14} /></button>
      </div></div>)}
  </div>;
}
export function SectionTitle({ eyebrow, title, action }: { eyebrow?: string; title: string; action?: React.ReactNode }) {
  return <div className="mb-4 flex items-end justify-between gap-3"><div>{eyebrow && <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#7ba287]">{eyebrow}</p>}<h2 className="text-[19px] font-extrabold tracking-tight text-[#173c28]">{title}</h2></div>{action}</div>;
}
