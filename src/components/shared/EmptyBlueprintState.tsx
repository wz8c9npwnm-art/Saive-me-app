import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

interface EmptyBlueprintStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  meta?: string;
  action?: ReactNode;
}

/**
 * Structured empty/blueprint state used in portal modules awaiting backend wiring.
 * Explicitly communicates what will live here without displaying fabricated records.
 */
export function EmptyBlueprintState({
  icon: Icon,
  title,
  description,
  meta,
  action,
}: EmptyBlueprintStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#CBD5E1] bg-[#F7F9FC] px-6 py-12 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#EAF2FF] text-[#185ADB]">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-[#17233A]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#4B5B73]">
        {description}
      </p>
      {meta && (
        <p className="mt-3 text-xs text-[#64748B]">{meta}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
