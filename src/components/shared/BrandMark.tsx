interface BrandMarkProps {
  inverted?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Single-element text wordmark for sAIve me.
 * Deliberately free of adjacent subtitle badges, location chips, or status dots.
 */
export function BrandMark({ inverted = false, size = 'md' }: BrandMarkProps) {
  const sizeClass =
    size === 'sm'
      ? 'text-lg'
      : size === 'lg'
        ? 'text-2xl'
        : 'text-xl';

  return (
    <span
      className={`font-[var(--font-display)] font-bold tracking-[-0.03em] whitespace-nowrap shrink-0 ${sizeClass} ${
        inverted ? 'text-white' : 'text-[#17233A]'
      }`}
    >
      s<span className={inverted ? 'text-[#93B8FF]' : 'text-[#185ADB]'}>AI</span>ve me
    </span>
  );
}
