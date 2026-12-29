// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

export interface Point {
  x: number;
  y: number;
}

export type Stroke = readonly Point[];

/** O ferro da fazenda: traços em um quadro de 100 por 100. */
export type FarmBrand = readonly Stroke[];

export const BRAND_FRAME = 100;

/** Folga para o traço grosso não ser cortado na borda. */
const FRAME_MARGIN = 10;
/** Tremor da mão abaixo disso não muda o desenho. */
const HAND_TREMOR = 2.2;
/** O dedo que volta até esta distância do começo quis fechar o traço. */
const CLOSING_DISTANCE = 9;
const CURVE_TENSION = 6;
const DECIMAL_PLACES = 10;

/** Traço do dedo vira traço de ferro: sem tremor e, se quase fechou, fechado. */
export function forgeStroke(points: Stroke): Stroke {
  const first = points[0];
  const last = points.at(-1);
  if (first === undefined || last === undefined) return [];
  const smooth = simplify(points, HAND_TREMOR);
  const isAlmostClosed = smooth.length > 3 && distance(first, last) < CLOSING_DISTANCE;
  return isAlmostClosed ? [...smooth.slice(0, -1), first] : smooth;
}

/** Centraliza o desenho e estica até ocupar o quadro, sem deformar. */
export function fitToFrame(brand: FarmBrand): FarmBrand {
  const points = brand.flat();
  if (points.length === 0) return brand;
  const xs = points.map(({ x }) => x);
  const ys = points.map(({ y }) => y);
  const [left, right] = [Math.min(...xs), Math.max(...xs)];
  const [top, bottom] = [Math.min(...ys), Math.max(...ys)];
  const usableSize = BRAND_FRAME - FRAME_MARGIN * 2;
  const scale = usableSize / Math.max(right - left, bottom - top, 1);
  const offsetX = (BRAND_FRAME - (right - left) * scale) / 2;
  const offsetY = (BRAND_FRAME - (bottom - top) * scale) / 2;
  return brand.map((stroke) =>
    stroke.map(({ x, y }) => ({
      x: round((x - left) * scale + offsetX),
      y: round((y - top) * scale + offsetY),
    })),
  );
}

/** Caminho de SVG que passa por todos os pontos em curva contínua. */
export function pathOf(stroke: Stroke): string {
  const [first, ...rest] = stroke;
  if (first === undefined) return '';
  if (rest.length === 0) return `M${first.x} ${first.y}h0.01`;
  const curves = rest.map((point, index) => {
    const start = stroke[index] ?? first;
    const before = neighbor(stroke, index - 1) ?? start;
    const after = neighbor(stroke, index + 2) ?? point;
    const leave = {
      x: start.x + (point.x - before.x) / CURVE_TENSION,
      y: start.y + (point.y - before.y) / CURVE_TENSION,
    };
    const arrive = {
      x: point.x - (after.x - start.x) / CURVE_TENSION,
      y: point.y - (after.y - start.y) / CURVE_TENSION,
    };
    return `C${write(leave)} ${write(arrive)} ${write(point)}`;
  });
  return `M${write(first)}${curves.join('')}`;
}

/** No traço fechado, o vizinho da ponta é o outro lado da volta, para não sobrar quina. */
function neighbor(stroke: Stroke, index: number): Point | undefined {
  const first = stroke[0];
  const last = stroke.at(-1);
  const isClosed = first !== undefined && last !== undefined && distance(first, last) === 0;
  if (!isClosed) return stroke[index];
  const turnLength = stroke.length - 1;
  return stroke[(index + turnLength) % turnLength];
}

/** Ramer-Douglas-Peucker: guarda só os pontos que fazem diferença no desenho. */
function simplify(points: Stroke, tolerance: number): Stroke {
  const first = points[0];
  const last = points.at(-1);
  if (first === undefined || last === undefined || points.length < 3) return points;
  let farthestIndex = 0;
  let farthestDistance = 0;
  points.forEach((point, index) => {
    const deviation = distanceToSegment(point, first, last);
    if (deviation > farthestDistance) {
      farthestIndex = index;
      farthestDistance = deviation;
    }
  });
  if (farthestDistance <= tolerance) return [first, last];
  return [
    ...simplify(points.slice(0, farthestIndex + 1), tolerance).slice(0, -1),
    ...simplify(points.slice(farthestIndex), tolerance),
  ];
}

function distanceToSegment(point: Point, start: Point, end: Point): number {
  const length = distance(start, end);
  if (length === 0) return distance(point, start);
  const projection =
    ((point.x - start.x) * (end.x - start.x) + (point.y - start.y) * (end.y - start.y)) /
    length ** 2;
  const position = Math.min(1, Math.max(0, projection));
  return distance(point, {
    x: start.x + position * (end.x - start.x),
    y: start.y + position * (end.y - start.y),
  });
}

function distance(first: Point, second: Point): number {
  return Math.hypot(first.x - second.x, first.y - second.y);
}

function write({ x, y }: Point): string {
  return `${round(x)} ${round(y)}`;
}

function round(value: number): number {
  return Math.round(value * DECIMAL_PLACES) / DECIMAL_PLACES;
}
