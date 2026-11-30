'use client';

import { useEffect } from 'react';
import { startNib } from './nib-draw';

// O Nib do app, desenhado em canvas pelo mesmo código aprovado na prévia (nib-draw.js).
// O canvas passa um pouco da caixa para caberem as mãos, o reflexo e os selos.
export function NibGlyph({ mood = 'idle', id }) {
  useEffect(() => startNib(), []);
  return <span className="nib-glyph"><canvas data-nib={mood} data-nib-id={id} aria-hidden="true" /></span>;
}

export function Nib({ mood = 'idle', size = 38, id }) {
  return <span className={'nib-face nib-' + mood} style={{ width: size, height: size }}><NibGlyph mood={mood} id={id} /></span>;
}
