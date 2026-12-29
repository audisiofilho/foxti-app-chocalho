// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

export interface ThemeColors {
  /** Alto das telas principais: sol a pino de dia, céu fechado na ordenha da madrugada. */
  brand: string;
  onBrand: string;
  background: string;
  /** Teclas, cartões e campos. */
  surface: string;
  surfacePressed: string;
  ink: string;
  inkSoft: string;
  line: string;
  /** Contorno de campo e de botão, que precisa aparecer no sol. */
  outline: string;
  action: string;
  onAction: string;
  /** Traço dos ferros: queimado no couro de dia, em brasa à noite. */
  ferro: string;
  tag: string;
  onTag: string;
  danger: string;
  onDanger: string;
  dangerText: string;
  /** Série do leite e do descarte nos gráficos. O par foi conferido para daltonismo. */
  milk: string;
  discard: string;
}

const SUN = '#FFC814';
const EMBER = '#FFCB3D';
const IRON = '#121B3A';
const WHITEWASH = '#FFFFFF';
const NIGHT = '#0B1330';
const URUCUM = '#C8102E';

export const lightColors: ThemeColors = {
  brand: SUN,
  onBrand: IRON,
  background: WHITEWASH,
  surface: '#EEF1F8',
  surfacePressed: '#DCE2F0',
  ink: IRON,
  inkSoft: '#525C7D',
  line: '#D9DEEB',
  outline: '#7C86A6',
  action: IRON,
  onAction: WHITEWASH,
  ferro: IRON,
  tag: SUN,
  onTag: IRON,
  danger: URUCUM,
  onDanger: WHITEWASH,
  dangerText: '#B80E2A',
  milk: '#2F5BD7',
  discard: '#D8435A',
};

export const darkColors: ThemeColors = {
  brand: '#142052',
  onBrand: EMBER,
  background: NIGHT,
  surface: '#1A2655',
  surfacePressed: '#26346E',
  ink: '#F3F5FD',
  inkSoft: '#AAB4D6',
  line: '#27336A',
  outline: '#6B78A8',
  action: EMBER,
  onAction: IRON,
  ferro: EMBER,
  tag: EMBER,
  onTag: IRON,
  danger: '#B30E29',
  onDanger: WHITEWASH,
  dangerText: '#FF8B96',
  milk: '#7398F5',
  discard: '#F2677A',
};
