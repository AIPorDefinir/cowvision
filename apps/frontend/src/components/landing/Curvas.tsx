import { cn } from "cn";

const CURVA = "M400 20 C560 30 720 120 730 250 C740 390 600 520 430 530 C250 540 90 450 75 300 C60 160 230 10 400 20 Z";
const ESCALAS = [1.1, 0.95, 0.8, 0.66, 0.52, 0.38, 0.24];

export function Curvas({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox="0 0 800 600"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      stroke="currentColor"
      className={cn("landing-curvas pointer-events-none", className)}
    >
      {ESCALAS.map((s, i) => (
        <path
          key={s}
          d={CURVA}
          transform={`translate(430 280) rotate(${i * 5}) scale(${s}) translate(-400 -280)`}
          strokeWidth={1.1}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  );
}
