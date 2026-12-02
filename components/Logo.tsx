/** Five picks on an orbit; rank 1 glows orange. */
export function Logo({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden className={className}>
      <circle cx="16" cy="16" r="11" stroke="#b8c2da" stroke-width="1.4" opacity=".55"/>
      <circle cx="22.31" cy="6.99" r="3.4" fill="#fb923c"/><circle cx="26.52" cy="19.22" r="1.9" fill="#eef2ff" opacity="0.83"/><circle cx="16.19" cy="27.0" r="1.9" fill="#eef2ff" opacity="0.71"/><circle cx="5.6" cy="19.58" r="1.9" fill="#eef2ff" opacity="0.59"/><circle cx="9.38" cy="7.22" r="1.9" fill="#eef2ff" opacity="0.47"/>
    </svg>
  );
}
