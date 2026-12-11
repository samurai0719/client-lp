import type { ReactNode } from "react";

/**
 * 日本語の折り返しを文節単位にする。
 * 文字列の「|」で区切った単位を折り返さないかたまり（inline-block）にする。
 * iPhone の Safari は CSS の文節折り返し（word-break: auto-phrase）に未対応のため、手で区切る。
 */
export function Phrases({ text }: { text: string }) {
  return (
    <>
      {text.split("|").map((t, i) => (
        <span key={i} className="mk-ph">
          {t}
        </span>
      ))}
    </>
  );
}

/** CTAの直前に出す「人気のため1社限定」の案内 */
export function MkUrgency({ children }: { children?: ReactNode }) {
  return (
    <div className="mk-urgency" role="note">
      <p className="mk-urgency__lead">
        <span className="mk-ph">大変人気のサービスのため、</span>
      </p>
      <p className="mk-urgency__main">
        <span className="mk-ph">
          <strong>各都道府県一社のみ</strong>の
        </span>
        <span className="mk-ph">ご契約とさせていただきます。</span>
      </p>
      {children}
    </div>
  );
}
