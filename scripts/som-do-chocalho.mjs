// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

// Sintetiza o som do chocalho em assets/sounds/chocalho.wav. Rode de novo se mudar os números.

import { writeFile } from 'node:fs/promises';

const SAMPLE_RATE = 22_050;
const DURATION_SECONDS = 2.3;
const BITS_PER_SAMPLE = 16;
const LOUDEST_SAMPLE = 32_000;

// Chapa dobrada não soa afinada como sino de igreja: os harmônicos são tortos e morrem depressa.
const PARTIALS = [
  { frequency: 587, level: 1, decay: 7 },
  { frequency: 871, level: 0.82, decay: 9 },
  { frequency: 1243, level: 0.5, decay: 12 },
  { frequency: 1718, level: 0.36, decay: 16 },
  { frequency: 2467, level: 0.22, decay: 24 },
  { frequency: 3391, level: 0.14, decay: 34 },
];

// O passo da vaca: duas batidas juntas, uma pausa, e o badalo que ainda balança.
const HITS = [
  { at: 0, level: 1, pitch: 1 },
  { at: 0.23, level: 0.62, pitch: 1.018 },
  { at: 0.74, level: 0.92, pitch: 0.994 },
  { at: 0.95, level: 0.5, pitch: 1.021 },
  { at: 1.42, level: 0.7, pitch: 1.004 },
  { at: 1.6, level: 0.3, pitch: 1.015 },
];

const STRIKE_SECONDS = 0.004;

function hitAt(time, { at, level, pitch }) {
  const elapsed = time - at;
  if (elapsed < 0) return 0;
  const strike = Math.min(1, elapsed / STRIKE_SECONDS);
  const ringing = PARTIALS.reduce(
    (sum, partial) =>
      sum +
      partial.level *
        Math.exp(-partial.decay * elapsed) *
        Math.sin(2 * Math.PI * partial.frequency * pitch * elapsed),
    0,
  );
  return level * strike * ringing;
}

function synthesize() {
  const samples = Array.from({ length: Math.round(SAMPLE_RATE * DURATION_SECONDS) }, (_, index) => {
    const time = index / SAMPLE_RATE;
    return HITS.reduce((sum, hit) => sum + hitAt(time, hit), 0);
  });
  const loudest = Math.max(...samples.map(Math.abs));
  return samples.map((sample) => Math.round((sample / loudest) * LOUDEST_SAMPLE));
}

function toWav(samples) {
  const bytesPerSample = BITS_PER_SAMPLE / 8;
  const dataSize = samples.length * bytesPerSample;
  const wav = Buffer.alloc(44 + dataSize);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(36 + dataSize, 4);
  wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(SAMPLE_RATE, 24);
  wav.writeUInt32LE(SAMPLE_RATE * bytesPerSample, 28);
  wav.writeUInt16LE(bytesPerSample, 32);
  wav.writeUInt16LE(BITS_PER_SAMPLE, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(dataSize, 40);
  samples.forEach((sample, index) => wav.writeInt16LE(sample, 44 + index * bytesPerSample));
  return wav;
}

const output = new URL('../assets/sounds/chocalho.wav', import.meta.url);
await writeFile(output, toWav(synthesize()));
console.log('Som gravado em assets/sounds/chocalho.wav');
