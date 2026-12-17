import Script from "next/script";

// 高長建設の外構LP（/gaikou ＝ takanagakensetu.com/takanaga、/gaikou/diagnosis、/gaikou/thanks）だけに追加で読み込むMeta Pixel。
// 12/06 ご依頼により追加（株式会社イレブンと同じPixel ID）。コーポレートHP（/takanaga/**）には入れない。
// 既存の 818193851340214（app/layout.tsx）と 533491373010800（TakanagaMetaPixel）はそのまま残す。
export const TAKANAGA_LP_EXTRA_PIXEL_ID = "2600983333704143";

export default function TakanagaLpExtraPixel() {
  return (
    <>
      <Script id="meta-pixel-takanaga-lp-extra" strategy="afterInteractive">{`
        !function(f,b,e,v,n,t,s)
        {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
        n.callMethod.apply(n,arguments):n.queue.push(arguments)};
        if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
        n.queue=[];t=b.createElement(e);t.async=!0;
        t.src=v;s=b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t,s)}(window, document,'script',
        'https://connect.facebook.net/en_US/fbevents.js');
        fbq('init', '${TAKANAGA_LP_EXTRA_PIXEL_ID}');
        fbq('trackSingle', '${TAKANAGA_LP_EXTRA_PIXEL_ID}', 'PageView');
      `}</Script>
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          height="1"
          width="1"
          style={{ display: "none" }}
          src={`https://www.facebook.com/tr?id=${TAKANAGA_LP_EXTRA_PIXEL_ID}&ev=PageView&noscript=1`}
          alt=""
        />
      </noscript>
    </>
  );
}
