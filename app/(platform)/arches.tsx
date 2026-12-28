export function Arches() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 680 260"
      preserveAspectRatio="xMaxYMid slice"
      className="pointer-events-none absolute inset-y-0 right-0 h-full w-3/4 text-primary [mask-image:linear-gradient(90deg,transparent,#000_65%)] sm:w-2/3 sm:[mask-image:linear-gradient(90deg,transparent,#000_28%)]"
    >
      {Array.from({ length: 32 }, (_, i) => (
        <path
          key={i}
          transform={`translate(${210 + i * 7} ${195 - i * 2}) rotate(-21)`}
          d="M0 165V-21a98 98 0 0 1 196 0v186"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeOpacity={0.15 + i * 0.018}
        />
      ))}
      <circle cx="535" cy="55" r="20" fill="currentColor" />
    </svg>
  );
}
