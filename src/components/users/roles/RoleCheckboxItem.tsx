import React from 'react';

interface RoleCheckboxItemProps {
  role: string;
  checked: boolean;
  accent: 'indigo' | 'amber';
  onToggle: () => void;
}

export const RoleCheckboxItem: React.FC<RoleCheckboxItemProps> = ({
  role,
  checked,
  accent,
  onToggle,
}) => {
  const checkboxClass =
    accent === 'amber'
      ? 'rounded text-amber-600 focus:ring-amber-500'
      : 'rounded text-indigo-600 focus:ring-indigo-500';

  return (
    <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={onToggle}
        className={checkboxClass}
      />
      <span>{role}</span>
    </label>
  );
};
