"use client";

// ─────────────────────────────────────────────────────────────────────────────
// スタッフの似顔絵（パーツを組み合わせて作るオリジナルのSVG）
// 値はすべて「何番目のパーツか」の数字。サーバー側 sanitizeAvatar と同じキー。
// ─────────────────────────────────────────────────────────────────────────────

import { useId } from "react";

export type AvatarConfig = {
  face: number; skin: number; hair: number; hairColor: number; eyes: number; brows: number;
  nose: number; mouth: number; cheeks: number; glasses: number; beard: number; hat: number; color: number;
};

export const SKINS = ["#FFE3CC", "#F8D0AE", "#EDB98A", "#D69A6B", "#AC744C", "#7B4E33"];
export const HAIR_COLORS = ["#2A2421", "#4E3122", "#7B4A26", "#B07A45", "#E0BC6A", "#A4A4A4", "#B2393A", "#3D5CA8"];
/** 好きな色（服・背景・名前の色に使う） */
export const COLORS = [
  { c: "#E5484D", bg: "#FDE7E7", name: "赤" },
  { c: "#F2862B", bg: "#FFEEDD", name: "オレンジ" },
  { c: "#E8B520", bg: "#FFF5D6", name: "黄" },
  { c: "#7DB343", bg: "#EEF6E2", name: "黄緑" },
  { c: "#26A267", bg: "#DFF4E9", name: "緑" },
  { c: "#2F7BD9", bg: "#E1EDFC", name: "青" },
  { c: "#3BB4E5", bg: "#DFF3FB", name: "水色" },
  { c: "#EC5F98", bg: "#FCE6EF", name: "ピンク" },
  { c: "#8A5CD1", bg: "#EEE6FA", name: "紫" },
  { c: "#8D6E63", bg: "#F1EAE6", name: "茶" },
  { c: "#9AA3AF", bg: "#F0F2F5", name: "白" },
  { c: "#3A3F4B", bg: "#E5E7EB", name: "黒" },
];

export const PART_COUNTS = {
  face: 4, skin: SKINS.length, hair: 11, hairColor: HAIR_COLORS.length, eyes: 8, brows: 6,
  nose: 4, mouth: 8, cheeks: 3, glasses: 5, beard: 4, hat: 5, color: COLORS.length,
} as const satisfies Record<keyof AvatarConfig, number>;

export const DEFAULT_AVATAR: AvatarConfig = {
  face: 0, skin: 1, hair: 1, hairColor: 0, eyes: 1, brows: 0, nose: 0, mouth: 0,
  cheeks: 1, glasses: 0, beard: 0, hat: 0, color: 5,
};

export function normalizeAvatar(a: unknown): AvatarConfig {
  const src = (a && typeof a === "object" ? a : {}) as Record<string, unknown>;
  const out = { ...DEFAULT_AVATAR };
  (Object.keys(PART_COUNTS) as (keyof AvatarConfig)[]).forEach((k) => {
    const v = src[k];
    if (typeof v === "number" && Number.isInteger(v) && v >= 0 && v < PART_COUNTS[k]) out[k] = v;
  });
  return out;
}

export function randomAvatar(): AvatarConfig {
  const r = (n: number) => Math.floor(Math.random() * n);
  return {
    face: r(4), skin: r(4), hair: r(PART_COUNTS.hair - 1) + 1, hairColor: r(5), eyes: r(8), brows: r(6),
    nose: r(4), mouth: r(8), cheeks: r(3), glasses: Math.random() < 0.25 ? r(4) + 1 : 0,
    beard: Math.random() < 0.2 ? r(3) + 1 : 0, hat: Math.random() < 0.2 ? r(4) + 1 : 0, color: r(COLORS.length),
  };
}

export function avatarColor(a: unknown) {
  return COLORS[normalizeAvatar(a).color];
}

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v + amt)));
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

const INK = "#2B2522";

