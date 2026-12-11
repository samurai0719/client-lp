import type { Metadata } from "next";
import { Suspense } from "react";
import "../../adofy/adofy.css";
import "../../contact/contact.css";
import "@/components/adofy/marketing/marketing-lux.css";
import AdofyMetaPixel from "@/components/analytics/AdofyMetaPixel";
import ConsultationForm from "@/components/adofy/contact/ConsultationForm";
import MarketingContactHeader from "@/components/adofy/marketing/MarketingContactHeader";

/**
 * マーケティング支援LP（/adofy-marketing）の無料相談フォーム。
 * 送信先（/api/consultations）・Meta計測は集客ホームページLPの相談フォームと共通で、
 * 相談内容の選択肢と見出しだけを集客支援向けにしている。
 */
export const metadata: Metadata = {
  title: "無料相談｜建設業特化型マーケティング支援 adofy",
  description: "建設会社向けの集客の無料相談フォームです。現在の集客状況やこれから増やしたい工事をお聞かせください。",
  robots: { index: false, follow: false },
};

export default function MarketingContactPage() {
  return (
    <div className="adf-lp adf-contact mk-lux">
      <AdofyMetaPixel />
      <MarketingContactHeader />
      <main className="adf-contact__main">
        <div className="adf-contact__intro mk-cintro">
          <p className="mk-cintro__eyebrow">FREE CONSULTATION</p>
          <h1 className="adf-contact__title mk-cintro__title">集客について、無料でご相談ください。</h1>
          <p className="mk-cintro__lead">
            現在の集客状況や、これから増やしたい工事をお聞かせください。
            御社の地域・業種で支援できるか（各都道府県・各業種1社限定）も含めてお答えします。
          </p>
          <ul className="adf-contact__badges">
            <li>相談無料</li>
            <li>月額固定費0円</li>
            <li>工事成約手数料0円</li>
          </ul>
        </div>

        <Suspense fallback={<div className="adf-form__skeleton" aria-hidden="true" />}>
          <ConsultationForm variant="marketing" thanksPath="/adofy-marketing/contact/thanks" />
        </Suspense>
      </main>
    </div>
  );
}
