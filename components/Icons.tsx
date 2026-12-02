import type { SVGProps } from "react";

const base = { width: 16, height: 16, viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;
type P = SVGProps<SVGSVGElement>;

export const Plus = (p: P) => <svg {...base} {...p}><path d="M8 3v10M3 8h10" /></svg>;
export const Check = (p: P) => <svg {...base} {...p}><path d="M3 8.5l3.2 3L13 4.5" /></svg>;
export const Close = (p: P) => <svg {...base} {...p}><path d="M4 4l8 8M12 4l-8 8" /></svg>;
export const Up = (p: P) => <svg {...base} {...p}><path d="M8 13V3M4 7l4-4 4 4" /></svg>;
export const Down = (p: P) => <svg {...base} {...p}><path d="M8 3v10M4 9l4 4 4-4" /></svg>;
export const External = (p: P) => <svg {...base} {...p}><path d="M6 3H3.5v9.5H13V10M9 3h4v4M13 3L7.5 8.5" /></svg>;
export const Copy = (p: P) => <svg {...base} {...p}><rect x="5.5" y="5.5" width="8" height="8" rx="1.5" /><path d="M10.5 5.5v-2a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2" /></svg>;
export const Swap = (p: P) => <svg {...base} {...p}><path d="M3 5.5h9.5M10 3l2.5 2.5L10 8M13 10.5H3.5M6 8l-2.5 2.5L6 13" /></svg>;
export const Star = ({ filled, ...p }: P & { filled?: boolean }) => (
  <svg {...base} strokeWidth={1.25} fill={filled ? "currentColor" : "none"} {...p}>
    <path d="M8 1.8l1.9 4 4.3.5-3.2 3 .9 4.3L8 11.4l-3.9 2.2.9-4.3-3.2-3 4.3-.5z" />
  </svg>
);
export const Sun = (p: P) => <svg {...base} {...p}><circle cx="8" cy="8" r="2.75" /><path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M12.6 3.4l-1 1M4.4 11.6l-1 1" /></svg>;
export const Moon = (p: P) => <svg {...base} {...p}><path d="M13.5 9.6A5.8 5.8 0 0 1 6.4 2.5a5.8 5.8 0 1 0 7.1 7.1z" /></svg>;
