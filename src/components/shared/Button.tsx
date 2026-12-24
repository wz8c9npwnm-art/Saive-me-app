import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'emergency' | 'ghost' | 'inverted';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#185ADB] text-white hover:bg-[#1348B5] active:bg-[#0F3B94] border border-transparent',
  secondary:
    'bg-white text-[#17233A] border border-[#CBD5E1] hover:bg-[#F7F9FC] hover:border-[#94A3B8]',
  emergency:
    'bg-[#E53945] text-white hover:bg-[#C92A35] active:bg-[#A61E28] border border-transparent',
  ghost:
    'bg-transparent text-[#4B5B73] hover:text-[#17233A] hover:bg-[#F1F5F9] border border-transparent',
  inverted:
    'bg-white text-[#17233A] hover:bg-[#EAF2FF] border border-transparent',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[36px] px-3.5 py-1.5 text-sm rounded-lg',
  md: 'min-h-[42px] px-5 py-2.5 text-sm rounded-lg',
  lg: 'min-h-[48px] px-6 py-3 text-[15px] rounded-lg',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 font-medium whitespace-nowrap shrink-0 transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
