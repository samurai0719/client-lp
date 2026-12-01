import type { Metadata } from "next";
import ExteriorSimulatorSection from "@/components/gaikou/ExteriorSimulatorSection";
import SingleMetaPixel from "@/components/analytics/SingleMetaPixel";
import { ELEVEN_META_PIXEL_ID } from "@/components/analytics/elevenPixel";
import "@/app/gaikou/gaikou.css";

/**
 * 外構AIシミュレーション（シミュレーションのみの単独ページ）
 * 公開URL: https://eleven-simulator.vercel.app/ （next.config.ts の beforeFiles で / をここへ書き換え）
 */
export const metadata: Metadata = {
  title: "外構AIシミュレーション",
  description: "自宅の写真を撮るだけで、外構リフォーム後の完成イメージをAIがシミュレーションします。",
  robots: { index: false, follow: false },
};

export default function ElevenSimulatorPage() {
  return (
    <div className="gaikou-lp">
      <SingleMetaPixel id={ELEVEN_META_PIXEL_ID} />
      <ExteriorSimulatorSection />
    </div>
  );
}
