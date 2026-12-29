const FIELD_SIZE = 1600;

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generateStars(count: number, seed: number, maxOpacity: number): string {
  const rand = mulberry32(seed);
  const stars: string[] = [];
  for (let i = 0; i < count; i++) {
    const x = Math.floor(rand() * FIELD_SIZE) - FIELD_SIZE / 2;
    const y = Math.floor(rand() * FIELD_SIZE) - FIELD_SIZE / 2;
    const opacity = (0.15 + rand() * maxOpacity).toFixed(2);
    stars.push(`${x}px ${y}px 0 rgba(255,255,255,${opacity})`);
  }
  return stars.join(",");
}

const FAR_STARS = generateStars(220, 1, 0.35);
const NEAR_STARS = generateStars(70, 2, 0.55);

export default function StarField() {
  return (
    <div aria-hidden="true" className="fixed inset-0 -z-10 overflow-hidden bg-bg">
      <div className="star-layer star-layer--far" style={{ boxShadow: FAR_STARS }} />
      <div className="star-layer star-layer--near" style={{ boxShadow: NEAR_STARS }} />
    </div>
  );
}
