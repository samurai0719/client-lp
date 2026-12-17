import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/supabase/check";
import { findOrCreateCustomer, findRecentDuplicateLead, nameMismatchNote } from "@/lib/crm/customers";
import { uploadLeadImages } from "@/lib/storage/leadImages";
import { notifyElevenLead } from "@/lib/push/elevenLeadPush";

// ─────────────────────────────────────────────────────────────────────────────
// 株式会社イレブンのサイトからの問い合わせを外構CRM（company='eleven'）へ登録する受付口。
//
// 呼び出し元はイレブンの各サイトのサーバー（Vercel Functions）だけ:
//   gaikou.eleven-kensetu.jp  … Desktop/eleven-exterior/api/contact.js（form: "site"）
//   eleven-kensetu.jp         … Desktop/eleven-hp/api/contact.js（form: "hp"）
//                               Desktop/eleven-hp/api/lp-contact.js（form: "lp-diagnosis" / "lp-bottom"）
// 入力チェック・ボット対策・回数制限は各サイト側で済ませてから送ってくる。
// ここでは共有の合言葉（ELEVEN_LEAD_SECRET。各サイトでは ELEVEN_CRM_SECRET）で送り主を確かめる。
// メール通知はしない（管理画面で確認する運用）。
// ─────────────────────────────────────────────────────────────────────────────

const FORMS = {
  site: { source: "外構サイト", label: "外構・エクステリア専用サイトのお問い合わせ" },
  hp: { source: "HP", label: "会社HPのお問い合わせ" },
  "lp-diagnosis": { source: "lp", label: "外構LPの外構プラン診断" },
  "lp-bottom": { source: "lp", label: "外構LPのお問い合わせフォーム" },
} as const;
type FormId = keyof typeof FORMS;

const MAX_PHOTOS = 3;
const MAX_PHOTO_BYTES = 2.5 * 1024 * 1024;

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const strList = (v: unknown, max: number, each: number) =>
  Array.isArray(v) ? v.map((x) => str(x, each)).filter(Boolean).slice(0, max) : [];

function secretOk(req: Request): boolean {
  const expected = process.env.ELEVEN_LEAD_SECRET;
  const given = req.headers.get("x-eleven-secret");
  if (!expected || !given) return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(given);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(req: Request) {
  if (!secretOk(req)) return NextResponse.json({ ok: false, error: "forbidden" }, { status: 403 });
  if (!isSupabaseAdminConfigured()) return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  const form = (typeof body.form === "string" && body.form in FORMS ? body.form : null) as FormId | null;
  const name = str(body.name, 80);
  const phone = str(body.phone, 20);
  const email = str(body.email, 200);
  if (!form || !name || (!phone && !email)) {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  const workTypes = strList(body.workTypes, 12, 60);
  if (workTypes.length === 0) workTypes.push("その他");
  const details = strList(body.details, 30, 3000);

  const utm: Record<string, string> = {};
  if (body.utm && typeof body.utm === "object") {
    for (const [k, v] of Object.entries(body.utm as Record<string, unknown>)) {
      const s = str(v, 300);
      if (s && /^[a-z_]{2,20}$/.test(k)) utm[k] = s;
    }
  }

  const files: File[] = [];
  if (Array.isArray(body.photos)) {
    for (const [i, p] of body.photos.slice(0, MAX_PHOTOS).entries()) {
      const data = p && typeof p === "object" ? (p as { data?: unknown }).data : null;
      if (typeof data !== "string" || data.length > MAX_PHOTO_BYTES * 1.4) continue;
      const buf = Buffer.from(data, "base64");
      if (buf.length && buf.length <= MAX_PHOTO_BYTES) files.push(new File([buf], `photo-${i + 1}`));
    }
  }

  const db = createAdminClient();
  const customer = await findOrCreateCustomer(db, {
    company: "eleven",
    name,
    phone,
    email: email || null,
    prefecture: str(body.prefecture, 10) || null,
    city: str(body.city, 60) || null,
    address: str(body.address, 200) || null,
  });
  if (!customer.ok) {
    console.error("[eleven-contact] customer insert failed");
    return NextResponse.json({ ok: false, error: "save_failed" }, { status: 500 });
  }

  const message =
    [
      `【${FORMS[form].label}】`,
      customer.matchedExisting ? nameMismatchNote(name, customer.existingName) : null,
      ...details,
    ]
      .filter(Boolean)
      .join("\n") || null;

  // 二重送信（直近の同じ内容）は新しく作らない
  const duplicate = await findRecentDuplicateLead(db, customer.customerId, workTypes, message);
  if (duplicate) return NextResponse.json({ ok: true, duplicate: true });

  const { data: lead, error: leadErr } = await db
    .from("leads")
    .insert({
      company: "eleven",
      customer_id: customer.customerId,
      status: "new",
      work_types: workTypes,
      inquiry_message: message,
      source: utm.utm_source || FORMS[form].source,
    })
    .select("id")
    .single();
  if (leadErr || !lead) {
    console.error("[eleven-contact] lead insert failed:", leadErr);
    return NextResponse.json({ ok: false, error: "save_failed" }, { status: 500 });
  }

  await db.from("lead_activities").insert({
    lead_id: lead.id,
    activity_type: "inquiry_received",
    content: `${FORMS[form].label}よりお問い合わせを受け付けました`,
  });
  if (Object.keys(utm).length > 0) {
    await db.from("lead_attribution").insert({
      lead_id: lead.id,
      utm_source: utm.utm_source || null,
      utm_medium: utm.utm_medium || null,
      utm_campaign: utm.utm_campaign || null,
      landing_page: str(body.landingPage, 300) || null,
    });
  }
  if (files.length > 0) {
    await uploadLeadImages(db, lead.id, files, "original").catch((err) =>
      console.error("[eleven-contact] image upload failed:", err)
    );
  }

  await notifyElevenLead({ leadId: lead.id, name, city: str(body.city, 60) || null, workTypes });

  return NextResponse.json({ ok: true });
}
