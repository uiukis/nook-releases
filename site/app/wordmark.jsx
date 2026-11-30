'use client';

import { useId } from 'react';

// A logo: "Nook" em que o segundo "o" é o Nib em repouso, em vetor com as medidas do desenho aprovado.
export function Wordmark() {
  const id = useId();
  const pearl = id + 'p', bounce = id + 'b', edge = id + 'e';
  return <span className="logo" aria-hidden="true">No<span className="logo-o">
    <svg viewBox="-10 -19 20 19" preserveAspectRatio="xMidYMax meet">
      <defs>
        <radialGradient id={pearl} cx="-4" cy="-15" r="17" gradientUnits="userSpaceOnUse"><stop stopColor="#fff" /><stop offset=".5" stopColor="#f4f3fb" /><stop offset="1" stopColor="#c9c8dc" /></radialGradient>
        <linearGradient id={bounce} x1="0" y1="-8" x2="0" y2="0" gradientUnits="userSpaceOnUse"><stop stopColor="#c7b8ed" stopOpacity="0" /><stop offset="1" stopColor="#c7b8ed" stopOpacity=".8" /></linearGradient>
        <linearGradient id={edge} x1="0" y1="-19" x2="0" y2="0" gradientUnits="userSpaceOnUse"><stop stopColor="#fff" /><stop offset=".55" stopColor="#fff" stopOpacity=".25" /><stop offset="1" stopColor="#a893e0" /></linearGradient>
      </defs>
      <rect x="-10" y="-19" width="20" height="19" rx="9.4" fill={`url(#${pearl})`} />
      <rect x="-10" y="-19" width="20" height="19" rx="9.4" fill={`url(#${bounce})`} />
      <ellipse cx="-4.4" cy="-15.2" rx="3.4" ry="2.2" fill="#fff" opacity=".9" />
      <rect x="-9.65" y="-18.65" width="19.3" height="18.3" rx="9.1" fill="none" stroke={`url(#${edge})`} strokeWidth=".7" />
      <g className="logo-eyes" fill="#221c31"><rect x="-5.1" y="-13" width="3" height="5" rx="1.5" /><rect x="2.1" y="-13" width="3" height="5" rx="1.5" /></g>
      <g fill="#fff"><circle cx="-4" cy="-11.8" r=".65" /><circle cx="3.2" cy="-11.8" r=".65" /><circle cx="-3.1" cy="-9.1" r=".3" /><circle cx="4.1" cy="-9.1" r=".3" /></g>
    </svg>
  </span>k</span>;
}
