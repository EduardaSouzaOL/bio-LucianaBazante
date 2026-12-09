import type { SVGProps } from "react";

const base = { viewBox: "0 0 24 24", fill: "none", "aria-hidden": true } as const;
type P = SVGProps<SVGSVGElement>;

export const IconeWhatsapp = (p: P) => (
  <svg {...base} stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" {...p}>
    <path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z" />
    <path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-1.8-1.8l.8-1-1-2z" />
  </svg>
);
export const IconeInstagram = (p: P) => (
  <svg {...base} stroke="currentColor" strokeWidth={1.6} {...p}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17" cy="7" r=".8" fill="currentColor" />
  </svg>
);
export const IconeLinkedin = (p: P) => (
  <svg {...base} stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" {...p}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
    <path d="M8 10.5v6M8 7.5v.01M11.5 16.5v-6M11.5 13c0-1.5 1-2.5 2.3-2.5s2.2.9 2.2 2.5v3.5" />
  </svg>
);
export const IconePlay = (p: P) => (
  <svg {...base} stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M10 8.5l5.5 3.5-5.5 3.5z" />
  </svg>
);
export const IconePontos = (p: P) => (
  <svg {...base} stroke="currentColor" strokeWidth={1.6} {...p}>
    <circle cx="6" cy="6" r="2" />
    <circle cx="18" cy="6" r="2" />
    <circle cx="12" cy="18" r="2" />
    <path d="M8 6h8M7 7.7l4 8.6M17 7.7l-4 8.6" />
  </svg>
);
export const IconeDoc = (p: P) => (
  <svg {...base} stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" {...p}>
    <path d="M6 3h8l4 4v14H6z" />
    <path d="M14 3v4h4M9 12h6M9 16h6" />
  </svg>
);
export const IconeSeta = (p: P) => (
  <svg {...base} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
