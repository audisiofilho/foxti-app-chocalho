// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { ReactNode } from 'react';

import { FERRO_FRAME, ferroShapes } from '@/ui/ferro/ferro-shapes';
import type { FerroName } from '@/ui/ferro/ferro-shapes';

import styles from './showcase.module.css';

const BASE_PATH = process.env.EXPO_BASE_URL ?? '';
const INSTALLER = 'https://github.com/audisiofilho/foxti-app-chocalho/releases/latest';
const FOXTI_SITE = 'https://foxtisolucoes.vercel.app';

/** A parede de ferros atrás do aparelho, como porta de casa de ferreiro. */
const WALL: readonly FerroName[] = [
  'calving',
  'heat',
  'wheel',
  'pregnant',
  'dryOff',
  'cow',
  'mating',
  'weaning',
  'milk',
  'insemination',
  'can',
  'pregnancyCheck',
  'male',
  'vaccination',
  'calf',
  'treatment',
  'heifer',
  'numbers',
  'drop',
  'bell',
];

/**
 * No computador, o aplicativo aparece em um aparelho desenhado, ao lado da apresentação. No celular, o
 * CSS esconde tudo isso e o aplicativo ocupa a tela: a página é a mesma, sem esperar JavaScript.
 */
export function Showcase({ children }: { children: ReactNode }) {
  return (
    <div className={styles.page}>
      <section className={styles.story} aria-label="Apresentação">
        <p className={styles.name}>
          <FerroMark name="bell" size={34} />
          Chocalho
        </p>
        <h1 className={styles.headline}>O chocalho toca quando a vaca precisa de você.</h1>
        <p className={styles.text}>
          Aplicativo para quem tira leite. Anota no curral, sem internet, e avisa a hora de secar,
          inseminar, fazer o toque e vacinar.
        </p>
        <div className={styles.invitation}>
          <img
            className={styles.qr}
            src={`${BASE_PATH}/qr.svg`}
            width={132}
            height={132}
            alt="QR Code que abre a demonstração no celular"
          />
          <div className={styles.ways}>
            <p className={styles.text}>
              Aponte a câmera e use no seu celular, ou mexa aqui mesmo no aparelho ao lado.
            </p>
            <a className={styles.installer} href={INSTALLER}>
              <FerroMark name="download" size={24} />
              Baixar para Android
            </a>
          </div>
        </div>
        <footer className={styles.credits}>
          <a href={FOXTI_SITE}>Projeto de demonstração da FoxTI</a>
          <span>A fazenda, as vacas e os números são inventados.</span>
          <span>© 2026 FoxTI. Todos os direitos reservados.</span>
        </footer>
      </section>
      <div className={styles.stage}>
        <div className={styles.wall} aria-hidden>
          {WALL.map((name) => (
            <FerroMark key={name} name={name} size={104} />
          ))}
        </div>
        <div className={styles.device}>
          <div className={styles.screen}>{children}</div>
        </div>
      </div>
    </div>
  );
}

function FerroMark({ name, size }: { name: FerroName; size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${FERRO_FRAME} ${FERRO_FRAME}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={4}
      strokeLinejoin="round"
      aria-hidden
    >
      {ferroShapes[name].map((path) => (
        <path key={path} d={path} />
      ))}
    </svg>
  );
}
