// Ảnh đại diện mẫu, vẽ bằng SVG theo cùng nét với nhà trong web. Không phải chân dung của người thật.
const PEOPLE = {
  demo: { bg: "#ffd9cc", skin: "#f0b98d", hair: "#2a2320", top: "#d43812", style: "short" },
  owner: { bg: "#ffe2a0", skin: "#e6a878", hair: "#1f1b1a", top: "#1b1d24", style: "bun" },
  a: { bg: "#d5e6e2", skin: "#f3c39b", hair: "#3b2a22", top: "#2f6f67", style: "long" },
  b: { bg: "#dcdff0", skin: "#d99a6c", hair: "#17161a", top: "#3f4a86", style: "cap" },
  c: { bg: "#f4dcd2", skin: "#efbd94", hair: "#8d8f99", top: "#a82a0b", style: "bob" },
};
const HAIR = {
  short: (c) => `<path fill="${c}" d="M30 43c-2-17 8-26 21-26 12 0 21 7 19 26l-4-9c-9 1-19 0-26-6-3 4-7 6-10 15Z"/>`,
  bun: (c) => `<circle cx="50" cy="13" r="8" fill="${c}"/><path fill="${c}" d="M30 45c-3-18 7-28 20-28s23 10 20 28c-2-9-8-15-20-16-12 1-18 7-20 16Z"/>`,
  long: (c) => `<path fill="${c}" d="M27 72c-1-14 1-21 1-31 0-15 9-25 22-25s22 10 22 25c0 10 2 17 1 31l-10 2V42c-6-2-13-6-17-11-3 6-6 9-9 11v32Z"/>`,
  cap: (c) => `<path fill="${c}" d="M31 45v-7h38v7l-3-6H34Z"/><path fill="#d43812" d="M29 37c0-13 9-20 21-20 11 0 20 6 21 17l10 3-1 4-51-1Z"/>`,
  bob: (c) => `<path fill="${c}" d="M27 57c-2-24 5-41 23-41s25 17 23 41l-7 1V40c-11 1-20-3-25-9-2 5-4 8-7 10v17Z"/>`,
};

export function avatar(name) {
  const p = PEOPLE[name];
  if (!p) return undefined;
  const back = p.style === "long" || p.style === "bob" ? `<path fill="${p.hair}" d="M29 40h42v${p.style === "long" ? 34 : 18}H29Z"/>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path fill="${p.bg}" d="M0 0h100v100H0Z"/>${back}
<path fill="${p.top}" d="M14 100c1-18 13-26 36-26s35 8 36 26Z"/><path fill="${p.skin}" d="M42 60h16v15c0 9-16 9-16 0Z"/><path fill="#0002" d="M42 66c5 4 11 4 16 0v4c-5 4-11 4-16 0Z"/>
<circle cx="31" cy="46" r="4" fill="${p.skin}"/><circle cx="69" cy="46" r="4" fill="${p.skin}"/><path fill="${p.skin}" d="M32 38c0-11 8-16 18-16s18 5 18 16v9c0 12-8 20-18 20s-18-8-18-20Z"/>
<circle cx="43" cy="46" r="2.2" fill="#2a2320"/><circle cx="57" cy="46" r="2.2" fill="#2a2320"/><path fill="none" stroke="#7c3a22" stroke-width="2" stroke-linecap="round" d="M44 55c4 4 8 4 12 0"/>${HAIR[p.style](p.hair)}</svg>`;
}
export const avatarUrl = (port, name) => `http://localhost:${port}/avatars/${name}.svg`;
