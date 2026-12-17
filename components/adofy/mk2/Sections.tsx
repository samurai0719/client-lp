"use client";

import { Suspense, useState, type ReactNode } from "react";
import { useInView } from "../motion";
import ConsultationForm from "../contact/ConsultationForm";
import { INDUSTRY_LABEL, STORY_CASES, STORY_NOTES, type StoryCase } from "../successStories";
import { Phrases } from "../marketing/Phrases";

/**
 * adofy 建設業特化型マーケティング支援LP（/adofy-marketing）の本文セクション。
 * 掲載ルール：提供された数値・事実だけを使う。料金の細かな条件・保証・未提供の実績は載せない。
 */

export const CTA_LABEL = "無料で売上拡大について相談する";
export const CTA_HREF = "#contact";

/* ── 共通パーツ ─────────────────────────────────────────────────────── */

function Rv({ children, className = "", delay = 0, as: Tag = "div" }: {
  children: ReactNode; className?: string; delay?: number; as?: "div" | "li" | "section" | "article";
}) {
  const ref = useInView<HTMLDivElement>({ threshold: 0.12 });
  const Comp = Tag as "div";
  return (
    <Comp ref={ref} className={`mk2-rv ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </Comp>
  );
}

function Head({ en, title, lead, center = false, dark = false, id }: {
  en: string; title: ReactNode; lead?: ReactNode; center?: boolean; dark?: boolean; id: string;
}) {
  return (
    <Rv className={`mk2-head${center ? " is-center" : ""}${dark ? " is-dark" : ""}`}>
      <p className="mk2-head__en">{en}</p>
      <h2 className="mk2-head__title" id={id}>{title}</h2>
      {lead ? <p className="mk2-head__lead">{lead}</p> : null}
    </Rv>
  );
}

export const AREA_CTA_LABEL = "自社のエリアの空き状況を確認する";

export function Cta({ label = CTA_LABEL, size = "lg", href = CTA_HREF, variant = "primary" }: {
  label?: string; size?: "lg" | "sm"; href?: string; variant?: "primary" | "area";
}) {
  return (
    <a href={href} className={`mk2-cta mk2-cta--${size}${variant === "area" ? " mk2-cta--area" : ""}`}>
      <span>{label}</span>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
        <path d="M5 12h13M12 5l7 7-7 7" />
      </svg>
    </a>
  );
}

/** CTAの直前の案内（人気・1社限定） */
function Urgency({ dark = false }: { dark?: boolean }) {
  return (
    <p className={`mk2-urgency${dark ? " is-dark" : ""}`}>
      <span className="mk-ph"><strong>各都道府県・各業種 限定1社。</strong></span>
      <span className="mk-ph">同じ地域・同じ業種の</span>
      <span className="mk-ph">競合企業とは契約いたしません。</span>
    </p>
  );
}

function CtaBlock({ dark = false, urgency = true }: { dark?: boolean; urgency?: boolean }) {
  return (
    <div className="mk2-ctablock">
      {urgency ? <Urgency dark={dark} /> : null}
      <Cta />
      <Cta variant="area" label={AREA_CTA_LABEL} />
      <p className={`mk2-ctablock__note${dark ? " is-dark" : ""}`}>
        <span className="mk-ph">月額固定費0円・</span>
        <span className="mk-ph">工事成約手数料0円</span>
      </p>
    </div>
  );
}

/* ── 01 ファーストビュー直下のCTA ───────────────────────────────────── */
export function HeroCta() {
  return (
    <section className="mk2-herocta" aria-label="1社限定と無料相談">
      <div className="mk2-wrap">
        <Rv className="mk2-limit">
          <p className="mk2-limit__nation"><span>全国47都道府県対応</span></p>
          <p className="mk2-limit__main">
            <span className="mk2-limit__pre">
              <span className="mk-ph">各都道府県・</span><span className="mk-ph">各業種</span>
            </span>
            <span className="mk2-limit__num">限定<strong>1</strong><span>社</span></span>
          </p>
          <p className="mk2-limit__lead">
            <span className="mk-ph">御社の競合ではなく、</span><span className="mk-ph">御社のために集客します。</span>
          </p>
          <p className="mk2-limit__text">
            <span className="mk-ph">同じ地域・同じ業種の</span><span className="mk-ph">競合企業とは</span><span className="mk-ph">契約いたしません。</span>
          </p>
        </Rv>
        <CtaBlock urgency={false} />
      </div>
    </section>
  );
}

/* ── 02 集客実績 ───────────────────────────────────────────────────── */
const TOTAL_BREAKDOWN = [
  { name: "Gペイント様", count: 26 },
  { name: "高長建設様", count: 22 },
  { name: "株式会社イレブン様", count: 27 },
];
export function CaseStudies() {
  return (
    <section id="cases" className="mk2-sec mk2-sec--gray" aria-labelledby="mk2-cases-h">
      <div className="mk2-wrap">
        <Head en="CASE STUDIES" title="数字で証明する、私たちの集客力。" id="mk2-cases-h" center
          lead={<Phrases text="外構・エクステリアから|外壁塗装まで。|建設業に特化した|マーケティング支援の実績です。" />} />
        <Rv className="mk2-total">
          <p className="mk2-total__label">3社の月間集客実績</p>
          <p className="mk2-total__num"><span className="mk2-total__pre">合計</span>75<small>件</small></p>
          <ul className="mk2-total__list" aria-label="内訳">
            {TOTAL_BREAKDOWN.map((b) => (
              <li key={b.name}><span>{b.name}</span><strong>{b.count}<small>件</small></strong></li>
            ))}
          </ul>
          <p className="mk2-total__note">※ 各社それぞれの1カ月間の問い合わせ件数を合計した数字です（同じ月の実績ではありません）。</p>
        </Rv>
        <div className="mk2-cases">
          {STORY_CASES.map((c, i) => <CaseRow key={c.company} item={c} index={i} />)}
        </div>
        <ul className="mk2-notes">
          {STORY_NOTES.filter((n) => n.mark === "※").map((n) => <li key={n.text}>※ {n.text}</li>)}
        </ul>
      </div>
    </section>
  );
}

function CaseRow({ item, index }: { item: StoryCase; index: number }) {
  const [main, ...subs] = item.metrics;
  return (
    <Rv as="article" className={`mk2-case${index % 2 ? " is-rev" : ""}`}>
      <div className="mk2-case__visual">
        {item.mockup ? (
          <figure className="mk2-mock">
            <div className="mk2-mock__pc">
              <span className="mk2-mock__bar" aria-hidden="true"><i /><i /><i /></span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.mockup.pc} alt={item.mockup.pcAlt} width={1440} height={900} loading="lazy" decoding="async" />
            </div>
            <div className="mk2-mock__sp">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.mockup.sp} alt={item.mockup.spAlt} width={560} height={1212} loading="lazy" decoding="async" />
            </div>
          </figure>
        ) : null}
      </div>
      <div className="mk2-case__body">
        <p className="mk2-case__meta">
          <span className="mk2-case__no">CASE {String(index + 1).padStart(2, "0")}</span>
          <span className="mk2-case__ind">{INDUSTRY_LABEL[item.industry]}{item.area ? `｜${item.area}` : ""}</span>
        </p>
        <h3 className="mk2-case__company">{item.company}<small>様</small></h3>
        <div className="mk2-case__main">
          <p className="mk2-case__label">{main.label}</p>
          <p className="mk2-case__num">{main.value}<small>{main.unit}</small></p>
        </div>
        {subs.length ? (
          <dl className="mk2-case__subs">
            {subs.map((m) => (
              <div key={m.label}>
                <dt>{m.label}</dt>
                <dd>{m.value}<small>{m.unit}</small></dd>
              </div>
            ))}
          </dl>
        ) : null}
        <p className="mk2-case__title"><Phrases text={item.title} /></p>
        <p className="mk2-case__text">{item.body}</p>
        {item.measures?.length ? (
          <ul className="mk2-case__tags" aria-label="支援内容">{item.measures.map((m) => <li key={m}>{m}</li>)}</ul>
        ) : null}
        {item.links?.map((l) => (
          <a key={l.href} className="mk2-case__link" href={l.href} target="_blank" rel="noopener noreferrer">{l.label}を見る ↗</a>
        ))}
      </div>
    </Rv>
  );
}

/* ── 03 経営課題 ───────────────────────────────────────────────────── */
const ISSUES = [
  "下請け仕事ばかりで|利益が残らない",
  "新規顧客の獲得方法が|分からない",
  "紹介や口コミだけでは|売上が安定しない",
  "職人を増やさずに|事業を拡大したい",
  "広告を出しても|問い合わせに|つながらない",
  "営業活動に|時間を割けない",
];

export function Issues() {
  return (
    <section id="issues" className="mk2-sec" aria-labelledby="mk2-issues-h">
      <div className="mk2-wrap mk2-issues">
        <Rv className="mk2-issues__photo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/adofy/photo-consulting.webp" alt="集客について相談する建設会社の経営者（イメージ）" width={1672} height={941} loading="lazy" decoding="async" />
        </Rv>
        <div className="mk2-issues__body">
          <Head en="ISSUES" title={<><span className="mk-ph">技術力があるのに、</span><span className="mk-ph">売上が伸びない。</span></>} id="mk2-issues-h"
            lead={<Phrases text="建設会社の経営者の方から、|よくうかがうお悩みです。" />} />
          <ul className="mk2-issues__list">
            {ISSUES.map((t, i) => (
              <Rv as="li" key={t} delay={i * 60} className="mk2-issue">
                <span className="mk2-issue__no">{String(i + 1).padStart(2, "0")}</span>
                <span className="mk2-issue__text"><Phrases text={t} /></span>
              </Rv>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ── 04 売上拡大の仕組み ───────────────────────────────────────────── */
const MODEL = [
  { who: "adofy", title: "新規顧客を集客", text: "広告と専用ページで、工事を検討しているお客様からの問い合わせを集めます。" },
  { who: "御社", title: "元請けとして受注", text: "お客様と直接契約。下請けではなく、元請けとして仕事を受けます。" },
  { who: "御社", title: "自社施工 または 協力会社と連携", text: "自社の職人で施工するほか、協力会社と連携して受けられる件数を広げます。" },
  { who: "成果", title: "受注件数・売上の拡大", text: "施工能力だけで売上の上限を決めずに、事業を伸ばせます。" },
];

export function Model() {
  return (
    <section id="model" className="mk2-sec mk2-sec--navy" aria-labelledby="mk2-model-h">
      <div className="mk2-wrap">
        <Head en="BUSINESS MODEL" dark center id="mk2-model-h"
          title={<><span className="mk-ph">従業員を増やすだけが、</span><span className="mk-ph">売上を伸ばす方法では</span><span className="mk-ph">ありません。</span></>}
          lead={<Phrases text="自社の施工能力だけで|売上の上限を|決める必要はありません。" />} />
        <ol className="mk2-model">
          {MODEL.map((m, i) => (
            <Rv as="li" key={m.title} delay={i * 90} className={`mk2-model__step${i === MODEL.length - 1 ? " is-goal" : ""}`}>
              <span className="mk2-model__who">{m.who}</span>
              <h3><Phrases text={m.title.replace(" または ", "|または|")} /></h3>
              <p>{m.text}</p>
            </Rv>
          ))}
        </ol>
        <p className="mk2-model__note">
          ※ 協力会社との連携は、建設業法の定め（一括下請負の禁止など）に沿った形で行っていただく必要があります。
        </p>
      </div>
    </section>
  );
}

/* ── 05 選ばれる理由 ───────────────────────────────────────────────── */
const REASONS = [
  { no: "01", title: "建設業に特化", text: "外構・エクステリア、外壁塗装など、建設業の集客を専門に支援しています。業界の受注の流れを理解したうえで設計します。" },
  { no: "02", title: "戦略から運用まで社内で一貫", text: "集客戦略・広告・専用ページ・顧客管理を同じチームが担当。成果を見ながら改善を続けます。" },
  { no: "03", title: "各都道府県・各業種1社限定", text: "同じ地域・同じ業種の競合会社は支援しません。御社の集客だけに集中します。" },
];

export function Reasons() {
  return (
    <section id="reasons" className="mk2-sec" aria-labelledby="mk2-reasons-h">
      <div className="mk2-wrap">
        <div className="mk2-reasons">
          <div className="mk2-reasons__body">
            <Head en="WHY ADOFY" title={<><span className="mk-ph">adofyが</span><span className="mk-ph">選ばれる理由</span></>} id="mk2-reasons-h" />
            <ol className="mk2-reasons__list">
              {REASONS.map((r, i) => (
                <Rv as="li" key={r.no} delay={i * 80} className="mk2-reason">
                  <span className="mk2-reason__no">{r.no}</span>
                  <div>
                    <h3>{r.title}</h3>
                    <p>{r.text}</p>
                  </div>
                </Rv>
              ))}
            </ol>
          </div>
          <Rv className="mk2-reasons__photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/adofy/marketing/partners.webp" alt="建設会社の経営者と並ぶadofyの担当者（イメージ）" width={941} height={610} loading="lazy" decoding="async" />
          </Rv>
        </div>
      </div>
    </section>
  );
}

/* ── 06 具体的な支援内容 ───────────────────────────────────────────── */
const SERVICES = [
  { no: "01", title: "集客戦略の設計", text: "御社の強み・対応エリア・受けたい工事をもとに、誰に・どこで・何を訴求するかを設計します。" },
  { no: "02", title: "Meta広告運用", text: "Instagram・Facebookへの広告配信を運用。配信エリアやターゲットを調整します。" },
  { no: "03", title: "広告クリエイティブ制作", text: "実際の職人や現場の映像を活かした動画・画像広告を制作し、結果を見ながら改善します。" },
  { no: "04", title: "広告専用LP制作", text: "広告から来たお客様が迷わず相談できるよう、工事内容に合わせた専用ページを制作します。" },
  { no: "05", title: "顧客管理システム導入", text: "問い合わせ内容と対応状況を一元管理し、届いた問い合わせを取りこぼさない体制を整えます。" },
];

export function Services() {
  return (
    <section id="service" className="mk2-sec mk2-sec--gray" aria-labelledby="mk2-service-h">
      <div className="mk2-wrap">
        <Head en="SERVICE" center id="mk2-service-h"
          title={<><span className="mk-ph">集客の仕組みづくりを、</span><span className="mk-ph">一貫して支援します。</span></>}
          lead={<Phrases text="戦略・広告・専用ページ・顧客管理まで。|商談・契約・施工は|御社で行っていただきます。" />} />
        <div className="mk2-services">
          <Rv className="mk2-services__photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/adofy/photo-production.webp" alt="広告と専用ページを制作するadofyのチーム（イメージ）" width={1672} height={941} loading="lazy" decoding="async" />
          </Rv>
          <ol className="mk2-services__list">
            {SERVICES.map((s, i) => (
              <Rv as="li" key={s.no} delay={i * 60} className="mk2-service">
                <span className="mk2-service__no">{s.no}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </Rv>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ── 07 売上拡大シミュレーション（入力して試算する） ─────────────── */
/** 試算の条件：問い合わせ1件あたりの集客費用（円） */
const COST_PER_LEAD_YEN = 20000;

/** 万円単位の数値を「2億2,680万円」のような表記にする */
export function formatMan(man: number): string {
  const sign = man < 0 ? "−" : "";
  const v = Math.round(Math.abs(man));
  const oku = Math.floor(v / 10000);
  const rest = v % 10000;
  if (oku === 0) return `${sign}${rest.toLocaleString("ja-JP")}万円`;
  return `${sign}${oku}億${rest ? `${rest.toLocaleString("ja-JP")}万` : ""}円`;
}

/** 大きく出す金額：数値と単位を分ける（例：2億2,680 / 万円） */
function BigMan({ man }: { man: number }) {
  const sign = man < 0 ? "−" : "";
  const v = Math.round(Math.abs(man));
  const oku = Math.floor(v / 10000);
  const rest = v % 10000;
  if (oku === 0) return <>{sign}{rest.toLocaleString("ja-JP")}<small>万円</small></>;
  return (
    <>
      {sign}{oku}<small>億</small>
      {rest ? <>{rest.toLocaleString("ja-JP")}<small>万円</small></> : <small>円</small>}
    </>
  );
}

export function Simulation() {
  const [leads, setLeads] = useState(30);
  const [rate, setRate] = useState(30);
  const [price, setPrice] = useState(210);
  const [margin, setMargin] = useState(30);
  const orders = Math.round(leads * (rate / 100) * 10) / 10;
  const sales = orders * price; // 万円
  const cost = (leads * COST_PER_LEAD_YEN) / 10000; // 万円
  const profit = sales * (margin / 100) - cost; // 万円
  return (
    <section id="simulation" className="mk2-sec" aria-labelledby="mk2-sim-h">
      <div className="mk2-wrap">
        <Head en="SIMULATION" center id="mk2-sim-h"
          title={<><span className="mk-ph">新規の問い合わせで、</span><span className="mk-ph">売上と利益は</span><span className="mk-ph">どれだけ変わるか。</span></>}
          lead={<Phrases text="数字を動かして、|御社の場合を|試算してみてください。" />} />
        <Rv className="mk2-sim">
          <div className="mk2-sim__inputs">
            <SimInput label="月間の新規問い合わせ" unit="件" value={leads} min={1} max={60} step={1} onChange={setLeads} />
            <SimInput label="成約率" unit="%" value={rate} min={5} max={60} step={1} onChange={setRate} />
            <SimInput label="平均の工事単価" unit="万円" value={price} min={10} max={500} step={5} onChange={setPrice} />
            <SimInput label="工事の粗利率" unit="%" value={margin} min={5} max={60} step={1} onChange={setMargin} />
          </div>
          <div className="mk2-sim__result" aria-live="polite">
            <p className="mk2-sim__formula">
              <span className="mk-ph">{leads}件 × {rate}% ＝</span> <span className="mk-ph">月{orders}件の受注</span>
            </p>
            <dl className="mk2-sim__rows">
              <div>
                <dt>月間の売上増加</dt>
                <dd>{formatMan(sales)}</dd>
              </div>
              <div>
                <dt>月間の集客費用<small>（1件{COST_PER_LEAD_YEN.toLocaleString("ja-JP")}円 × {leads}件）</small></dt>
                <dd>−{formatMan(cost)}</dd>
              </div>
            </dl>
            <p className="mk2-sim__label">集客費用を差し引いた想定粗利（月間）</p>
            <p className="mk2-sim__num"><BigMan man={profit} /></p>
            <dl className="mk2-sim__year">
              <div><dt>年間の売上増加</dt><dd>{formatMan(sales * 12)}</dd></div>
              <div className="is-profit"><dt>年間の想定粗利</dt><dd>{formatMan(profit * 12)}</dd></div>
            </dl>
          </div>
        </Rv>
        <p className="mk2-sim__note">
          ※ 入力した数値による単純な計算です。集客費用は問い合わせ1件{COST_PER_LEAD_YEN.toLocaleString("ja-JP")}円として試算しています（実際の単価・初期費用は無料相談でご案内します）。実際の問い合わせ件数・成約率・売上・利益を保証するものではありません。
        </p>
      </div>
    </section>
  );
}

function SimInput({ label, unit, value, min, max, step, onChange }: {
  label: string; unit: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void;
}) {
  const id = `mk2-sim-${label}`;
  return (
    <div className="mk2-siminput">
      <label htmlFor={id}>
        <span>{label}</span>
        <strong>{value.toLocaleString("ja-JP")}<small>{unit}</small></strong>
      </label>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}

/* ── 08 1社限定について ─────────────────────────────────────────────── */
export function Exclusive() {
  return (
    <section id="exclusive" className="mk2-sec mk2-sec--navy" aria-labelledby="mk2-excl-h">
      <div className="mk2-wrap mk2-excl">
        <Head en="EXCLUSIVE" dark id="mk2-excl-h"
          title={<><span className="mk-ph">各都道府県・各業種</span><span className="mk-ph"><em>1社限定</em>で</span><span className="mk-ph">支援します。</span></>} />
        <Rv className="mk2-excl__body">
          <p>
            同じ地域で同じ工事を扱う会社を複数支援すると、広告の配信先やお客様が重なり、御社の成果を最優先にできません。
          </p>
          <p>
            そのためadofyでは、<strong>各都道府県・各業種につき1社のみ</strong>とご契約しています。
            御社の地域・業種がすでに埋まっている場合はお受けできませんので、まずは空き状況をご確認ください。
          </p>
          <div className="mk2-excl__cta">
            <Cta variant="area" label={AREA_CTA_LABEL} />
          </div>
        </Rv>
      </div>
    </section>
  );
}

/* ── 09 料金 ───────────────────────────────────────────────────────── */
const PRICES = [
  { label: "月額固定費", value: "0", unit: "円", text: "毎月の固定費は|かかりません。" },
  { label: "工事成約手数料", value: "0", unit: "円", text: "工事が成約しても、|手数料は|いただきません。" },
  { label: "料金の仕組み", value: "問い合わせ", unit: "成果報酬型", text: "お支払いは、|届いた問い合わせの|件数に応じて|発生します。" },
  { label: "広告費", value: "込み", unit: "", text: "広告費は|料金に含まれています。|別途ご用意いただく|必要はありません。" },
];

export function Pricing() {
  return (
    <section id="pricing" className="mk2-sec mk2-sec--gray" aria-labelledby="mk2-price-h">
      <div className="mk2-wrap">
        <Head en="PRICE" center id="mk2-price-h"
          title={<><span className="mk-ph">固定費0円・</span><span className="mk-ph">成約手数料0円の</span><span className="mk-ph">成果報酬型。</span></>}
          lead={<Phrases text="問い合わせが届いた分だけの|お支払いです。|広告費も料金に含まれます。" />} />
        <div className="mk2-prices">
          {PRICES.map((p, i) => (
            <Rv key={p.label} delay={i * 70} className={`mk2-price${p.unit === "円" ? "" : " is-text"}`}>
              <p className="mk2-price__label">{p.label}</p>
              <p className="mk2-price__num">
                {p.value}
                {p.unit ? <small>{p.unit}</small> : null}
              </p>
              <p className="mk2-price__text"><Phrases text={p.text} /></p>
            </Rv>
          ))}
        </div>
        <div className="mk2-price__notes">
          <p><strong>※ 初期費用が別途かかります。</strong></p>
          <p>※ 初期費用と問い合わせ1件あたりの単価は、無料相談で御社の地域・業種をうかがったうえでご案内します。</p>
        </div>
      </div>
    </section>
  );
}

/* ── 10 導入までの流れ ─────────────────────────────────────────────── */
const FLOW = [
  { title: "無料相談", text: "現在の集客状況と、これから増やしたい工事をお聞きします。" },
  { title: "空き状況の確認", text: "御社の地域・業種で支援できるかを確認します。" },
  { title: "集客の設計・制作", text: "集客戦略を設計し、広告クリエイティブと専用ページを制作します。" },
  { title: "広告配信スタート", text: "配信を始め、問い合わせを顧客管理システムで受け取ります。" },
  { title: "改善を続ける", text: "反応を見ながら、広告・ページ・配信エリアを改善します。" },
];

export function Flow() {
  return (
    <section id="flow" className="mk2-sec" aria-labelledby="mk2-flow-h">
      <div className="mk2-wrap">
        <Head en="FLOW" center id="mk2-flow-h" title="導入までの流れ" />
        <ol className="mk2-flow">
          {FLOW.map((f, i) => (
            <Rv as="li" key={f.title} delay={i * 70} className="mk2-flow__item">
              <span className="mk2-flow__no">STEP {String(i + 1).padStart(2, "0")}</span>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </Rv>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ── 11 よくある質問 ───────────────────────────────────────────────── */
const FAQ = [
  { q: "どのような業種に対応していますか？", a: "外構・エクステリア、外壁塗装をはじめとした建設業の会社を支援しています。御社の業種で支援できるかは、無料相談でお答えします。" },
  { q: "「1社限定」とはどういうことですか？", a: "同じ都道府県・同じ業種では、1社のみとご契約しています。すでにご契約がある地域・業種ではお受けできません。" },
  { q: "ホームページが無くても始められますか？", a: "はい。広告から問い合わせを受けるための専用ページ（LP）を制作して始められます。" },
  { q: "広告費はかかりますか？", a: "広告費は料金に含まれています。料金は月額固定費0円・工事成約手数料0円の問い合わせ成果報酬型です。初期費用は別途かかります。初期費用と問い合わせ1件あたりの単価は、無料相談でご案内します。" },
  { q: "相談だけでも大丈夫ですか？", a: "はい、ご相談は無料です。現在の集客状況と、地域・業種の空き状況の確認だけでもお気軽にどうぞ。" },
];

export function Faq() {
  return (
    <section id="faq" className="mk2-sec mk2-sec--gray" aria-labelledby="mk2-faq-h">
      <div className="mk2-wrap mk2-wrap--narrow">
        <Head en="FAQ" center id="mk2-faq-h" title="よくある質問" />
        <div className="mk2-faq">
          {FAQ.map((f) => (
            <details key={f.q} className="mk2-faq__item">
              <summary><span className="mk2-faq__q">Q</span>{f.q}</summary>
              <p><span className="mk2-faq__a">A</span>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── 12 最終CTA・問い合わせフォーム ───────────────────────────────── */
export function Contact() {
  return (
    <section id="contact" className="mk2-contact" aria-labelledby="mk2-contact-h">
      <div className="mk2-contact__top">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="mk2-contact__bg" src="/images/adofy-corp/hero-team.webp" alt="" width={1920} height={1081} loading="lazy" decoding="async" />
        <div className="mk2-wrap mk2-contact__inner">
          <p className="mk2-head__en is-light">CONTACT</p>
          <h2 className="mk2-contact__title" id="mk2-contact-h">
            <span className="mk-ph">仕事を待つ経営から、</span><span className="mk-ph">仕事を選ぶ経営へ。</span>
          </h2>
          <p className="mk2-contact__lead">
            <Phrases text="まずは現在の集客状況を|お聞かせください。|御社の地域・業種の|空き状況も|あわせてお答えします。" />
          </p>
          <Urgency dark />
        </div>
      </div>
      <div className="mk2-contact__form adf-lp adf-contact">
        <div className="mk2-wrap mk2-wrap--form">
          <Suspense fallback={<div className="adf-form__skeleton" aria-hidden="true" />}>
            <ConsultationForm variant="marketing" thanksPath="/adofy-marketing/contact/thanks" />
          </Suspense>
        </div>
      </div>
    </section>
  );
}

/* ── スマホの追従CTA ───────────────────────────────────────────────── */
export function MobileBar() {
  return (
    <div className="mk2-mbar">
      <Cta size="sm" />
    </div>
  );
}
