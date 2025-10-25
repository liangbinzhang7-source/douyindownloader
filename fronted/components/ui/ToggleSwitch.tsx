import React from 'react';

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

export const ToggleSwitch: React.FC<ToggleSwitchProps> = ({ checked, onChange, disabled }) => {
  return (
    <label className="relative inline-flex items-center cursor-pointer">
      <input
        type="checkbox"
        className="sr-only peer"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        disabled={disabled}
      />
      <div
        className={`
          w-14 h-8
          bg-slate-300 dark:bg-slate-700
          rounded-full 
          peer 
          peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-500/50 dark:peer-focus:ring-blue-600/50
          peer-checked:after:translate-x-full 
          peer-checked:after:border-white 
          after:content-[''] 
          after:absolute 
          after:top-1 
          after:left-1
          after:bg-white 
          after:border-gray-300 
          after:border 
          after:rounded-full 
          after:h-6 
          after:w-6 
          after:transition-all 
          dark:border-gray-600 
          peer-checked:bg-gradient-to-r peer-checked:from-blue-500 peer-checked:to-cyan-400
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      ></div>
    </label>
  );
};