// The engraved rosette printed on banknotes and cheques, drawn here from a polar equation
const STEPS = 720;

const rosette = (radius, wave, petals, phase) =>
  Array.from({ length: STEPS }, (_, i) => {
    const t = (i / STEPS) * 2 * Math.PI;
    const r = radius + wave * Math.cos(petals * t + phase);
    return `${i ? 'L' : 'M'}${(r * Math.cos(t)).toFixed(1)} ${(r * Math.sin(t)).toFixed(1)}`;
  }).join('') + 'Z';

const PATHS = [0, 1, 2, 3, 4, 5].flatMap((i) => [
  rosette(78, 18, 14, (i * Math.PI) / 3),
  rosette(42, 11, 9, (i * Math.PI) / 3),
]);

export default function Guilloche() {
  return (
    <svg className="guilloche" viewBox="-100 -100 200 200" aria-hidden="true">
      {PATHS.map((d) => <path key={d} d={d} />)}
    </svg>
  );
}
