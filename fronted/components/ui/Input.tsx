import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const Input: React.FC<InputProps> = ({ className, ...props }) => {
  return (
    <input
      className={`
        w-full px-5 py-3.5
        text-slate-800 dark:text-slate-100 
        bg-slate-100/80 dark:bg-slate-700/60
        border-2 border-transparent 
        rounded-xl
        focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900/50
        transition-all duration-300 ease-in-out
        placeholder:text-slate-400 dark:placeholder:text-slate-500
        disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:cursor-not-allowed
        ${className}
      `}
      {...props}
    />
  );
};