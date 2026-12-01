/* The supplied logo files are square (1080×1080) with the wordmark centred.
   We show them unmodified, framed in a window that crops away only the transparent margin.
   Light theme: logo.png (black). Dark theme: logo-white.png (supplied white version). */
export function Logo({ width = 150, className = "" }: { width?: number; className?: string }) {
  const height = Math.round(width / 3.6);
  return (
    <span
      className={`relative inline-block overflow-hidden ${className}`}
      style={{ width, height }}
      role="img"
      aria-label="MOTAGEM PLUSS"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo.png"
        alt=""
        width={1080}
        height={1080}
        className="absolute inset-x-0 top-1/2 w-full max-w-none -translate-y-1/2 dark:hidden"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo-white.png"
        alt=""
        width={1080}
        height={1080}
        className="absolute inset-x-0 top-1/2 hidden w-full max-w-none -translate-y-1/2 dark:block"
      />
    </span>
  );
}
