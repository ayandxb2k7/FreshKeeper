import { Ingredient, Leftover, daysUntil, formatDate, freshnessLabel } from './data';

export type NotificationKind = 'expired' | 'today' | 'soon' | 'leftover';
export interface AppNotification {
  key: string;
  kind: NotificationKind;
  title: string;
  detail: string;
  page: 'expiry' | 'leftovers';
}

const PRIORITY: Record<NotificationKind, number> = { expired: 0, today: 1, leftover: 2, soon: 3 };

/** Builds notifications from real ingredient and leftover records (no hardcoded messages). */
export function buildNotifications(ingredients: Ingredient[], leftovers: Leftover[]): AppNotification[] {
  const list: AppNotification[] = [];
  for (const i of ingredients) {
    const d = daysUntil(i.expiryDate);
    let kind: NotificationKind | null = null;
    if (d < 0) kind = 'expired';
    else if (d === 0) kind = 'today';
    else if (d <= 3) kind = 'soon';
    if (!kind) continue;
    list.push({
      key: `${kind}:${i.id}:${i.expiryDate}`,
      kind,
      title: i.name,
      detail: `${i.quantity} ${i.unit} · ${freshnessLabel(i.expiryDate)} (${formatDate(i.expiryDate)})`,
      page: 'expiry',
    });
  }
  for (const l of leftovers) {
    if (l.status !== 'available') continue;
    const d = daysUntil(l.useByDate);
    if (d > 1) continue;
    list.push({
      key: `leftover:${l.id}:${l.useByDate}`,
      kind: 'leftover',
      title: l.name,
      detail: `${l.quantity} ${l.unit} · Use by ${formatDate(l.useByDate)} · ${freshnessLabel(l.useByDate)}`,
      page: 'leftovers',
    });
  }
  return list.sort((a, b) => PRIORITY[a.kind] - PRIORITY[b.kind]);
}

export const KIND_LABEL: Record<NotificationKind, string> = {
  expired: 'Expired', today: 'Expires today', soon: 'Expiring soon', leftover: 'Leftover due',
};
export const KIND_COLOR: Record<NotificationKind, string> = {
  expired: '#c25748', today: '#c9822e', soon: '#b58a2d', leftover: '#5678a0',
};
