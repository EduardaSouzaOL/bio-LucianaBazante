/** Grafismo do hero: grade de pontos que esmaece do centro + dois caminhos dourados que "conectam os pontos" até a foto. */
const W = 480;
const H = 420;
const PASSO = 24;

const pontos: { x: number; y: number; o: number }[] = [];
for (let y = 12; y < H; y += PASSO)
  for (let x = 12; x < W; x += PASSO) {
    const f = Math.max(0, 1 - Math.hypot((x - 240) / 240, (y - 110) / 300) * 0.9);
    if (f > 0.08) pontos.push({ x, y, o: +(0.15 + f * 0.5).toFixed(2) });
  }

const esq = [[36, 180], [84, 132], [132, 156], [180, 108]];
const dir = [[300, 108], [348, 60], [396, 84], [444, 36]];
const caminho = (p: number[][]) => p.map((q, i) => `${i ? "L" : "M"}${q[0]} ${q[1]}`).join(" ");

export function Pontos() {
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMin slice" aria-hidden="true">
      <g fill="var(--color-branco)">
        {pontos.map((p) => (
          <circle key={`${p.x}-${p.y}`} cx={p.x} cy={p.y} r={1.3} opacity={p.o} />
        ))}
      </g>
      <g fill="none" stroke="var(--color-dourado)" strokeWidth={1.2} opacity={0.75}>
        <path d={caminho(esq)} />
        <path d={caminho(dir)} />
        <path d="M436 44l8-8M444 36l-10 1M444 36l-1 10" />
      </g>
      <g fill="var(--color-dourado)" opacity={0.9}>
        {[...esq, ...dir].map(([x, y]) => (
          <circle key={`n${x}-${y}`} cx={x} cy={y} r={3} />
        ))}
      </g>
    </svg>
  );
}
