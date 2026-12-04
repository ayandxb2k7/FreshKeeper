import { useEffect, useMemo, useRef, useState } from 'react';
import { Bell, CheckCheck, CheckCircle2, CalendarClock, CookingPot } from 'lucide-react';
import { useStore } from './store';
import { buildNotifications, KIND_COLOR, KIND_LABEL, type AppNotification } from './notifications';

/** Notification bell: calculated from real records, with unread badge and dropdown panel. */
export default function NotificationBell({ go }: { go: (p: 'expiry' | 'leftovers') => void }) {
  const { ingredients, leftovers, readKeys, markRead } = useStore();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const items = useMemo(() => buildNotifications(ingredients, leftovers), [ingredients, leftovers]);
  const readSet = useMemo(() => new Set(readKeys), [readKeys]);
  const unread = items.filter(n => !readSet.has(n.key));

  // Close on outside click or Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  const openItem = (n: AppNotification) => {
    markRead([n.key]);
    setOpen(false);
    go(n.page);
  };

  return <div ref={wrapRef} className="relative">
    <button
      type="button"
      aria-label={`Notifications, ${unread.length} unread`}
      aria-expanded={open}
      onClick={() => setOpen(o => !o)}
      className={`relative rounded-xl border bg-white p-2.5 transition ${open ? 'border-[#70a37c] text-[#174c34]' : 'border-[#e2e8df] text-[#5d7464] hover:border-[#9dbfa4]'}`}
    >
      <Bell size={17} />
      {unread.length > 0 && <span className="absolute -right-1.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#dd7c3c] px-1 text-[9px] font-extrabold leading-none text-white ring-2 ring-[#fbfcf9]">{unread.length > 9 ? '9+' : unread.length}</span>}
    </button>

    {open && <div className="absolute right-0 top-full z-50 mt-2 w-[360px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-[#e4eae1] bg-white shadow-[0_18px_44px_rgba(16,41,27,.18)]" role="dialog" aria-label="Notifications">
      <div className="flex items-center justify-between border-b border-[#eef0ea] px-4 py-3">
        <div>
          <div className="text-[13px] font-extrabold text-[#173c28]">Notifications</div>
          <div className="text-[10px] text-[#8a978c]">{unread.length} unread · {items.length} total</div>
        </div>
        <button type="button" onClick={() => markRead(items.map(n => n.key))} disabled={unread.length === 0}
          className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold text-[#2f7a4c] transition hover:bg-[#eef6ec] disabled:cursor-not-allowed disabled:opacity-40">
          <CheckCheck size={13} /> Mark all as read
        </button>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center px-6 py-10 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e8f1e6] text-[#3c7a50]"><CheckCircle2 size={26} /></div>
          <h4 className="text-[14px] font-bold text-[#294331]">You're all caught up!</h4>
          <p className="mt-1 max-w-[240px] text-[11px] text-[#88958b]">No ingredients are expiring and no leftovers need attention right now.</p>
        </div>
      ) : (
        <ul className="max-h-[380px] divide-y divide-[#f0f2ec] overflow-y-auto">
          {items.map(n => {
            const isRead = readSet.has(n.key);
            const Icon = n.page === 'leftovers' ? CookingPot : CalendarClock;
            return <li key={n.key}>
              <button type="button" onClick={() => openItem(n)}
                className={`flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-[#f6f9f4] ${isRead ? 'opacity-60' : ''}`}>
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" style={{ background: `${KIND_COLOR[n.kind]}1a`, color: KIND_COLOR[n.kind] }}><Icon size={15} /></span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="truncate text-[12px] font-bold text-[#2c4635]">{n.title}</span>
                    {!isRead && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#dd7c3c]" aria-label="Unread" />}
                  </span>
                  <span className="mt-0.5 block text-[10.5px] leading-snug text-[#7d8d81]">{n.detail}</span>
                  <span className="mt-1.5 inline-flex rounded-full px-2 py-0.5 text-[9px] font-bold" style={{ background: `${KIND_COLOR[n.kind]}1a`, color: KIND_COLOR[n.kind] }}>{KIND_LABEL[n.kind]}</span>
                </span>
                {!isRead && <span onClick={e => { e.stopPropagation(); markRead([n.key]); }} role="button" title="Mark as read"
                  className="mt-1 shrink-0 rounded-md p-1 text-[#9aa99d] hover:bg-[#e8f1e6] hover:text-[#2f7a4c]"><CheckCheck size={14} /></span>}
              </button>
            </li>;
          })}
        </ul>
      )}
      <div className="border-t border-[#eef0ea] bg-[#fbfcf9] px-4 py-2 text-center text-[10px] text-[#9aa99d]">Based on today's date and your saved records</div>
    </div>}
  </div>;
}
