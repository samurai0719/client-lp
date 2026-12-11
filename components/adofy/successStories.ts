/**
 * 集客実績セクション（SUCCESS STORIES）の掲載内容。
 * 企業・数値の追加や変更はこのファイルだけで済むようにしている。
 *
 * 掲載ルール
 *   - 提供された数値だけを載せる（売上・成約件数・満足度・広告費などは足さない）
 *   - 獲得単価（CPA）は広告費ベースの問い合わせ獲得単価。adofy の販売価格ではない
 *   - 企業名・ロゴ・実績は、掲載許可を確認してから本番に公開する
 */

/** 上部の大きな数値 */
export type StoryStat = {
  value: string;
  unit: string;
  label: string;
  /** 数値の脚注番号（NOTES の番号と対応） */
  note?: number;
};

export const STORY_STATS: StoryStat[] = [
  { value: "75", unit: "件", label: "3社の月間問い合わせ実績合計", note: 1 },
  { value: "5,000", unit: "円", label: "問い合わせ獲得単価実績", note: 2 },
  { value: "5.3", unit: "%", label: "LP問い合わせCVR実績" },
];

/** 業種（カードの色分けに使う） */
export type Industry = "painting" | "exterior";
export const INDUSTRY_LABEL: Record<Industry, string> = {
  painting: "外壁塗装",
  exterior: "外構・エクステリア",
};

export type StoryMetric = {
  value: string;
  unit?: string;
  label: string;
};

export type StoryCase = {
  /** 表示名（「様」はコンポーネント側で付ける） */
  company: string;
  industry: Industry;
  area?: string;
  /** カード上部の短い要約（例：月間問い合わせ26件） */
  summary: string;
  title: string;
  metrics: StoryMetric[];
  /** 数値以外の補足（例：集客対象） */
  facts?: { label: string; value: string }[];
  measures?: string[];
  body: string;
  links?: { label: string; href: string }[];
  /** 実際の制作物（公式サイト）のスクリーンショット。LPは載せない。無い場合は業種名だけのパネルを出す */
  mockup?: {
    pc: string;
    sp: string;
    pcAlt: string;
    spAlt: string;
  };
};

export const STORY_CASES: StoryCase[] = [
  {
    company: "Gペイント",
    industry: "painting",
    summary: "外壁塗装／月間問い合わせ26件",
    title: "1カ月で26件の|新規お問い合わせを|獲得。",
    metrics: [{ value: "26", unit: "件", label: "月間問い合わせ獲得数" }],
    facts: [{ label: "集客対象", value: "外壁塗装を検討している一般のお客様" }],
    body: "外壁塗装を検討しているお客様に向けた集客支援を実施。1カ月で26件の新規お問い合わせを獲得しました。",
    links: [{ label: "公式サイト", href: "https://g-paint-hp.vercel.app" }],
    mockup: {
      pc: "/images/adofy/stories/gpaint-pc.webp",
      sp: "/images/adofy/stories/gpaint-sp.webp",
      pcAlt: "Gペイント様の公式サイト（PC表示）",
      spAlt: "Gペイント様の公式サイト（スマートフォン表示）",
    },
  },
  {
    company: "高長建設",
    industry: "exterior",
    summary: "外構・エクステリア／月間問い合わせ22件",
    title: "広告運用開始から|1カ月で22件の|新規お問い合わせを|獲得。",
    metrics: [
      { value: "22", unit: "件", label: "1カ月間の問い合わせ獲得数" },
      { value: "約6,000〜7,000", unit: "円", label: "広告からの問い合わせ獲得単価" },
      { value: "100", unit: "%", label: "問い合わせへの架電実施率" },
    ],
    measures: ["Meta広告運用", "専用LP制作", "顧客管理システム導入"],
    body: "外構工事に特化した専用ランディングページの制作から、広告クリエイティブの制作、Meta広告運用、顧客管理システムの構築まで一貫して支援。新規顧客の獲得につながる集客基盤を構築しました。",
    links: [{ label: "公式サイト", href: "https://www.takanagakensetu.com/" }],
    mockup: {
      pc: "/images/adofy/stories/takanaga-pc.webp",
      sp: "/images/adofy/stories/takanaga-sp.webp",
      pcAlt: "高長建設様の公式サイト（PC表示）",
      spAlt: "高長建設様の公式サイト（スマートフォン表示）",
    },
  },
  {
    company: "株式会社イレブン",
    industry: "exterior",
    area: "岐阜県・愛知県",
    summary: "外構・エクステリア／月間問い合わせ27件／LP問い合わせCVR5.3%",
    title: "問い合わせCVR5.3%を|実現した|集客戦略。",
    metrics: [
      { value: "5.3", unit: "%", label: "LP問い合わせコンバージョン率" },
      { value: "27", unit: "件", label: "1カ月間の問い合わせ獲得数" },
    ],
    measures: ["ホームページ制作", "専用LP制作", "Meta広告運用", "顧客管理システム導入"],
    body: "ホームページから広告専用LPまで一貫して制作。実際の職人の映像を活用した広告クリエイティブの改善や広告配信エリアの最適化を行い、問い合わせ獲得につなげました。",
    links: [{ label: "公式サイト", href: "https://eleven-kensetu.jp/" }],
    mockup: {
      pc: "/images/adofy/stories/eleven-pc.webp",
      sp: "/images/adofy/stories/eleven-sp.webp",
      pcAlt: "株式会社イレブン様の公式サイト（PC表示）",
      spAlt: "株式会社イレブン様の公式サイト（スマートフォン表示）",
    },
  },
];

/** 数値の注記（番号付きは STORY_STATS の note と対応） */
export const STORY_NOTES: { mark: string; text: string }[] = [
  { mark: "※1", text: "Gペイント様（26件）・高長建設様（22件）・株式会社イレブン様（27件）、それぞれの1カ月間の問い合わせ件数を合算した数値です。同じ月の実績ではありません。" },
  { mark: "※2", text: "adofyが支援した広告運用における、問い合わせ獲得単価の実績値です。特定の企業の数値ではありません。" },
  { mark: "※", text: "獲得単価（CPA）は広告費をもとに算出した問い合わせ1件あたりの費用で、adofyのサービス料金ではありません。" },
  { mark: "※", text: "掲載している数値は、特定の地域・時期・広告予算などの条件下での実績です。同様の成果を保証するものではありません。" },
];

/** 実績紹介のあとの訴求 */
export const STORY_CLOSING = {
  title: "次は、|御社の売上を|伸ばさせてください。",
  paragraphs: [
    "技術力があるにもかかわらず、|集客に悩んでいる建設会社は|少なくありません。",
    "私たちは、御社に代わって|新規顧客を集客し、|元請け案件の獲得を|支援します。",
    "自社施工だけでなく、|協力会社と連携した|事業拡大も可能です。",
  ],
  limited: ["各都道府県・各業種につき|1社限定。", "御社専属の|マーケティング部門として、|事業の成長を支援します。"],
  cta: "無料で集客について相談する",
  note: "月額固定費0円・|工事成約手数料0円",
} as const;
