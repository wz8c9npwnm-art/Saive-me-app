import { Info } from 'lucide-react';

interface IntegrationNoticeProps {
  title: string;
  description: string;
  tone?: 'neutral' | 'emergency';
}

/**
 * Honest prototype disclosure notice.
 * Uses uniform hairline borders and subtle surface tint rather than thick left accent bars.
 */
export function IntegrationNotice({
  title,
  description,
  tone = 'neutral',
}: IntegrationNoticeProps) {
  const styles =
    tone === 'emergency'
      ? 'bg-[#FFF5F5] border-[#F6C8CC] text-[#7F1D24]'
      : 'bg-[#F7F9FC] border-[#E2E8F0] text-[#17233A]';

  const iconColor = tone === 'emergency' ? 'text-[#E53945]' : 'text-[#185ADB]';

  return (
    <div
      role="note"
      className={`flex items-start gap-3 rounded-xl border px-4 py-3.5 ${styles}`}
    >
      <Info className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor}`} aria-hidden="true" />
      <div className="min-w-0 text-sm leading-relaxed">
        <p className="font-semibold">{title}</p>
        <p className="mt-0.5 text-[13px] opacity-85">{description}</p>
      </div>
    </div>
  );
}
