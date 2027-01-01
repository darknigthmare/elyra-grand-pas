// The portable HTML supplies blob URLs before mounting. The PWA uses normal public paths.
export const embeddedArt = new Map<string, string>();
export function artwork(path: string) {
  return 'url("' + (embeddedArt.get(path) ?? path) + '")';
}

export function Crest() {
  return (
    <svg aria-hidden="true" width="46" height="46" viewBox="0 0 48 48" fill="none">
      <circle cx="24" cy="24" r="16" stroke="#c79248" strokeWidth="1.5" />
      <path d="m9 9 15 9L39 9l-9 15 9 15-15-9-15 9 9-15Z" fill="#d08a31" />
      <path d="m24 0 5 18 18 6-18 5-5 19-5-19-18-5 18-6Z" fill="#ffdf87" stroke="#10252a" strokeWidth="1" />
      <path d="m24 0 5 18-5 6ZM47 24l-18 5-5-5ZM24 48l-5-19 5-5ZM1 24l18-6 5 6Z" fill="#db9239" />
      <path d="m24 15 6 9-6 9-6-9Z" fill="#16383b" stroke="#fff4af" strokeWidth="1.2" />
      <path d="m24 19 3 5-3 5-3-5Z" fill="#85f8cd" />
    </svg>
  );
}

const pixels = {
  leaf: (
    <>
      <path fill="#349957" d="M5 25C0 16 11 5 28 3C32 20 21 29 5 25Z" />
      <path fill="#bafa72" d="M6 22Q8 9 27 4L14 17L10 15L10 20Z" stroke="none" />
      <path fill="none" stroke="#fff299" d="M3 29L22 11M14 18L15 12M11 22L20 21" />
    </>
  ),
  crystal: (
    <>
      <path fill="#9244cf" d="M4 20L13 6L23 2L28 12L19 27L8 30Z" />
      <path fill="#d991ff" d="M4 20L12 21L23 2L13 6ZM12 21L8 30L19 27Z" stroke="none" />
      <path d="M9 17L14 7L22 3L16 10L15 8Z" fill="#fff3ff" stroke="none" />
      <path d="M5 10V4M2 7H8M20 24L26 12" stroke="#f8d4ff" />
    </>
  ),
  scroll: (
    <>
      <path fill="#ffdd89" d="M8 3H25Q21 5 24 24Q25 30 18 30H5L7 25L6 9Z" />
      <path
        fill="#d58039"
        d="M3 10Q2 3 8 3H26Q31 3 29 10H22Q23 3 26 3Q20 4 21 10ZM17 30H6Q1 30 3 23H15Q13 30 19 30Z"
      />
      <path d="M10 14H20M10 18H15" stroke="#ba652b" />
      <path d="M20 23L24 31L26 27H30L26 20" fill="#af2636" />
      <circle cx="23" cy="21" r="5" fill="#ff563e" />
      <circle cx="23" cy="21" r="2" fill="#ffe584" stroke="none" />
    </>
  ),
  boot: (
    <>
      <path d="M6 3H21L19 16L28 22Q31 27 25 29H4L7 17Z" fill="#99522c" />
      <path d="M5 24Q18 27 28 23L29 28Q23 31 4 29ZM5 3H23V9H5Z" fill="#ffbf52" />
      <path stroke="#ffe8a6" d="M12 13H18M12 17L18 16M19 21L22 19" />
    </>
  ),
  sun: (
    <>
      <path
        d="M16 1L20 8L27 5L25 13L31 16L25 20L27 27L20 25L16 31L12 25L5 27L7 20L1 16L7 12L5 5L12 8Z"
        fill="#ffa326"
      />
      <circle cx="16" cy="16" r="8" fill="#ffe777" />
      <path d="M11 16Q11 11 16 11" stroke="#fff9cd" fill="none" />
    </>
  ),
};
export function Pixel({ name, size = 24 }: { name: keyof typeof pixels; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      stroke="#321d33"
      strokeWidth="1.65"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
      className={"pixel " + name}
    >
      {pixels[name]}
    </svg>
  );
}

export const fmt = (n: number) => n.toLocaleString("fr-FR");
export function Reward({ leaves, sparks }: { leaves: number; sparks: number }) {
  return (
    <span className="reward">
      <span>
        <Pixel name="leaf" />+{leaves}
        <span className="sr"> feuilles</span>
      </span>
      {sparks > 0 && (
        <span>
          <Pixel name="crystal" />+{sparks}
          <span className="sr"> étincelles</span>
        </span>
      )}
    </span>
  );
}
