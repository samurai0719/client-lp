import type { Metadata } from "next";
import { Inter, Noto_Sans_JP } from "next/font/google";
import "../adofy/adofy.css";
import "../contact/contact.css";
import "@/components/adofy/mk2/mk2.css";

import AdofyMetaPixel from "@/components/analytics/AdofyMetaPixel";
import MarketingHero from "@/components/adofy/marketing/MarketingHero";
import {
  CaseStudies,
  Contact,
  Cta,
  Exclusive,
  Faq,
  Flow,
  HeroCta,
  Issues,
  MobileBar,
  Model,
  Pricing,
  Reasons,
  Services,
  Simulation,
} from "@/components/adofy/mk2/Sections";

/**
 * adofy 建設業特化型マーケティング支援LP。
 * 集客ホームページ制作LP（/adofy・lp.adofy-site.com）とは別のページ。
 * 公開URL：https://marketing.adofy-site.com/ （proxy.ts でトップをこのページに割り当て）
 */

const ja = Noto_Sans_JP({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-mk2-ja", display: "swap", preload: false });
const en = Inter({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-mk2-en", display: "swap" });

export const metadata: Metadata = {
  title: "建設業特化型マーケティング支援｜adofy",
  description:
    "建設業に特化したマーケティング支援で、新規顧客の獲得から事業拡大まで一貫してサポート。月額固定費0円・工事成約手数料0円。各都道府県・各業種1社限定。",
  alternates: { canonical: "https://marketing.adofy-site.com/" },
  openGraph: {
    title: "建設業特化型マーケティング支援｜adofy",
    description: "月額固定費0円・工事成約手数料0円。各都道府県・各業種1社限定の建設業特化型マーケティング支援。",
    url: "https://marketing.adofy-site.com/",
    images: [{ url: "https://marketing.adofy-site.com/images/adofy/marketing/hero-pc.webp", width: 1672, height: 941 }],
    type: "website",
    locale: "ja_JP",
  },
  icons: {
    icon: [{ url: "/images/adofy-corp/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: { url: "/images/adofy-corp/apple-touch-icon.png", sizes: "180x180" },
  },
};

export default function AdofyMarketingPage() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: `document.documentElement.classList.add('adf-js')` }} />
      <AdofyMetaPixel />
      <div className={`mk2 ${ja.variable} ${en.variable}`} id="top">
        <header className="mk2-header">
          <div className="mk2-wrap mk2-header__inner">
            <a href="#top" className="mk2-header__brand" aria-label="adofy トップへ">
              <span className="mk2-header__logo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/adofy/logo.png" alt="adofy" width={1200} height={293} />
              </span>
              <span className="mk2-header__tag">建設業特化型マーケティング支援</span>
            </a>
            <Cta size="sm" />
          </div>
        </header>

        <main className="mk2-main">
          <h1 className="adf-sr">
            建設業特化型マーケティング支援｜adofy。新規顧客の獲得から事業拡大まで一貫してサポートします。
          </h1>
          {/* 01 ファーストビュー（PC・スマホで別画像）＋直下のCTA */}
          <MarketingHero />
          <HeroCta />
          {/* 02 集客実績（掲載内容は components/adofy/successStories.ts） */}
          <CaseStudies />
          <Issues />
          <Model />
          <Reasons />
          <Services />
          <Simulation />
          <Exclusive />
          <Pricing />
          <Flow />
          <Faq />
          {/* 12 最終CTA・問い合わせフォーム（ページ内） */}
          <Contact />
        </main>

        <footer className="mk2-footer">
          <div className="mk2-wrap">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/adofy/logo.png" alt="adofy" width={1200} height={293} />
            <p>© adofy</p>
          </div>
        </footer>
        <MobileBar />
      </div>
    </>
  );
}
