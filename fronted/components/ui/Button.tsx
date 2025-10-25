import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({ children, className, ...props }) => {
  return (
    <button
      className={`
        flex items-center justify-center px-6 py-3
        text-base font-semibold text-white
        bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600
        dark:from-blue-600 dark:to-cyan-600 dark:hover:from-blue-700 dark:hover:to-cyan-700
        rounded-full shadow-lg shadow-blue-500/20 hover:shadow-xl hover:shadow-blue-500/30
        focus:outline-none focus:ring-4 focus:ring-blue-500/50 dark:focus:ring-blue-400/50
        transition-all duration-300 ease-in-out
        hover:-translate-y-0.5 active:scale-95
        disabled:bg-none disabled:bg-slate-400 disabled:shadow-none disabled:translate-y-0 disabled:cursor-not-allowed dark:disabled:bg-slate-600
        ${className}
      `}
      {...props}
    >
      {children}
    </button>
  );
};