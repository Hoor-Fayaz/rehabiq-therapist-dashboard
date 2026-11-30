import React from 'react';
import { clsx } from 'clsx';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  dot?: boolean;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  dot = true,
  className,
}) => {
  const variantStyles = {
    success: 'bg-[#E5F2EC] text-[#2E6F4E] border-[#C8E4D5]',
    warning: 'bg-[#FDF3E1] text-[#C88A2B] border-[#F8DCAB]',
    danger: 'bg-[#FCEAEA] text-[#B84A4A] border-[#F7C6C6]',
    info: 'bg-[#EBF3FB] text-[#2B6CB0] border-[#CFE3F8]',
    neutral: 'bg-[#EFECE6] text-[#526058] border-[#E4E2DC]',
  };

  const dotStyles = {
    success: 'bg-[#2E6F4E]',
    warning: 'bg-[#C88A2B]',
    danger: 'bg-[#B84A4A]',
    info: 'bg-[#2B6CB0]',
    neutral: 'bg-[#78857D]',
  };

  return (
    <span
      className={clsx(
        'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border gap-1.5',
        variantStyles[variant],
        className
      )}
    >
      {dot && <span className={clsx('w-1.5 h-1.5 rounded-full shrink-0', dotStyles[variant])} />}
      {children}
    </span>
  );
};