// ── 顔の形（中心 50,50） ──
const FACE_PATHS = [
  "M50 23 C66 23 76 35 76 51 C76 67 65 77 50 77 C35 77 24 67 24 51 C24 35 34 23 50 23 Z", // まる
  "M50 22 C64 22 74 34 74 50 C74 68 63 79 50 79 C37 79 26 68 26 50 C26 34 36 22 50 22 Z", // たまご
  "M50 23 C68 23 76 31 76 47 C76 66 70 76 50 76 C30 76 24 66 24 47 C24 31 32 23 50 23 Z", // しかく
  "M50 23 C66 23 76 34 76 49 C76 62 62 79 50 79 C38 79 24 62 24 49 C24 34 34 23 50 23 Z", // ほそあご
];
export const FACE_LABELS = ["まる", "たまご", "しかく", "ほそあご"];

// ── 髪（back = 顔の後ろ、front = 顔の上） ──
type Hair = { back?: string; front?: string; extra?: "bun" | "tail" | "curly" };
const HAIRS: Hair[] = [
  {}, // なし
  { front: "M23 49 C20 26 36 15 51 15 C66 15 80 25 77 49 C74 38 68 31 60 30 C56 34 44 35 36 32 C29 35 25 41 23 49 Z" }, // ショート
  { front: "M23 50 C19 24 38 13 54 15 C70 17 81 29 77 50 C75 40 71 33 64 31 C54 37 36 37 23 50 Z" }, // 七三
  { front: "M23 47 L24 27 L31 31 L32 16 L41 25 L47 11 L54 24 L62 14 L66 28 L74 22 L77 47 C71 36 61 31 50 31 C39 31 29 36 23 47 Z" }, // ツンツン
  { front: "M25 43 C25 27 37 20 50 20 C63 20 75 27 75 43 C69 33 60 29 50 29 C40 29 31 33 25 43 Z" }, // ぼうず
  { back: "M19 70 C14 32 31 14 50 14 C69 14 86 32 81 70 C78 73 72 73 70 70 L30 70 C28 73 22 73 19 70 Z",
    front: "M23 48 C21 23 38 15 50 15 C62 15 79 23 77 48 C75 40 71 34 66 33 L58 37 L50 33 L42 37 L34 33 C29 35 25 40 23 48 Z" }, // ボブ
  { back: "M17 92 C12 40 26 13 50 13 C74 13 88 40 83 92 Z",
    front: "M23 50 C20 23 38 14 50 14 C62 14 80 23 77 50 C73 33 61 26 50 24 C39 26 27 33 23 50 Z" }, // ロング
  { front: "M23 49 C20 24 37 16 50 16 C63 16 80 24 77 49 C73 35 63 29 50 29 C37 29 27 35 23 49 Z", extra: "tail" }, // ポニーテール
  { front: "M23 49 C21 25 37 18 50 18 C63 18 79 25 77 49 C73 36 63 29 50 29 C37 29 27 36 23 49 Z", extra: "bun" }, // おだんご
  { front: "M24 46 C23 30 35 21 50 21 C65 21 77 30 76 46 C71 37 61 32 50 32 C39 32 29 37 24 46 Z", extra: "curly" }, // くせ毛
  { back: "M21 58 C17 30 33 15 50 15 C67 15 83 30 79 58 Z",
    front: "M23 50 C21 24 38 15 52 15 C70 15 81 28 77 50 C74 42 70 36 66 34 C60 40 46 40 38 34 C31 37 26 43 23 50 Z" }, // ミディアム
];
export const HAIR_LABELS = ["なし", "ショート", "七三", "ツンツン", "ぼうず", "ボブ", "ロング", "ポニー", "おだんご", "くせ毛", "ミディアム"];

