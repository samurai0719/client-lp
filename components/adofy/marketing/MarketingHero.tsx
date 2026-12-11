"use client";

import { useInView } from "../motion";

/**
 * 建設業特化型マーケティング支援LPのファーストビュー（画像のみ）。
 * PC 1672×941 / スマホ 941×1672。比率は adofy.css の .adf-hero__frame と同じ。
 */
const HERO = {
  pc: "/images/adofy/marketing/hero-pc.webp",
  sp: "/images/adofy/marketing/hero-sp.webp",
  alt:
    "会社の売上を5倍に成長させます。建設業に特化したマーケティング支援で、新規顧客の獲得から事業拡大まで一貫してサポート。" +
    "月額固定費0円、工事成約手数料0円、各都道府県・各業種1社限定。仕事を待つ経営から、仕事を選ぶ経営へ。",
};

export default function MarketingHero() {
  const frameRef = useInView<HTMLDivElement>({ threshold: 0.05 });
  return (
    <section className="adf-hero" aria-label="ファーストビュー">
      <link rel="preload" as="image" href={HERO.pc} media="(min-width: 768px)" />
      <link rel="preload" as="image" href={HERO.sp} media="(max-width: 767px)" />
      <div ref={frameRef} className="adf-hero__frame">
        <picture>
          <source media="(min-width: 768px)" srcSet={HERO.pc} width={1672} height={941} />
          <img
            className="adf-hero__img"
            src={HERO.sp}
            alt={HERO.alt}
            width={941}
            height={1672}
            fetchPriority="high"
            loading="eager"
            decoding="async"
          />
        </picture>
      </div>
    </section>
  );
}
