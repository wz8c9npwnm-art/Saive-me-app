interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  align = 'left',
}: SectionHeaderProps) {
  const alignment = align === 'center' ? 'mx-auto text-center items-center' : 'text-left items-start';

  return (
    <div className={`flex flex-col max-w-2xl ${alignment}`}>
      {eyebrow && (
        <p className="text-sm font-medium text-[#185ADB]">{eyebrow}</p>
      )}
      <h2 className="mt-2 text-[clamp(1.75rem,3vw,2.35rem)] font-bold leading-[1.15] tracking-[-0.025em] text-[#17233A]">
        {title}
      </h2>
      {description && (
        <p className="mt-3.5 text-[16px] leading-[1.65] text-[#4B5B73]">
          {description}
        </p>
      )}
    </div>
  );
}
