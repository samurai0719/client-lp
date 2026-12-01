// /nurse-top6 で使う小さな図（メダル・星・◎○・人の動き・連絡手段・施設・人物）

const MEDAL = {
  1: { face: "#f2c14e", edge: "#c8931d", ribbon: "#d9452f" },
  2: { face: "#c9cde0", edge: "#9aa0bb", ribbon: "#d9452f" },
  3: { face: "#e9925a", edge: "#b8632f", ribbon: "#d9452f" },
} as const;

export function Medal({ rank, size = 40 }: { rank: number; size?: number }) {
  if (rank <= 3) {
    const c = MEDAL[rank as 1 | 2 | 3];
    return (
      <svg viewBox="0 0 48 44" width={size} height={(size * 44) / 48} aria-label={`第${rank}位`} role="img">
        <path d="M6 26h36l-4 7 4 7H6l4-7z" fill={c.ribbon} />
        <circle cx="24" cy="20" r="16" fill={c.edge} />
        <circle cx="24" cy="20" r="13" fill={c.face} />
        <text x="24" y="26" textAnchor="middle" fontSize="17" fontWeight="900" fill="#7a4a10">{rank}</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-label={`第${rank}位`} role="img">
      <ellipse cx="24" cy="44" rx="12" ry="3" fill="#9aa3ad" />
      <circle cx="24" cy="21" r="18" fill="#2f86b5" />
      <circle cx="24" cy="21" r="15" fill="#4aa7d6" />
      <ellipse cx="18" cy="13" rx="6" ry="3.5" fill="#fff" opacity=".45" />
      <text x="24" y="28" textAnchor="middle" fontSize="19" fontWeight="900" fill="#fff">{rank}</text>
    </svg>
  );
}

export function Stars({ value }: { value: number }) {
  return (
    <span className="n6-stars" aria-label={`5点中${value}点`}>
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, value - i));
        const pct = fill >= 0.75 ? 100 : fill >= 0.25 ? 50 : 0;
        return (
          <span key={i} className="n6-star">
            ★<span style={{ width: `${pct}%` }}>★</span>
          </span>
        );
      })}
    </span>
  );
}

export function MarkIcon({ mark }: { mark: "double" | "single" }) {
  return (
    <svg viewBox="0 0 40 40" width="34" height="34" aria-label={mark === "double" ? "◎" : "○"} role="img">
      <circle cx="20" cy="20" r="16" fill="none" stroke="#e0807f" strokeWidth="3" />
      {mark === "double" && <circle cx="20" cy="20" r="8.5" fill="none" stroke="#e0807f" strokeWidth="3" />}
    </svg>
  );
}

export function Pace({ fast }: { fast: boolean }) {
  return fast ? (
    <svg viewBox="0 0 64 56" width="52" height="46" aria-label="スピード転職" role="img" fill="none" stroke="#f0b27a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="42" cy="9" r="5" />
      <path d="M38 18l-8 12 9 6-3 14M30 30l-9 4M38 18l9 8 8-3M39 36l9 4" />
      <path d="M4 22h14M8 30h10M2 38h12" />
    </svg>
  ) : (
    <svg viewBox="0 0 64 56" width="52" height="46" aria-label="じっくり転職" role="img" fill="none" stroke="#f0b27a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="32" cy="8" r="5" />
      <path d="M32 16v16l-6 14M32 32l6 14M32 20l-8 9M32 20l8 9" />
      <path d="M14 52h36" strokeDasharray="2 5" />
    </svg>
  );
}

export function ContactIcons() {
  return (
    <span className="n6-contact">
      <svg viewBox="0 0 24 24" width="26" height="26" aria-label="電話" role="img" fill="none" stroke="#e04fb3" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 3h3l2 5-2 1.5a12 12 0 0 0 6.5 6.5L16 14l5 2v3a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z" />
        <path d="M15 3a6 6 0 0 1 6 6M15 6.5A2.5 2.5 0 0 1 17.5 9" />
      </svg>
      <svg viewBox="0 0 24 24" width="26" height="26" aria-label="メール" role="img">
        <rect x="2" y="5" width="20" height="14" rx="1.5" fill="#ea6b78" />
        <path d="M2.5 6l9.5 7 9.5-7" fill="none" stroke="#fff" strokeWidth="1.6" />
      </svg>
      <svg viewBox="0 0 24 24" width="26" height="26" aria-label="LINE" role="img">
        <rect x="1" y="1" width="22" height="22" rx="6" fill="#4cc764" />
        <path d="M12 5.5c-4.1 0-7.3 2.6-7.3 5.8 0 2.9 2.5 5.2 6 5.7.3.1.5.3.4.7l-.2 1.2c0 .3.2.5.5.3 2.6-1.4 6.4-4.1 7.4-6.3.4-.5.5-1.1.5-1.6 0-3.2-3.2-5.8-7.3-5.8z" fill="#fff" />
        <text x="12" y="13.4" textAnchor="middle" fontSize="4.3" fontWeight="900" fill="#4cc764">LINE</text>
      </svg>
    </span>
  );
}

