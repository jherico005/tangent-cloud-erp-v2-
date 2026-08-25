// The signature element for the whole product: a curve with a straight
// line touching it at exactly one point — the literal meaning of "tangent."
// Reused as: logomark, stat-card accent, loading indicator, empty-state art.
// Keeping it as one small reusable component (instead of redrawing per use)
// is what keeps it feeling intentional rather than decorative.
export function TangentMark({
  className = 'h-6 w-6',
  color = '#C97A4A',
}: {
  className?: string;
  color?: string;
}) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <path
        d="M4 32 C 10 32, 14 8, 24 8 C 30 8, 34 14, 36 20"
        stroke="#4B5160"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <line x1="10" y1="26" x2="34" y2="6" stroke={color} strokeWidth="2" strokeLinecap="round" />
      <circle cx="22.3" cy="15.4" r="2.6" fill={color} />
    </svg>
  );
}
