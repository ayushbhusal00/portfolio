/** Soft pastel wash with faint construction lines, painted behind the top of every page. Pure CSS/SVG, no JS. */
export default function HeroGradient({ tall = true }: { tall?: boolean }) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-x-0 top-0 -z-10 overflow-hidden ${
        tall ? "h-[1100px]" : "h-[640px]"
      }`}
      style={{
        maskImage: "linear-gradient(to bottom, black 55%, transparent)",
        WebkitMaskImage: "linear-gradient(to bottom, black 55%, transparent)",
      }}
    >
      <div className='hero-wash absolute inset-0' />
      <svg
        className='absolute left-1/2 top-0 h-full w-[1600px] -translate-x-1/2 text-text-base opacity-[0.045] dark:opacity-[0.08]'
        viewBox='0 0 1600 1100'
        fill='none'
        stroke='currentColor'
        strokeWidth='1'
      >
        <line x1='400' y1='0' x2='400' y2='1100' />
        <line x1='800' y1='0' x2='800' y2='1100' />
        <line x1='1200' y1='0' x2='1200' y2='1100' />
        <line x1='0' y1='90' x2='1600' y2='90' />
        <line x1='0' y1='780' x2='1600' y2='780' />
        <circle cx='800' cy='500' r='410' />
        <line x1='400' y1='90' x2='1200' y2='1000' />
        <line x1='1200' y1='90' x2='400' y2='1000' />
      </svg>
    </div>
  );
}