const FAC_COLORS = ["#e2559a", "#7fb0dd", "#8cc152", "#f2a83b"];
export function FacilityIcon({ i }: { i: number }) {
  const c = FAC_COLORS[i];
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke={c} strokeWidth="1.6" strokeLinejoin="round">
      {i === 2 ? (
        <>
          <path d="M3 11l9-7 9 7v10H3z" />
          <path d="M12 10v7M8.5 13.5h7" />
        </>
      ) : (
        <>
          <rect x="4" y="4" width="16" height="17" rx="1" />
          {i === 3 ? <path d="M8 8h2M14 8h2M8 12h2M14 12h2M10 21v-4h4v4" /> : <path d="M12 7v6M9 10h6M10 21v-4h4v4" />}
        </>
      )}
    </svg>
  );
}

/** 「こんな方におすすめ」の人物（看護師のイラスト） */
export function NurseFigure({ pose }: { pose: 1 | 2 | 3 }) {
  return (
    <svg viewBox="0 0 120 130" width="120" height="130" aria-hidden="true">
      <ellipse cx="60" cy="124" rx="34" ry="4" fill="#e9dfcf" />
      <path d="M36 122V78c0-12 10-20 24-20s24 8 24 20v44z" fill="#6f9a86" />
      <path d="M52 60l8 12 8-12" fill="#5a8571" />
      <rect x="68" y="80" width="9" height="11" rx="1.5" fill="#fff" />
      <circle cx="60" cy="38" r="17" fill="#f3d3b8" />
      <path d="M43 36c0-12 8-19 17-19s17 7 17 19c-3-6-9-9-17-9s-14 3-17 9z" fill="#5b3a27" />
      <path d="M75 30c6 2 8 8 6 14" stroke="#5b3a27" strokeWidth="5" strokeLinecap="round" fill="none" />
      {pose === 1 && (
        <>
          <path d="M53 42q2-2 4 0M63 42q2-2 4 0" stroke="#5b3a27" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <path d="M56 50q4-2 8 0" stroke="#b0705a" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <path d="M40 86l14 14" stroke="#6f9a86" strokeWidth="9" strokeLinecap="round" />
          <rect x="52" y="90" width="12" height="20" rx="2.5" fill="#333" transform="rotate(-18 58 100)" />
        </>
      )}
      {pose === 2 && (
        <>
          <circle cx="54" cy="40" r="1.8" fill="#5b3a27" />
          <circle cx="66" cy="40" r="1.8" fill="#5b3a27" />
          <path d="M57 50h6" stroke="#b0705a" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M82 84l18-20" stroke="#6f9a86" strokeWidth="9" strokeLinecap="round" />
          <rect x="96" y="44" width="5" height="26" rx="2" fill="#8a6a4a" transform="rotate(20 98 57)" />
        </>
      )}
      {pose === 3 && (
        <>
          <path d="M52 39l4 2M68 39l-4 2" stroke="#5b3a27" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M56 51q4-3 8 0" stroke="#b0705a" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <rect x="30" y="74" width="24" height="30" rx="2" fill="#fffdf6" stroke="#ccc" transform="rotate(-10 42 89)" />
          <text x="42" y="92" fontSize="6" textAnchor="middle" fill="#555" transform="rotate(-10 42 89)">¥4,500,000</text>
        </>
      )}
    </svg>
  );
}

export function Avatar({ tone }: { tone: "green" | "pink" }) {
  return (
    <svg viewBox="0 0 60 60" width="56" height="56" aria-hidden="true">
      <circle cx="30" cy="30" r="30" fill="#f4ece4" />
      <path d="M12 60c2-12 9-17 18-17s16 5 18 17z" fill={tone === "green" ? "#8fb28a" : "#e7a3ad"} />
      <path d="M14 34c-2-14 6-23 16-23s18 9 16 23l-4 6H18z" fill="#7a4a2c" />
      <circle cx="30" cy="30" r="11" fill="#f6d9c3" />
      <path d="M19 27c3-7 8-9 11-9s9 3 11 9c-5-3-11-4-22 0z" fill="#7a4a2c" />
      <circle cx="26" cy="31" r="1.4" fill="#3a2a20" />
      <circle cx="34" cy="31" r="1.4" fill="#3a2a20" />
      <path d="M27 35.5q3 2.4 6 0" stroke="#c0605a" strokeWidth="1.3" fill="none" strokeLinecap="round" />
    </svg>
  );
}
