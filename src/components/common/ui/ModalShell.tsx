import React from 'react';

interface ModalShellProps {
  isOpen?: boolean; // not used here since ProviderModal controls visibility
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const ModalShell: React.FC<ModalShellProps> = ({ onClose, title, children }) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/30 z-50">
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg max-w-md w-full p-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
};

export default ModalShell;
