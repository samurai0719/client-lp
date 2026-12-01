// 週休3日 看護師転職サイト 6社ランキング（/nurse-top6）のデータ
// 文言・数値はユーザー提供の元サイトのスクリーンショットどおり。

export const NURSE_SENKA_A8 = "https://px.a8.net/svt/ejp?a8mat=3ZLWB9+5U62V6+9MO+3Z7TKH";
export const LEVWELL_A8 = "https://px.a8.net/svt/ejp?a8mat=459LBM+48F16Q+2JK4+5YJRM";

export type Mark = "double" | "single";

export type Site = {
  rank: number;
  id: string;
  name: string;
  logo: { src: string; width: number; height: number } | null;
  href: string;
  rating: number;
  jobs: { mark: Mark; text: string };
  period: { fast: boolean; text: string };
  area: Mark;
  jobTypes: ("看" | "准" | "保" | "助")[];
  record: { mark: Mark; text: string };
  hours: string;
};

export const sites: Site[] = [
  {
    rank: 1,
    id: "nurse-senka",
    name: "ナース専科 転職",
    logo: { src: "/images/nurse-ranking/logo-nurse-senka.svg", width: 423, height: 66 },
    href: NURSE_SENKA_A8,
    rating: 4.8,
    jobs: { mark: "double", text: "210,000件以上" },
    period: { fast: true, text: "3ヶ月以内" },
    area: "double",
    jobTypes: ["看", "准", "保", "助"],
    record: { mark: "double", text: "3年連続オリコン顧客満足度®調査No.1" },
    hours: "平日9:30~20:00",
  },
  {
    rank: 2,
    id: "nurse-worker",
    name: "看護師ワーカー",
    logo: { src: "/images/nurse-ranking/logo-nurse-worker.webp", width: 560, height: 149 },
    href: "https://iryouworker.com/",
    rating: 4.6,
    jobs: { mark: "single", text: "60,000件以上" },
    period: { fast: true, text: "6ヶ月以内" },
    area: "double",
    jobTypes: ["看", "准", "保", "助"],
    record: { mark: "double", text: "2024年度オリコン顧客満足度®調査求人の豊富さ第1位" },
    hours: "平日9:30~18:30",
  },
  {
    rank: 3,
    id: "kango-roo",
    name: "看護roo!転職",
    logo: { src: "/images/nurse-ranking/logo-kango-roo.png", width: 610, height: 266 },
    href: "https://www.kango-roo.com/career/",
    rating: 4.4,
    jobs: { mark: "double", text: "200,000件" },
    period: { fast: false, text: "3ヶ月以内" },
    area: "double",
    jobTypes: ["看", "准", "保", "助"],
    record: { mark: "double", text: "累計利用者数60万人突破！" },
    hours: "平日9:00~21:00",
  },
  {
    rank: 4,
    id: "levwell",
    name: "レバウェル看護",
    logo: { src: "/images/nurse-ranking/logo-levwell.svg", width: 375, height: 109 },
    href: LEVWELL_A8,
    rating: 4.0,
    jobs: { mark: "double", text: "150,000件" },
    period: { fast: false, text: "3ヶ月以内" },
    area: "single",
    jobTypes: ["看", "准"],
    record: { mark: "double", text: "累計利用者数40万人突破！" },
    hours: "平日9:00~21:00",
  },
  {
    rank: 5,
    id: "hatarako",
    name: "ナースではたらこ",
    logo: { src: "/images/nurse-ranking/logo-hatarako.webp", width: 254, height: 38 },
    href: "https://www.hatarako.net/agent/nurse/",
    rating: 3.8,
    jobs: { mark: "single", text: "90,000件" },
    period: { fast: false, text: "半年以内" },
    area: "single",
    jobTypes: ["看", "准"],
    record: { mark: "single", text: "上場企業が運営！" },
    hours: "24時間対応",
  },
  {
    rank: 6,
    id: "job-medley",
    name: "ジョブメドレー",
    logo: null,
    href: "https://job-medley.com/ans/",
    rating: 3.5,
    jobs: { mark: "single", text: "50,000件" },
    period: { fast: false, text: "半年以内" },
    area: "single",
    jobTypes: ["看", "准"],
    record: { mark: "single", text: "2009年から運営開始！" },
    hours: "24時間対応",
  },
];

export const jobTypeLabel = { 看: "看護師", 准: "准看護師", 保: "保健師", 助: "助産師" } as const;
export const facilities = ["病院・|クリニック", "介護関連|施設", "訪問看護", "企業"] as const;

// とりあえず全社のボタン・リンクをナース専科の広告リンクにする（12/01 ユーザー指示）。
// 各社の広告リンクが届いたら false にすると、上の各社の href に戻る。
export const LINK_ALL_TO_NURSE_SENKA = true;
if (LINK_ALL_TO_NURSE_SENKA) for (const s of sites) s.href = NURSE_SENKA_A8;
