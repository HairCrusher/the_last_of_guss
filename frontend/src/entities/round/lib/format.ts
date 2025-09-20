import { RoundStatus } from '../model/types';

const formatter = new Intl.DateTimeFormat('ru-RU', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit'
});

const statusLabels: Record<RoundStatus, string> = {
  active: 'Активен',
  cooldown: 'Обратный отсчёт',
  finished: 'Завершён'
};

export const formatDateTime = (iso: string): string => formatter.format(new Date(iso));

export const formatDuration = (seconds: number): string => {
  const safeSeconds = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(safeSeconds / 60)
    .toString()
    .padStart(2, '0');
  const secs = (safeSeconds % 60).toString().padStart(2, '0');
  return `${minutes}:${secs}`;
};

export const statusLabel = (status: RoundStatus): string => statusLabels[status];
