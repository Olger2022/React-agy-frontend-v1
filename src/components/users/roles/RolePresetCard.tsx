import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface RolePresetCardProps {
  title: string;
  description: string;
  badgeText: string;
  icon: LucideIcon;
  selected: boolean;
  compact?: boolean;
  accent: 'indigo' | 'amber';
  onSelect: () => void;
}

const ACCENT_STYLES = {
  indigo: {
    selected:
      'border-indigo-600 dark:border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-200 shadow-xs',
    icon: 'text-indigo-600 dark:text-indigo-400',
    badge: 'bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300',
  },
  amber: {
    selected:
      'border-amber-600 dark:border-amber-500 bg-amber-50/70 dark:bg-amber-950/40 text-amber-950 dark:text-amber-200 shadow-xs',
    icon: 'text-amber-600 dark:text-amber-400',
    badge: 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300',
  },
};

export const RolePresetCard: React.FC<RolePresetCardProps> = ({
  title,
  description,
  badgeText,
  icon: Icon,
  selected,
  compact = false,
  accent,
  onSelect,
}) => {
  const styles = ACCENT_STYLES[accent];

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${
        selected
          ? styles.selected
          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-300'
      }`}
    >
      <div className="flex items-center gap-1.5 font-bold text-xs">
        <Icon className={`w-4 h-4 ${styles.icon}`} />
        <span>{title}</span>
      </div>
      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{description}</p>
      {!compact && (
        <span
          className={`inline-block mt-2 text-[10px] font-mono px-1.5 py-0.2 rounded ${styles.badge}`}
        >
          {badgeText}
        </span>
      )}
    </button>
  );
};
