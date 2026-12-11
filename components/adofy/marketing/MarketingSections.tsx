"use client";

import "./marketing.css";
import { CheckIcon, CtaButton, Reveal, SectionHeading } from "../ui";
import { MkUrgency, Phrases } from "./Phrases";

/**
 * 建設業特化型マーケティング支援LP（/adofy-marketing）の各セクション。
 * 文言は、adofy が実際に提供している支援（HP・LP制作、Meta広告運用、広告クリエイティブ、顧客管理システム）と、
 * ファーストビューに掲げている条件（月額固定費0円・工事成約手数料0円・1社限定）の範囲で書く。
 * 料金の細かな条件・保証・数値は、決まるまで載せない。
 */

export const MK_CTA_HREF = "/adofy-marketing/contact";
export const MK_CTA_LABEL = "無料で集客について相談する";
/** CTAの直前に出す一文 */

/* ── お悩み ─────────────────────────────────────────────────────────── */
const PROBLEMS = [
  "下請けの仕事から|脱却したい",
  "売上を伸ばしたいが、|どう伸ばせばいいか|分からない",
  "仕事はあるのに、|利益が残らない",
];

export function MkProblems() {
  return (
    <section className="adf-section adf-sec-paper mk-problems" aria-labelledby="mk-problems-h">
      <div className="adf-container mk-split">
        <Reveal variant="left" className="mk-split__photo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/adofy/photo-consulting.webp"
            alt="集客の悩みについてオンラインで相談する経営者（イメージ）"
            width={1672}
            height={941}
            loading="lazy"
            decoding="async"
          />
        </Reveal>
        <div className="mk-split__body">
          <SectionHeading eyebrow="PROBLEMS" title={<>こんなお悩み、<br />ありませんか？</>} id="mk-problems-h" />
          <ul className="mk-problems__list">
            {PROBLEMS.map((p, i) => (
              <Reveal as="li" key={p} index={i} className="mk-problems__item">
                <span className="mk-problems__check" aria-hidden="true">
                  <CheckIcon size={14} />
                </span>
                <span className="mk-problems__text">
                  <Phrases text={p} />
                </span>
              </Reveal>
            ))}
          </ul>
          <Reveal className="mk-problems__answer">
            <p>
              <span className="mk-ph">その悩み、</span>
              <span className="mk-ph">
                <strong>マーケティング</strong>で
              </span>
              <span className="mk-ph">解決できます。</span>
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ── サービス概要 ───────────────────────────────────────────────────── */
const SERVICES = [
  {
    no: "01",
    title: "集客戦略の設計",
    text: "御社の強み・対応エリア・受けたい工事をもとに、誰に・どこで・何を訴求するかを設計します。",
  },
  {
    no: "02",
    title: "Meta広告運用",
    text: "Instagram・Facebookへの広告配信を運用。配信エリアやターゲットを調整し、問い合わせ獲得につなげます。",
  },
  {
    no: "03",
    title: "広告クリエイティブ制作",
    text: "実際の職人や現場の映像を活かした動画・画像広告を制作。結果を見ながら改善を続けます。",
  },
  {
    no: "04",
    title: "広告専用LP制作",
    text: "広告から来たお客様が迷わず相談できるよう、工事内容に合わせた専用ページを制作します。",
  },
  {
    no: "05",
    title: "顧客管理システム導入",
    text: "問い合わせ内容・対応状況を一元管理。届いた問い合わせを取りこぼさない体制を整えます。",
  },
];

export function MkServices() {
  return (
    <section id="service" className="adf-section adf-sec-dark mk-services" aria-labelledby="mk-services-h">
      <div className="adf-container">
        <SectionHeading
          eyebrow="SERVICE"
          title={<>集客から受注まで、<br className="mk-br-sp" />一貫して支援します。</>}
          id="mk-services-h"
          center
          lead={<Phrases text="戦略・広告・ページ・顧客管理を、|バラバラではなく|ひとつの流れとして|設計します。" />}
        />
        <div className="mk-services__wrap">
          <Reveal variant="scale" className="mk-services__photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/adofy/photo-planning.webp"
              alt="集客の計画を話し合うadofyのチーム（イメージ）"
              width={1672}
              height={941}
              loading="lazy"
              decoding="async"
            />
          </Reveal>
          <ol className="mk-services__list">
            {SERVICES.map((s, i) => (
              <Reveal as="li" key={s.no} index={i} className="mk-services__item">
                <span className="mk-services__no">{s.no}</span>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ── 料金 ───────────────────────────────────────────────────────────── */
const PRICE_POINTS = [
  { label: "月額固定費", value: "0", unit: "円", text: "毎月の固定費はかかりません。" },
  { label: "工事成約手数料", value: "0", unit: "円", text: "工事が成約しても手数料はいただきません。" },
  { label: "各都道府県・各業種", value: "1", unit: "社限定", text: "同じ地域・同じ業種の競合会社は支援しません。" },
];

export function MkPricing() {
  return (
    <section id="pricing" className="adf-section adf-sec-paper mk-pricing" aria-labelledby="mk-pricing-h">
      <div className="adf-container">
        <SectionHeading
          eyebrow="PRICE"
          title="固定費も、成約手数料も0円。"
          id="mk-pricing-h"
          center
          lead={<Phrases text="費用の負担を抑えて、|集客の仕組みづくりを|始められます。" />}
        />
        <div className="mk-pricing__grid">
          {PRICE_POINTS.map((p, i) => (
            <Reveal key={p.label} index={i} className="mk-pricing__card">
              <p className="mk-pricing__label">{p.label}</p>
              <p className="mk-pricing__num">
                {p.value}
                <small>{p.unit}</small>
              </p>
              <p className="mk-pricing__text">{p.text}</p>
            </Reveal>
          ))}
        </div>
        <p className="mk-pricing__note">
          ※ 広告費の扱いなど、ご契約の詳しい条件は無料相談で御社の状況をうかがったうえでご説明します。
        </p>
      </div>
    </section>
  );
}

/* ── 体制（専属のマーケティング部門） ─────────────────────────────── */
const TEAM_POINTS = [
  { title: "建設業に特化", text: "外構・エクステリア、外壁塗装など、建設業の集客を専門に支援しています。" },
  { title: "制作から運用まで社内で一貫", text: "戦略・広告・LP・顧客管理を同じチームが担当し、成果を見ながら改善します。" },
  { title: "1社限定だから、本気で伴走", text: "同じ地域・業種の競合は受けないため、御社の集客だけに集中できます。" },
];

export function MkTeam() {
  return (
    <section className="adf-section adf-sec-paper2 mk-team" aria-labelledby="mk-team-h">
      <div className="adf-container mk-split mk-split--rev">
        <Reveal variant="right" className="mk-split__photo mk-split__photo--wide">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/adofy/marketing/partners.webp"
            alt="建設会社の経営者と並ぶadofyの担当者（イメージ）"
            width={941}
            height={610}
            loading="lazy"
            decoding="async"
          />
        </Reveal>
        <div className="mk-split__body">
          <SectionHeading
            eyebrow="PARTNER"
            title={<>御社専属の、<br />マーケティング部門に。</>}
            id="mk-team-h"
          />
          <ul className="mk-team__list">
            {TEAM_POINTS.map((t, i) => (
              <Reveal as="li" key={t.title} index={i} className="mk-team__item">
                <h3>{t.title}</h3>
                <p>{t.text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ── 支援の流れ ─────────────────────────────────────────────────────── */
const FLOW = [
  { title: "無料相談", text: "現在の集客状況や、これから増やしたい工事についてお聞きします。" },
  { title: "エリア・業種の確認", text: "1社限定のため、御社の地域・業種で支援できるかを確認します。" },
  { title: "集客の設計・制作", text: "集客戦略を設計し、広告クリエイティブと広告専用LPを制作します。" },
  { title: "広告配信スタート", text: "広告の配信を始め、問い合わせを顧客管理システムで受け取ります。" },
  { title: "改善を続ける", text: "反応を見ながら、広告・ページ・配信エリアを改善していきます。" },
];

export function MkFlow() {
  return (
    <section id="flow" className="adf-section adf-sec-paper mk-flow" aria-labelledby="mk-flow-h">
      <div className="adf-container">
        <SectionHeading eyebrow="FLOW" title="ご相談から支援開始まで" id="mk-flow-h" center />
        <ol className="mk-flow__list">
          {FLOW.map((f, i) => (
            <Reveal as="li" key={f.title} index={i} className="mk-flow__item">
              <span className="mk-flow__step">STEP {String(i + 1).padStart(2, "0")}</span>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ── 最終CTA ────────────────────────────────────────────────────────── */
export function MkFinalCta() {
  return (
    <section id="contact" className="mk-final" aria-labelledby="mk-final-h">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="mk-final__bg"
        src="/images/adofy-corp/hero-team.webp"
        alt=""
        width={1920}
        height={1081}
        loading="lazy"
        decoding="async"
      />
      <div className="adf-container mk-final__inner">
        <Reveal>
          <p className="mk-final__eyebrow">CONTACT</p>
          <h2 className="mk-final__title" id="mk-final-h">
            仕事を待つ経営から、
            <br />
            仕事を選ぶ経営へ。
          </h2>
          <p className="mk-final__lead">
            <Phrases text="まずは現在の|集客状況を|お聞かせください。|御社の地域・業種で|支援できるかも含めて、|無料で|ご相談いただけます。" />
          </p>
          <div className="mk-final__cta">
            <MkUrgency />
            <CtaButton label={MK_CTA_LABEL} href={MK_CTA_HREF} />
            <p>
              <Phrases text="月額固定費0円・|工事成約手数料0円" />
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
