import React from 'react';
import { clsx } from 'clsx';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  icon,
  className,
  disabled,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center font-medium transition-all duration-150 rounded-xl focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

  const sizeStyles = {
    sm: 'text-xs px-3 py-1.5 gap-1.5',
    md: 'text-sm px-4 py-2.5 gap-2',
    lg: 'text-base px-5 py-3 gap-2.5',
  };

  const variantStyles = {
    primary:
      'bg-[#244435] text-white hover:bg-[#193126] active:bg-[#12231b] shadow-sm focus:ring-[#244435]',
    secondary:
      'bg-[#E6F0EC] text-[#244435] hover:bg-[#d8e7e1] active:bg-[#c9ddd5] focus:ring-[#5E8370]',
    outline:
      'border border-[#E4E2DC] bg-white text-[#18221D] hover:bg-[#F7F6F2] hover:border-[#78857D] focus:ring-[#244435]',
    danger:
      'bg-[#FCEAEA] text-[#B84A4A] border border-[#F4C7C7] hover:bg-[#F9DADA] focus:ring-[#B84A4A]',
    ghost:
      'bg-transparent text-[#526058] hover:bg-[#EFECE6] hover:text-[#18221D] focus:ring-[#244435]',
  };

  return (
    <button
      className={clsx(baseStyles, sizeStyles[size], variantStyles[variant], className)}
      disabled={disabled}
      {...props}
    >
      {icon && <span className="inline-flex shrink-0">{icon}</span>}
      {children}
    </button>
  );
};
