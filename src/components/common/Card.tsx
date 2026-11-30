import React from 'react';
import { clsx } from 'clsx';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'muted' | 'sage' | 'hero';
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  className,
  ...props
}) => {
  const variantStyles = {
    default: 'bg-white border border-[#E4E2DC] shadow-[0_4px_16px_-2px_rgba(24,34,29,0.06)]',
    muted: 'bg-[#EFECE6] border border-[#E4E2DC]',
    sage: 'bg-[#E6F0EC] border border-[#CFE2D9]',
    hero: 'bg-[#2D4F3E] text-white border-0 shadow-[0_10px_25px_-5px_rgba(24,34,29,0.12)]',
  };

  return (
    <div
      className={clsx('rounded-2xl p-5 md:p-6 transition-all', variantStyles[variant], className)}
      {...props}
    >
      {children}
    </div>
  );
};
