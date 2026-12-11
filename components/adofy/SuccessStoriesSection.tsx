"use client";

import "./success-stories.css";
import {
  INDUSTRY_LABEL,
  STORY_CASES,
  STORY_CLOSING,
  STORY_NOTES,
  STORY_STATS,
  type StoryCase,
} from "./successStories";
import { CtaButton, Reveal, SectionHeading } from "./ui";
import { MkUrgency, Phrases } from "./marketing/Phrases";

/**
 * 集客実績（SUCCESS STORIES）。
 * 掲載内容は successStories.ts で管理する。企業を足すとカードが増え、PCは3列・スマホは1列で並ぶ。
 */
export default function SuccessStoriesSection({ ctaHref, showUrgency = false }: { ctaHref?: string; showUrgency?: boolean }) {
  return (
    <section id="success-stories" className="adf-section adf-sec-paper2 adf-ss" aria-labelledby="adf-ss-h">
      <div className="adf-container">
        <SectionHeading
          eyebrow="SUCCESS STORIES"
          title="数字で証明する、私たちの集客力。"
          id="adf-ss-h"
          center
          lead={
            <>
              <Phrases text="外構・エクステリアから|外壁塗装まで。" />
              <br />
              <Phrases text="建設業に特化した|マーケティング戦略で、|新規顧客の獲得を|実現しています。" />
            </>
          }
        />

        {/* 上部の大きな数値 */}
        <Reveal className="adf-ss__stats" as="div">
          <dl className="adf-ss__stats-list">
            {STORY_STATS.map((s) => (
              <div key={s.label} className="adf-ss__stat">
                <dt className="adf-ss__stat-label">{s.label}</dt>
                <dd className="adf-ss__stat-num">
                  {s.value}
                  <small>{s.unit}</small>
                  {s.note ? <sup className="adf-ss__stat-mark">※{s.note}</sup> : null}
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>

        {/* 実績紹介 */}
        <div className="adf-ss__grid" data-count={STORY_CASES.length}>
          {STORY_CASES.map((c, i) => (
            <CaseCard key={c.company} item={c} index={i} />
          ))}
        </div>

        <ul className="adf-ss__notes">
          {STORY_NOTES.map((n) => (
            <li key={n.text}>
              <span>{n.mark}</span>
              {n.text}
            </li>
          ))}
        </ul>

        {/* 実績紹介のあとの訴求 */}
        <Reveal className="adf-ss__closing" as="div">
          <h3 className="adf-ss__closing-title">
            <Phrases text={STORY_CLOSING.title} />
          </h3>
          <div className="adf-ss__closing-body">
            {STORY_CLOSING.paragraphs.map((p) => (
              <p key={p}>
                <Phrases text={p} />
              </p>
            ))}
            <p className="adf-ss__closing-limited">
              {STORY_CLOSING.limited.map((l) => (
                <span key={l}>
                  <Phrases text={l} />
                </span>
              ))}
            </p>
          </div>
          <div className="adf-ss__closing-cta">
            {showUrgency ? <MkUrgency /> : null}
            <CtaButton label={STORY_CLOSING.cta} href={ctaHref} />
            <p className="adf-ss__closing-note">
              <Phrases text={STORY_CLOSING.note} />
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function CaseCard({ item, index }: { item: StoryCase; index: number }) {
  const no = String(index + 1).padStart(2, "0");
  return (
    <Reveal as="article" index={index} className={`adf-ss__card is-${item.industry}`}>
      <div className="adf-ss__card-top">
        <span className="adf-ss__case">CASE {no}</span>
        <span className="adf-ss__industry">{INDUSTRY_LABEL[item.industry]}</span>
      </div>

      {item.mockup ? (
        <figure className="adf-ss__mock">
          <div className="adf-ss__pc">
            <span className="adf-ss__pc-bar" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.mockup.pc} alt={item.mockup.pcAlt} width={1440} height={900} loading="lazy" decoding="async" />
          </div>
          <div className="adf-ss__sp">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.mockup.sp} alt={item.mockup.spAlt} width={560} height={1212} loading="lazy" decoding="async" />
          </div>
        </figure>
      ) : (
        /* 制作物の画像が無い企業は、架空の画像を作らず業種名だけを出す */
        <div className="adf-ss__plain" aria-hidden="true">
          <span>{INDUSTRY_LABEL[item.industry]}</span>
        </div>
      )}

      <div className="adf-ss__card-body">
        <p className="adf-ss__company">
          {item.company}
          <span>様</span>
        </p>
        <p className="adf-ss__meta">
          {INDUSTRY_LABEL[item.industry]}
          {item.area ? `｜${item.area}` : ""}
        </p>

        <dl className="adf-ss__metrics" data-count={item.metrics.length}>
          {item.metrics.map((m) => (
            <div key={m.label} className="adf-ss__metric">
              <dd className="adf-ss__metric-num">
                {m.value}
                {m.unit ? <small>{m.unit}</small> : null}
              </dd>
              <dt className="adf-ss__metric-label">{m.label}</dt>
            </div>
          ))}
        </dl>

        <h3 className="adf-ss__title">
          <Phrases text={item.title} />
        </h3>

        {item.facts?.map((f) => (
          <p key={f.label} className="adf-ss__fact">
            <span>{f.label}</span>
            {f.value}
          </p>
        ))}

        {item.measures?.length ? (
          <ul className="adf-ss__measures" aria-label="施策">
            {item.measures.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        ) : null}

        <p className="adf-ss__text">{item.body}</p>

        {item.links?.length ? (
          <p className="adf-ss__links">
            {item.links.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
                {l.label}
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                  <path d="M7 17 17 7M9 7h8v8" />
                </svg>
              </a>
            ))}
          </p>
        ) : null}
      </div>
    </Reveal>
  );
}
