import { Fragment } from "react";
import type { Metadata } from "next";
import { NURSE_SENKA_A8, facilities, jobTypeLabel, sites, type Site } from "./data";
import { details, type Detail } from "./details";
import { Avatar, ContactIcons, FacilityIcon, MarkIcon, Medal, NurseFigure, Pace, Stars } from "./icons";
import SingleMetaPixel from "@/components/analytics/SingleMetaPixel";
import { RANKING_PIXEL_ID } from "@/config/nurse-ranking";
import "./n6.css";

/**
 * 週休3日 看護師転職サイト 6社ランキング（/nurse-top6）
 * 元サイト（ナース専科 転職が1位）のスクリーンショットをもとに作り直したページ。
 * 構成：ヘッダー → FV画像（厳選6社）→ 6社比較表（3タブ）＋人気ランキング一覧 → TOP3 → こんな方におすすめ → 1〜3位の詳細 → まとめ → フッター
 */

const TITLE = "看護師 週休3日の求人 おすすめランキング｜厳選6社を比較｜看護師転職応援ナビ";
const DESCRIPTION =
  "週休3日・年収500万円以上の求人を探す看護師さんへ。ナース専科 転職・看護師ワーカー・看護roo!転職など、看護師転職サイト厳選6社を求人数・対応エリア・サポートで比較します。";

// 公開URLは www.tenshoku-gpt.com のトップ（www 側の vercel.json で / をこのページへリライト）
export const metadata: Metadata = {
  metadataBase: new URL("https://www.tenshoku-gpt.com"),
  alternates: { canonical: "https://www.tenshoku-gpt.com/" },
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, images: ["/images/nurse-ranking/hero-shukyu3.jpg"], type: "website", url: "https://www.tenshoku-gpt.com/", locale: "ja_JP" },
};

const siteById = (id: string) => sites.find((s) => s.id === id)!;

/** [[赤字]] と {{青字}} を強調表示に変える */
function Rich({ text, phrase = false }: { text: string; phrase?: boolean }) {
  const parts = text.split(/(\[\[.*?\]\]|\{\{.*?\}\})/g).filter(Boolean);
  const body = (s: string) => (phrase ? <Phrases text={s} /> : s);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("[[") ? (
          <Fragment key={i}>
            {phrase && i > 0 && <wbr />}
            <em className="n6-red">{body(p.slice(2, -2))}</em>
          </Fragment>
        ) : p.startsWith("{{") ? (
          <Fragment key={i}>
            {phrase && i > 0 && <wbr />}
            <em className="n6-blue">{body(p.slice(2, -2))}</em>
          </Fragment>
        ) : (
          <span key={i}>{body(p)}</span>
        ),
      )}
    </>
  );
}

function Logo({ site, className = "" }: { site: Site; className?: string }) {
  if (!site.logo) return <span className={`n6-textlogo ${className}`}>{site.name}</span>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={site.logo.src} width={site.logo.width} height={site.logo.height} alt={site.name} className={`n6-logo ${className}`} loading="lazy" />;
}

function Cta({ href, lines, bubble = "週休3日の求人はコチラから！" }: { href: string; lines: string[]; bubble?: string }) {
  return (
    <div className="n6-ctawrap">
      <span className="n6-bubble">
        <span aria-hidden="true">＼</span>
        {bubble}
        <span aria-hidden="true">／</span>
      </span>
      <a href={href} target="_blank" rel="noopener sponsored" className="n6-cta">
        <span>
          {lines.map((l) => (
            <span key={l} className="n6-cta__line">{l}</span>
          ))}
        </span>
        <span className="n6-cta__arrow" aria-hidden="true">›</span>
      </a>
    </div>
  );
}

function NameCell({ s }: { s: Site }) {
  return (
    <th scope="row" className="n6-namecell">
      <Medal rank={s.rank} size={34} />
      <Logo site={s} className="n6-logo--table" />
      <Stars value={s.rating} />
      <span className="n6-score">
        総合評価/<b>{s.rating.toFixed(1)}</b>
      </span>
    </th>
  );
}

function OfficialCell({ s }: { s: Site }) {
  return (
    <td className="n6-offcell">
      <a href={s.href} target="_blank" rel="noopener sponsored" className="n6-off">
        <span>公式</span>
        <span>サイト</span>
        <i aria-hidden="true">›</i>
      </a>
    </td>
  );
}

