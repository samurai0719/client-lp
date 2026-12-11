import type { Metadata } from "next";
import "../../../adofy/adofy.css";
import "../../../contact/contact.css";
import "@/components/adofy/marketing/marketing-lux.css";
import AdofyMetaPixel from "@/components/analytics/AdofyMetaPixel";
import { ThanksBody } from "@/components/adofy/contact/ContactChrome";
import MarketingContactHeader from "@/components/adofy/marketing/MarketingContactHeader";

export const metadata: Metadata = {
  title: "無料相談を受け付けました｜adofy",
  description: "無料相談のお申し込みを受け付けました。内容を確認後、ご連絡いたします。",
  robots: { index: false, follow: false },
};

export default function MarketingThanksPage() {
  return (
    <div className="adf-lp adf-contact mk-lux">
      <AdofyMetaPixel />
      <MarketingContactHeader />
      <main className="adf-contact__main adf-contact__main--thanks">
        <ThanksBody />
      </main>
    </div>
  );
}
