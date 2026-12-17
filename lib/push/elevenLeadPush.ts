import { sendPushToCompany } from "./sendPush";

/** 株式会社イレブンに新しい問い合わせが入ったことを、通知を有効にした端末へ知らせる */
export async function notifyElevenLead(opts: { leadId: string; name: string; city?: string | null; workTypes: string[] }) {
  const family = opts.name.trim().split(/[\s　]/)[0] || opts.name.trim();
  const work = opts.workTypes.filter(Boolean).slice(0, 2).join("・") || "外構工事";
  await sendPushToCompany("eleven", {
    title: "新しいお問い合わせ",
    body: `${opts.city ? `${opts.city}の` : ""}${family}様から「${work}」のお問い合わせが入りました。`,
    url: `/admin/leads/${opts.leadId}`,
  }).catch((err) => console.error("[push] eleven lead notify failed:", err));
}