function RankIndex() {
  return (
    <div className="n6-index">
      <h2 className="n6-index__title">看護師転職サイト 人気ランキング</h2>
      <ol>
        {sites.map((s) => {
          const hasDetail = details.some((d) => d.rank === s.rank);
          return (
            <li key={s.id} className={s.rank === 1 ? "is-top" : undefined}>
              <Medal rank={s.rank} size={30} />
              <span className="n6-index__name">{s.name}</span>
              <span className="n6-index__score">
                <i aria-hidden="true">★</i>
                {s.rating.toFixed(1)}
              </span>
              {hasDetail ? (
                <a href={`#rank-${s.rank}`} className="n6-index__btn">
                  詳細<span aria-hidden="true">▾</span>
                </a>
              ) : (
                <a href={s.href} target="_blank" rel="noopener sponsored" className="n6-index__btn n6-index__btn--out">
                  公式<span aria-hidden="true">›</span>
                </a>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function CompareTable() {
  return (
    <div className="n6-tabs">
      <input type="radio" name="n6tab" id="n6t1" defaultChecked />
      <input type="radio" name="n6tab" id="n6t2" />
      <input type="radio" name="n6tab" id="n6t3" />
      <div className="n6-tabs__bar" role="tablist">
        <label htmlFor="n6t1">総合</label>
        <label htmlFor="n6t2">取扱求人</label>
        <label htmlFor="n6t3">サービス内容</label>
      </div>

      <table className="n6-table n6-panel n6-panel--1">
        <thead>
          <tr>
            <th>サービス名</th>
            <th>求人数</th>
            <th colSpan={2}>
              転職時期
              <br />
              対応エリア
            </th>
            <th>詳細</th>
          </tr>
        </thead>
        <tbody>
          {sites.map((s) => (
            <tr key={s.id} className={s.rank === 1 ? "is-top" : undefined}>
              <NameCell s={s} />
              <td>
                <MarkIcon mark={s.jobs.mark} />
                <span className="n6-cell">
                  {s.jobs.text.split(/(?<=件)/).map((t) => (
                    <span key={t} className="n6-nw">{t}</span>
                  ))}
                </span>
              </td>
              <td>
                <Pace fast={s.period.fast} />
                <span className="n6-cell n6-nw">{s.period.text}</span>
              </td>
              <td>
                <MarkIcon mark={s.area} />
                <span className="n6-cell">全国</span>
              </td>
              <OfficialCell s={s} />
            </tr>
          ))}
        </tbody>
      </table>

      <table className="n6-table n6-panel n6-panel--2">
        <thead>
          <tr>
            <th>サービス名</th>
            <th>求人職種</th>
            <th>施設形態</th>
            <th>詳細</th>
          </tr>
        </thead>
        <tbody>
          {sites.map((s) => (
            <tr key={s.id}>
              <NameCell s={s} />
              <td>
                <ul className="n6-types">
                  {s.jobTypes.map((t) => (
                    <li key={t}>
                      <span className={`n6-type n6-type--${t}`}>{t}</span>
                      {jobTypeLabel[t]}
                    </li>
                  ))}
                </ul>
              </td>
              <td>
                <ul className="n6-facs">
                  {facilities.map((f, i) => (
                    <li key={f}>
                      <FacilityIcon i={i} />
                      <span>
                        {f.split("|").map((t) => (
                          <span key={t} className="n6-nw">{t}</span>
                        ))}
                      </span>
                    </li>
                  ))}
                </ul>
              </td>
              <OfficialCell s={s} />
            </tr>
          ))}
        </tbody>
      </table>

      <table className="n6-table n6-panel n6-panel--3">
        <thead>
          <tr>
            <th>サービス名</th>
            <th>実績</th>
            <th>営業時間</th>
            <th>
              連絡
              <br />
              手段
            </th>
            <th>詳細</th>
          </tr>
        </thead>
        <tbody>
          {sites.map((s) => (
            <tr key={s.id}>
              <NameCell s={s} />
              <td>
                <MarkIcon mark={s.record.mark} />
                <span className="n6-cell">{s.record.text}</span>
              </td>
              <td>
                <span className="n6-cell">{s.hours}</span>
              </td>
              <td>
                <ContactIcons />
              </td>
              <OfficialCell s={s} />
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const RECOMMEND = [
  {
    title: ["忙しくて転職活動が", "中々出来ない方"],
    text: "限られた時間でも応募書類の作成・求人検索・面接日程調整がワンストップで進められるうえ、キャリアアドバイザーがあなたの[[希望条件に合う求人]]を事前にピックアップしてくれるため、[[スキマ時間にチェックするだけ]]で効率良く転職活動を進められます。",
  },
  {
    title: ["転職活動中で", "優良求人に出会えない方"],
    text: "[[看護師に特化した転職サイト]]には非公開求人というものがあります。非公開求人とは一般に公開すると、[[応募が殺到するほどの条件の良い求人]]があります。応募殺到を避けるために条件の良い求人は非公開にして[[登録者限定に紹介する]]制度を取っています。",
  },
  {
    title: ["年収500万円以下、", "年間休日120日未満の方"],
    text: "[[看護師の平均年収は約500万円です。]]そして最近では年間休日120日は普通になってきています。この業界水準以下の職場で働き続けるのはとても勿体ないです。[[今あなたが働いている条件より良い求人はあります。]]そしてキャリアアップも見込める求人もたくさんあるので是非有効活用してみてください。",
  },
];

/** 日本語の見出しを語のまとまりごとに折り返さないよう分ける（文言は変えない） */
function Phrases({ text }: { text: string }) {
  const kana = /^[\u3040-\u309f\u30fc！？、。!?）」]/;
  const kanji = /^[\u4e00-\u9fff]+$/;
  const chunks: string[] = [];
  let prev = "";
  for (const { segment } of new Intl.Segmenter("ja", { granularity: "word" }).segment(text)) {
    const split = chunks.length > 0 && !kana.test(segment) && (kana.test(prev.slice(-1)) || (kanji.test(prev) && prev.length >= 2 && kanji.test(segment[0])));
    if (split || chunks.length === 0) chunks.push(segment);
    else chunks[chunks.length - 1] += segment;
    prev = segment;
  }
  return chunks.map((c, i) => (
    <Fragment key={i}>
      {i > 0 && <wbr />}
      {c}
    </Fragment>
  ));
}

function Review({ r }: { r: Detail["reviews"][number] }) {
  return (
    <li>
      <div className="n6-reviews__top">
        <Avatar tone={r.tone === "pink" ? "pink" : "green"} />
        <p className="n6-reviews__head">
          <b>{r.who}</b>
          <em className="n6-kp">
            <Phrases text={r.title} />
          </em>
        </p>
      </div>
      <p>{r.text}</p>
    </li>
  );
}

function DetailCard({ d }: { d: Detail }) {
  const s = sites.find((x) => x.rank === d.rank)!;
  return (
    <article className={`n6-detail n6-detail--${d.rank}`} id={`rank-${d.rank}`}>
      <header className="n6-detail__head">
        <Medal rank={d.rank} size={58} />
        <h3 className="n6-detail__name">
          {d.title.split(" ").map((t) => (
            <span key={t} className="n6-nw">{t}</span>
          ))}
        </h3>
        <div className="n6-detail__score">
          総合評価
          <span>
            <i aria-hidden="true">★</i>
            {s.rating.toFixed(1)}
          </span>
        </div>
      </header>
      <p className="n6-detail__catch">
        {d.catch.split("|").map((t) => (
          <span key={t} className="n6-nw">{t}</span>
        ))}
      </p>
      <a href={s.href} target="_blank" rel="noopener sponsored" className="n6-detail__banner">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={d.banner.src} width={d.banner.width} height={d.banner.height} alt={d.banner.alt} loading="lazy" />
      </a>
      <dl className="n6-spec">
        <div>
          <dt>求人数</dt>
          <dd>
            <MarkIcon mark={s.jobs.mark} />
            <span>
              {s.jobs.text.split(/(?<=件)/).map((x) => (
                <span key={x} className="n6-nw">{x}</span>
              ))}
            </span>
          </dd>
        </div>
        <div>
          <dt>転職時期</dt>
          <dd>
            <Pace fast={s.period.fast} />
            <span>{s.period.text}</span>
          </dd>
        </div>
        <div>
          <dt>対応エリア</dt>
          <dd>
            <MarkIcon mark={s.area} />
            <span>全国</span>
          </dd>
        </div>
      </dl>
      <div className="n6-feat">
        <h4>{s.name}の特徴</h4>
        <ul>
          {d.features.map((f) => (
            <li key={f} className="n6-kp">
              <Rich text={f} phrase />
            </li>
          ))}
        </ul>
      </div>
      <Cta href={s.href} lines={d.cta} />
      <div className="n6-comment">
        <span className="n6-comment__label">当サイトの解説</span>
        <p>
          <Rich text={d.commentary} />
        </p>
      </div>
      <div className="n6-revbox">
        <h4 className="n6-revbox__title">{s.name}の口コミ</h4>
        <ul className="n6-reviews">{d.reviews.slice(0, 2).map((r) => <Review key={r.title} r={r} />)}</ul>
        {d.reviews.length > 2 && (
          <details className="n6-more">
            <summary>すべての口コミを見る</summary>
            <ul className="n6-reviews">{d.reviews.slice(2).map((r) => <Review key={r.title} r={r} />)}</ul>
          </details>
        )}
      </div>
      <Cta href={s.href} lines={d.cta} />
      <p className="n6-note">※口コミはみん評から一部抜粋で年齢はイメージです。</p>
    </article>
  );
}

/** 指さしアイコン（クリックを促す） */
function TapHand() {
  return (
    <svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true" className="n6x-hand">
      <path d="M8 9l4 4M15 4l1 6M3 17l6 1" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
      <path
        d="M17 14c0-2 3-2 3 0v13l1-1c0-2 3-2 3 0v1c0-2 3-2 3 0v1c0-2 3-2 3 0v8c0 5-3 8-8 8h-2c-3 0-5-1-7-4l-5-7c-1-2 1-4 3-2l3 3z"
        fill="#fff"
        stroke="#222"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** FV直下の「看護師転職サイトTOP3」 */
function TopPicks({ senka, worker, roo }: { senka: Site; worker: Site; roo: Site }) {
  const subs = [
    { s: worker, lead: "非常勤の方はコチラ！", text: "6ヶ月以内に転職したい方におすすめ！地方の求人や珍しい求人に出会いやすい転職サイト！", tone: "lav" },
    { s: roo, lead: "都心部の転職なら！", text: "累計利用者数が60万人を突破している大手転職サイト！特に都心部に強く良い求人が見つかりやすい", tone: "org" },
  ];
  return (
    <section className="n6x" aria-labelledby="n6x-title">
      <h2 id="n6x-title" className="n6x-title">
        <svg viewBox="0 0 64 56" width="40" height="35" aria-hidden="true" className="n6x-trophy">
          <path d="M18 6h28v14a14 14 0 0 1-28 0z" fill="#f2c14e" stroke="#c8931d" strokeWidth="2" />
          <path d="M18 10H8c0 9 5 14 11 14M46 10h10c0 9-5 14-11 14" fill="none" stroke="#c8931d" strokeWidth="3" />
          <path d="M28 34h8v8h-8zM20 42h24v6H20z" fill="#c8931d" />
        </svg>
        <span>
          看護師転職サイトTOP<b>3</b>
        </span>
      </h2>

      <div className="n6x-first">
        <div className="n6x-medal"><Medal rank={1} size={50} /></div>
        <p className="n6x-first__lead">週休3日、年収500万円以上の求人なら！</p>
        <div className="n6x-first__body">
          <div className="n6x-first__name">
            <Logo site={senka} className="n6x-first__logo" />
            <span className="n6x-badge">オススメ！</span>
          </div>
          <div className="n6x-first__row">
            <a href={senka.href} target="_blank" rel="noopener sponsored" className="n6x-first__img">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/nurse-ranking/banner-nurse-senka.png" width={600} height={500} alt="ナース専科 転職 看護師転職 4年連続No.1" />
            </a>
            <p className="n6x-first__text">
              <em>求人数約21万件</em>と業界トップクラスのナース専科。<em>週休3日、日勤のみ</em>の求人は<em>人気上昇中</em>の求人です。気になる方は早めに確認して頂く事をおすすめします。
            </p>
          </div>
          <a href={senka.href} target="_blank" rel="noopener sponsored" className="n6x-cta">
            <span>
              ナース専科
              <br />
              週休3日の求人を見てみる
            </span>
            <TapHand />
          </a>
        </div>
      </div>

      <div className="n6x-subs">
        {subs.map(({ s, lead, text, tone }) => (
          <div key={s.id} className="n6x-sub">
            <div className="n6x-medal"><Medal rank={s.rank} size={44} /></div>
            <p className={`n6x-sub__lead n6x-sub__lead--${tone}`}>{lead}</p>
            <div className="n6x-sub__body">
              <Logo site={s} className="n6x-sub__logo" />
              <p className="n6x-sub__text">{text}</p>
              <a href={s.href} target="_blank" rel="noopener sponsored" className="n6x-sub__btn">
                求人を見る
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function NurseTop6Page() {
  const senka = siteById("nurse-senka");
  const worker = siteById("nurse-worker");
  const roo = siteById("kango-roo");

  return (
    <div className="n6">
      {/* www.tenshoku-gpt.com の全ページ共通 Pixel 1263924312012938 */}
      <SingleMetaPixel id={RANKING_PIXEL_ID} />
      <header className="n6-header">
        <span className="n6-header__brand">
          <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true">
            <circle cx="20" cy="20" r="19" fill="#fbe3e3" />
            <path d="M17 10h6v7h7v6h-7v7h-6v-7h-7v-6h7z" fill="#ef9a9a" />
          </svg>
          看護師転職応援ナビ
        </span>
        <span className="n6-header__pr">「PR」</span>
      </header>

      <main>
        <h1 className="n6-sr">看護師 週休3日の求人 おすすめランキング 厳選6社を比較</h1>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/nurse-ranking/hero-shukyu3.jpg"
          width={1586}
          height={992}
          alt="週休3日で、私らしい働き方へ 看護師 週休3日の求人 おすすめランキング 厳選6社を比較 日勤のみ・お休み重視・収入アップ"
          className="n6-fv"
          fetchPriority="high"
        />

        {/* FV直下：看護師転職サイトTOP3（2026-12-14 追加。スマホ表示を基準にしたデザイン） */}
        <TopPicks senka={senka} worker={worker} roo={roo} />

        <section className="n6-compare" aria-labelledby="n6-compare-title">
          <h2 id="n6-compare-title" className="n6-compare__title">
            看護師転職サイト
            <br />
            <b>厳選6社</b>比較表
          </h2>
          <CompareTable />
          <RankIndex />
        </section>

        {/* TOP3 */}
        <section className="n6-top3">
          <h2 className="n6-top3__title">
            <svg viewBox="0 0 64 56" width="44" height="39" aria-hidden="true" className="n6-trophy">
              <path d="M18 6h28v14a14 14 0 0 1-28 0z" fill="#f2c14e" stroke="#c8931d" strokeWidth="2" />
              <path d="M18 10H8c0 9 5 14 11 14M46 10h10c0 9-5 14-11 14" fill="none" stroke="#c8931d" strokeWidth="3" />
              <path d="M28 34h8v8h-8zM20 42h24v6H20z" fill="#c8931d" />
            </svg>
            <span className="n6-nw">看護師転職サイトTOP<span>3</span></span>
          </h2>

          <div className="n6-first">
            <Medal rank={1} size={52} />
            <p className="n6-first__lead n6-kp">
              <Phrases text="週休3日、年収500万円以上の求人なら！" />
            </p>
            <div className="n6-first__body">
              <div className="n6-first__name">
                <Logo site={senka} />
                <span className="n6-first__badge">オススメ！</span>
              </div>
              <div className="n6-first__row">
                <a href={senka.href} target="_blank" rel="noopener sponsored" className="n6-first__img">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/images/nurse-ranking/banner-nurse-senka.png" width={600} height={500} alt="ナース専科 転職 看護師転職 4年連続No.1" />
                </a>
                <p>
                  <em className="n6-red">求人数約21万件</em>と業界トップクラスのナース専科。<em className="n6-red">週休3日、日勤のみ</em>の求人は<em className="n6-red">人気上昇中</em>
                  の求人です。気になる方は早めに確認して頂く事をおすすめします。
                </p>
              </div>
              <a href={senka.href} target="_blank" rel="noopener sponsored" className="n6-first__cta">
                ナース専科
                <br />
                週休3日の求人を見てみる
              </a>
            </div>
          </div>

          <div className="n6-sub">
            {[
              { s: worker, lead: "非常勤の方はコチラ！", text: "6ヶ月以内に転職したい方におすすめ！地方の求人や珍しい求人に出会いやすい転職サイト！", tone: "silver" },
              { s: roo, lead: "都心部の転職なら！", text: "累計利用者数が60万人を突破している大手転職サイト！特に都心部に強く良い求人が見つかりやすい", tone: "bronze" },
            ].map(({ s, lead, text, tone }) => (
              <div key={s.id} className="n6-sub__card">
                <Medal rank={s.rank} size={44} />
                <p className={`n6-sub__lead n6-sub__lead--${tone}`}>{lead}</p>
                <div className="n6-sub__body">
                  <Logo site={s} />
                  <p className="n6-kp">
                    <Phrases text={text} />
                  </p>
                  <a href={s.href} target="_blank" rel="noopener sponsored" className="n6-sub__btn">
                    求人を見る
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* こんな方におすすめ */}
        <section className="n6-rec">
          <h2 className="n6-rec__title">
            <span className="n6-rec__ribbon">転職サイトの利用は</span>
            こんな方におすすめ
          </h2>
          {RECOMMEND.map((r, i) => (
            <div key={i} className="n6-rec__card">
              <h3>
                <span className="n6-rec__num">{i + 1}</span>
                <span>
                  {r.title[0]}
                  <br />
                  {r.title[1]}
                </span>
              </h3>
              <div className="n6-rec__fig">
                <NurseFigure pose={(i + 1) as 1 | 2 | 3} />
              </div>
              <p>
                <Rich text={r.text} />
                {i === 2 && (
                  <>
                    <br />
                    <em className="n6-red">※登録&amp;利用は最後まで無料です</em>
                  </>
                )}
              </p>
            </div>
          ))}
        </section>

        {/* 1〜3位の詳細 */}
        <section className="n6-details">
          <h2 className="n6-details__title">
            <span className="n6-details__crown" aria-hidden="true">♛</span>
            <span className="n6-details__ribbon">理想の求人が見つかる</span>
            <span className="n6-details__main">看護師転職サイト</span>
            <span className="n6-details__big">TOP3</span>
          </h2>
          {details.map((d) => (
            <DetailCard key={d.rank} d={d} />
          ))}
        </section>

        {/* まとめ */}
        <section className="n6-last">
          <div className="n6-last__head">
            <p className="n6-last__ribbon">週休3日</p>
            <p className="n6-last__lead">
              <em className="n6-red">年収500万円</em>以上の求人を
              <br />
              紹介して欲しいなら
            </p>
            <span className="n6-last__arrow" aria-hidden="true" />
          </div>
          <div className="n6-last__name">
            <p>
              <b>ナース専科 転職</b>
              <br />
              がおすすめ！
            </p>
          </div>
          <div className="n6-last__card">
            <p className="n6-last__catch">
              求人数<span>×</span>顧客満足度
              <br />
              共に業界トップクラスの
              <br />
              転職サービス！
            </p>
            <a href={NURSE_SENKA_A8} target="_blank" rel="noopener sponsored" className="n6-last__img">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/nurse-ranking/banner-nurse-senka.png" width={600} height={500} alt="ナース専科 転職 看護師転職 4年連続No.1" loading="lazy" />
            </a>
            <div className="n6-point">
              <span className="n6-point__label">POINT</span>
              <p>
                <em className="n6-red">オリコン顧客満足度®調査3年連続No.1</em>
                のナース専科転職は求人数も約21万件とトップクラスなので理想の求人が見つかりやすいです。それでも
                <em className="n6-red">日勤のみ、年収500万円以上</em>などの求人はかなりレア求人となっています。良い求人は
                <em className="n6-red">早いもの勝ち</em>で、登録した方限定で紹介されるシステムです。転職を考えている方は早めに登録する事をお勧めします。
              </p>
            </div>
            <p className="n6-last__free">週休3日でストレスフリー</p>
            <a href={NURSE_SENKA_A8} target="_blank" rel="noopener sponsored" className="n6-last__cta">
              <span className="n6-last__quick">
                かんたん
                <br />
                30秒
              </span>
              <span className="n6-last__ctatext">
                <small>今住んでいる地域に</small>
                どんな求人があるのか
                <br />
                無料で見てみる！
              </span>
              <span className="n6-last__chev" aria-hidden="true">»</span>
            </a>
          </div>
        </section>
      </main>

      <footer className="n6-footer">
        <p>看護師転職応援ナビ</p>
        <nav aria-label="サイト情報">
          <a href="/nurse-ranking/company">運営者情報</a>
          <a href="/nurse-ranking/privacy">プライバシーポリシー</a>
          <a href="/nurse-ranking/advertising-policy">広告掲載方針</a>
          <a href="/nurse-ranking/ranking-policy">掲載順位について</a>
        </nav>
        <small>© 2026 看護師転職応援ナビ</small>
      </footer>
    </div>
  );
}