function Eyes({ v }: { v: number }) {
  const both = (f: (x: number, side: 1 | -1) => React.ReactNode) => (
    <>
      {f(40, -1)}
      {f(60, 1)}
    </>
  );
  switch (v) {
    case 0: // てん
      return both((x) => <circle key={x} cx={x} cy={51} r={2.4} fill={INK} />);
    case 1: // くりくり
      return both((x) => (
        <g key={x}>
          <ellipse cx={x} cy={51} rx={3.4} ry={4.2} fill={INK} />
          <circle cx={x + 1.1} cy={49.4} r={1.2} fill="#fff" />
        </g>
      ));
    case 2: // にっこり
      return both((x) => <path key={x} d={`M${x - 4} 52 Q${x} 46.5 ${x + 4} 52`} fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" />);
    case 3: // ねむい
      return both((x) => (
        <g key={x}>
          <path d={`M${x - 4} 50.5 L${x + 4} 50.5`} stroke={INK} strokeWidth={1.6} strokeLinecap="round" />
          <path d={`M${x - 3.2} 50.8 Q${x} 54.4 ${x + 3.2} 50.8 Z`} fill={INK} />
        </g>
      ));
    case 4: // きりっ
      return both((x, s) => (
        <path key={x} d={`M${x - 4.5} ${52 - s * 0.6} Q${x} ${46.6} ${x + 4.5} ${52 + s * 0.6} Q${x} 53.6 ${x - 4.5} ${52 - s * 0.6} Z`} fill={INK} />
      ));
    case 5: // ウインク
      return (
        <>
          <ellipse cx={40} cy={51} rx={3.2} ry={4} fill={INK} />
          <circle cx={41} cy={49.5} r={1.1} fill="#fff" />
          <path d="M56 49 L63 51.5 L56 54" fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        </>
      );
    case 6: // キラキラ
      return both((x) => (
        <g key={x}>
          <ellipse cx={x} cy={51} rx={4.2} ry={5} fill={INK} />
          <circle cx={x + 1.4} cy={49} r={1.6} fill="#fff" />
          <circle cx={x - 1.4} cy={53.2} r={0.8} fill="#fff" />
        </g>
      ));
    default: // まつげ
      return both((x, s) => (
        <g key={x}>
          <ellipse cx={x} cy={51.4} rx={3} ry={3.8} fill={INK} />
          <circle cx={x + 1} cy={50} r={1} fill="#fff" />
          <path d={`M${x + s * 2.6} 48.2 L${x + s * 5} 46.4 M${x + s * 3.4} 49.6 L${x + s * 5.8} 48.6`} stroke={INK} strokeWidth={1.3} strokeLinecap="round" />
        </g>
      ));
  }
}
export const EYES_LABELS = ["てん", "くりくり", "にっこり", "ねむい", "きりっ", "ウインク", "キラキラ", "まつげ"];

function Brows({ v, color }: { v: number; color: string }) {
  const p = { fill: "none", stroke: color, strokeLinecap: "round" as const };
  switch (v) {
    case 0: return <><path d="M35.5 43 Q40 40.5 44.5 42.4" {...p} strokeWidth={1.9} /><path d="M55.5 42.4 Q60 40.5 64.5 43" {...p} strokeWidth={1.9} /></>;
    case 1: return <><path d="M35 43 Q40 40 45 42" {...p} strokeWidth={3.4} /><path d="M55 42 Q60 40 65 43" {...p} strokeWidth={3.4} /></>;
    case 2: return <><path d="M35.5 41 Q40 37.5 44.5 40" {...p} strokeWidth={1.9} /><path d="M55.5 40 Q60 37.5 64.5 41" {...p} strokeWidth={1.9} /></>;
    case 3: return <><path d="M35.5 40.5 L44.5 43.4" {...p} strokeWidth={2.4} /><path d="M55.5 43.4 L64.5 40.5" {...p} strokeWidth={2.4} /></>;
    case 4: return <><path d="M35.5 43.4 L44.5 40.6" {...p} strokeWidth={2} /><path d="M55.5 40.6 L64.5 43.4" {...p} strokeWidth={2} /></>;
    default: return <><path d="M36 42.6 Q40 41 44 42.2" {...p} strokeWidth={1.1} /><path d="M56 42.2 Q60 41 64 42.6" {...p} strokeWidth={1.1} /></>;
  }
}
export const BROWS_LABELS = ["ふつう", "ふとい", "あがり", "おこり", "こまり", "ほそい"];

function Nose({ v, skin }: { v: number; skin: string }) {
  const d = shade(skin, -38);
  switch (v) {
    case 0: return <ellipse cx={50} cy={58} rx={1.6} ry={1.2} fill={d} />;
    case 1: return <path d="M50.5 54 Q53 58.5 49 59.2" fill="none" stroke={d} strokeWidth={1.4} strokeLinecap="round" />;
    case 2: return <ellipse cx={50} cy={58} rx={3} ry={2.3} fill={shade(skin, -18)} />;
    default: return null;
  }
}
export const NOSE_LABELS = ["ちょこん", "すっ", "まる", "なし"];

function Mouth({ v }: { v: number }) {
  const lip = "#8E3B3B";
  const s = { fill: "none", stroke: lip, strokeWidth: 1.9, strokeLinecap: "round" as const };
  switch (v) {
    case 0: return <path d="M44.5 64 Q50 68.6 55.5 64" {...s} />;
    case 1: return (
      <g>
        <path d="M43 63 Q50 63.6 57 63 Q56 71.5 50 71.5 Q44 71.5 43 63 Z" fill={lip} />
        <path d="M44.2 63.3 Q50 63.9 55.8 63.3 L55.4 65.2 Q50 65.8 44.6 65.2 Z" fill="#fff" />
      </g>
    );
    case 2: return (
      <g>
        <ellipse cx={50} cy={66} rx={3.6} ry={4.2} fill={lip} />
        <ellipse cx={50} cy={68.4} rx={2.4} ry={1.5} fill="#E57373" />
      </g>
    );
    case 3: return <path d="M45 65.4 L55 65.4" {...s} />;
    case 4: return <ellipse cx={50} cy={65.6} rx={2.3} ry={2.6} fill="none" stroke={lip} strokeWidth={1.8} />;
    case 5: return <path d="M44 64 Q47 67.4 50 64 Q53 67.4 56 64" {...s} strokeLinejoin="round" />;
    case 6: return <path d="M45 66 Q51 67 56 62.6" {...s} />;
    default: return (
      <g>
        <path d="M44.5 64 Q50 68.6 55.5 64" {...s} />
        <path d="M49.6 66.4 Q50.4 70.8 53.2 69.6 Q54 67.6 53 65.6" fill="#E57373" stroke={lip} strokeWidth={1} />
      </g>
    );
  }
}
export const MOUTH_LABELS = ["にこっ", "わはは", "おっ", "まじめ", "ぽかん", "ねこ", "にやり", "ぺろっ"];
export const CHEEKS_LABELS = ["なし", "ほっぺ", "そばかす"];

function Glasses({ v }: { v: number }) {
  const s = { fill: "none", stroke: "#2F2A28", strokeWidth: 1.6 };
  switch (v) {
    case 1: return <g {...s}><circle cx={40} cy={51} r={6.6} /><circle cx={60} cy={51} r={6.6} /><path d="M46.6 50.4 Q50 48.6 53.4 50.4 M33.4 50 L26 48 M66.6 50 L74 48" /></g>;
    case 2: return <g {...s}><rect x={32.6} y={46} width={14.8} height={10.4} rx={2.6} /><rect x={52.6} y={46} width={14.8} height={10.4} rx={2.6} /><path d="M47.4 50 L52.6 50 M32.6 49 L26 47.6 M67.4 49 L74 47.6" /></g>;
    case 3: return (
      <g>
        <path d="M32 47 L48 47 Q48 57 40 57 Q32 57 32 47 Z M52 47 L68 47 Q68 57 60 57 Q52 57 52 47 Z" fill="#26292F" />
        <path d="M48 48.4 L52 48.4 M32 47.6 L26 46.6 M68 47.6 L74 46.6" stroke="#26292F" strokeWidth={1.6} />
        <path d="M35 49.4 L38.4 49.4 M55 49.4 L58.4 49.4" stroke="#fff" strokeWidth={1.2} strokeLinecap="round" opacity={0.7} />
      </g>
    );
    case 4: return <g {...s} strokeWidth={1.4}><path d="M33 47.6 L47 47.6 M53 47.6 L67 47.6 M47 48.4 Q50 47 53 48.4" strokeWidth={2.2} /><path d="M33 47.6 Q33 56 40 56 Q47 56 47 47.6 M53 47.6 Q53 56 60 56 Q67 56 67 47.6" /></g>;
    default: return null;
  }
}
export const GLASSES_LABELS = ["なし", "まる", "しかく", "サングラス", "ハーフ"];

function Beard({ v, color }: { v: number; color: string }) {
  switch (v) {
    case 1: return <path d="M42.5 62.2 Q46 59.4 50 61.4 Q54 59.4 57.5 62.2 Q54 63.4 50 62.6 Q46 63.4 42.5 62.2 Z" fill={color} />;
    case 2: return <path d="M27 56 Q30 78 50 79.4 Q70 78 73 56 Q70 66 62 69 Q56 66.6 50 67.6 Q44 66.6 38 69 Q30 66 27 56 Z M42.5 62.2 Q46 59.4 50 61.4 Q54 59.4 57.5 62.2 Q54 63.4 50 62.6 Q46 63.4 42.5 62.2 Z" fill={color} />;
    case 3: return <path d="M27 56 Q30 78 50 79.4 Q70 78 73 56 Q69 70 50 71 Q31 70 27 56 Z" fill={color} opacity={0.28} />;
    default: return null;
  }
}
export const BEARD_LABELS = ["なし", "くちひげ", "あごひげ", "ぶしょう"];

function Hat({ v, color }: { v: number; color: string }) {
  switch (v) {
    case 1: // 工事用ヘルメット
      return (
        <g>
          <path d="M21 39 C21 17 79 17 79 39 Z" fill="#F7C531" />
          <path d="M47 19.4 L53 19.4 L53 39 L47 39 Z" fill="#E9AE12" />
          <rect x={16} y={37.4} width={68} height={5.4} rx={2.7} fill="#E9AE12" />
          <path d="M28 30 C30 24 36 21 41 21" fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" opacity={0.6} />
        </g>
      );
    case 2: // キャップ
      return (
        <g>
          <path d="M23 38 C23 18 77 18 77 38 Z" fill={color} />
          <path d="M60 37 Q80 34 88 40 Q78 42.6 60 41 Z" fill={shade(color, -30)} />
          <rect x={22} y={36} width={56} height={4} rx={2} fill={shade(color, -30)} />
          <circle cx={50} cy={20.4} r={2} fill={shade(color, -30)} />
        </g>
      );
    case 3: // はちまき
      return (
        <g>
          <path d="M23.6 37 Q50 31 76.4 37 L76.6 42.6 Q50 36.6 23.4 42.6 Z" fill="#F4F4F4" stroke="#D9D9D9" strokeWidth={0.6} />
          <path d="M76 38.6 L85 33 L83.6 40 L86.6 45 L76.4 42" fill="#F4F4F4" stroke="#D9D9D9" strokeWidth={0.6} />
          <circle cx={50} cy={37.4} r={3} fill="#E5484D" />
        </g>
      );
    case 4: // ニット帽
      return (
        <g>
          <path d="M23 40 C22 16 78 16 77 40 Z" fill={color} />
          <rect x={21} y={35} width={58} height={8} rx={4} fill={shade(color, -25)} />
          <circle cx={50} cy={15.4} r={5} fill={shade(color, 35)} />
        </g>
      );
    default: return null;
  }
}
export const HAT_LABELS = ["なし", "ヘルメット", "キャップ", "はちまき", "ニット帽"];

export default function Avatar({
  avatar, size = 40, ring, className = "", title, zoom,
}: {
  avatar: unknown;
  size?: number;
  /** 顔だけを大きく見せる（パーツ選びの見本用） */
  zoom?: boolean;
  /** 外側の色付きの縁（ログイン中など） */
  ring?: string;
  className?: string;
  title?: string;
}) {
  const a = normalizeAvatar(avatar);
  const uid = useId().replace(/:/g, "");
  const skin = SKINS[a.skin];
  const hairC = HAIR_COLORS[a.hairColor];
  const col = COLORS[a.color];
  const hair = HAIRS[a.hair] ?? HAIRS[0];
  const face = FACE_PATHS[a.face];
  const capped = a.hat === 1 || a.hat === 2 || a.hat === 4;

  return (
    <svg
      viewBox={zoom ? "18 17 64 64" : "0 0 100 100"}
      width={size}
      height={size}
      className={`shrink-0 rounded-full ${className}`}
      style={ring ? { boxShadow: `0 0 0 2px #fff, 0 0 0 ${size > 60 ? 5 : 4}px ${ring}` } : undefined}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <defs>
        <clipPath id={`c${uid}`}><circle cx={50} cy={50} r={50} /></clipPath>
        {/* ぼうしをかぶっているときは、ぼうしより上に髪が出ないようにする */}
        <clipPath id={`h${uid}`}><rect x={0} y={capped ? 33 : 0} width={100} height={100} /></clipPath>
      </defs>
      <g clipPath={`url(#c${uid})`}>
        <rect width={100} height={100} fill={col.bg} />
        {/* 後ろ髪 */}
        {hair.back && <path d={hair.back} fill={hairC} />}
        <g clipPath={`url(#h${uid})`}>
          {hair.extra === "tail" && <path d="M70 28 C93 25 94 62 81 74 C84 55 80 40 69 35 Z" fill={hairC} />}
          {hair.extra === "bun" && <circle cx={50} cy={15} r={9} fill={hairC} />}
        </g>
        {/* 服・首 */}
        <path d="M14 104 C14 86 30 80 50 80 C70 80 86 86 86 104 Z" fill={col.c} />
        <path d="M42 80.6 Q50 88 58 80.6" fill="none" stroke={shade(col.c, -35)} strokeWidth={2} strokeLinecap="round" />
        <rect x={43} y={70} width={14} height={11} rx={4} fill={shade(skin, -14)} />
        {/* 耳・顔 */}
        <ellipse cx={24.6} cy={53} rx={4.6} ry={5.6} fill={skin} />
        <ellipse cx={75.4} cy={53} rx={4.6} ry={5.6} fill={skin} />
        <path d={face} fill={skin} />
        {/* ほお */}
        {a.cheeks === 1 && <><ellipse cx={33} cy={60} rx={4.6} ry={2.8} fill="#F48A8A" opacity={0.45} /><ellipse cx={67} cy={60} rx={4.6} ry={2.8} fill="#F48A8A" opacity={0.45} /></>}
        {a.cheeks === 2 && (
          <g fill={shade(skin, -55)} opacity={0.55}>
            <circle cx={31} cy={58} r={0.9} /><circle cx={34} cy={60} r={0.9} /><circle cx={30.6} cy={61.2} r={0.9} />
            <circle cx={69} cy={58} r={0.9} /><circle cx={66} cy={60} r={0.9} /><circle cx={69.4} cy={61.2} r={0.9} />
          </g>
        )}
        <Beard v={a.beard} color={hairC} />
        <Nose v={a.nose} skin={skin} />
        <Mouth v={a.mouth} />
        <Eyes v={a.eyes} />
        <Brows v={a.brows} color={a.hair === 0 ? shade(hairC, 20) : hairC} />
        {/* 前髪 */}
        <g clipPath={`url(#h${uid})`}>
        {hair.front && <path d={hair.front} fill={hairC} />}
        {hair.extra === "curly" && (
          <g fill={hairC}>
            {[[27, 38], [32, 29], [40, 23], [50, 20.6], [60, 23], [68, 29], [73, 38], [36, 33], [46, 29], [55, 29], [64, 33]].map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r={6.6} />
            ))}
          </g>
        )}
        {hair.extra === "tail" && <rect x={69} y={31} width={5} height={5} rx={2} fill={col.c} transform="rotate(-20 71 33)" />}
        </g>
        <Glasses v={a.glasses} />
        <Hat v={a.hat} color={col.c} />
      </g>
    </svg>
  );
}
