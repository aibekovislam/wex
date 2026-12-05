import Image from 'next/image';

export function Brand({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  return (
    <Image
      src={compact ? '/brand/wex-mark.svg' : '/brand/wex-logo.svg'}
      alt="wex"
      width={compact ? 32 : 106}
      height={compact ? 32 : 36}
      className={className}
      unoptimized
    />
  );
}
