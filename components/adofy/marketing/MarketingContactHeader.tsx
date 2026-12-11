import Link from "next/link";

/** マーケティング支援LPの相談フォーム用ヘッダー（ロゴはLPへ戻る） */
export default function MarketingContactHeader() {
  return (
    <header className="adf-cheader mk-cheader">
      <div className="adf-cheader__inner">
        <Link href="/adofy-marketing" className="adf-logo" aria-label="adofy マーケティング支援のページへ">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="adf-logo__img" src="/images/adofy/logo-white.png" alt="adofy" width={1200} height={293} />
        </Link>
        <span className="adf-cheader__time">入力時間 約1分</span>
      </div>
    </header>
  );
}
