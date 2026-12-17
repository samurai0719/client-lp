// ─────────────────────────────────────────────────────────────────────────────
// 株式会社イレブンの顧客管理：スタッフ（端末ごとに「自分」を選ぶ）と「対応中」
//
// ログインは会社で1つの共通アカウント。各端末で選んだスタッフの id を
// cookie「crm_staff」に入れておき、サーバーは会社が一致するかを確かめてから使う。
// （migration 022_eleven_staff.sql）
// ─────────────────────────────────────────────────────────────────────────────

import type { NextRequest } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { isAuthBypassEnabled } from "@/lib/auth/bypass";
import type { CrmCompany } from "@/lib/crm/company";

export const STAFF_COOKIE = "crm_staff";
/** この秒数以内に画面を開いていれば「ログイン中」 */
export const ONLINE_SECONDS = 90;
/** 電話をかけたときの「対応中」の有効時間 */
export const CALL_HANDLING_MINUTES = 30;
/** 「対応中にする」ボタンで入れたときの有効時間 */
export const MANUAL_HANDLING_MINUTES = 180;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(v: unknown): v is string {
  return typeof v === "string" && UUID.test(v);
}

/** 監査用の created_by（ローカル確認用のダミーユーザーは uuid でないので入れない） */
export function actorId(user: { id: string }): string | null {
  return isAuthBypassEnabled() || !isUuid(user.id) ? null : user.id;
}

/** リクエストの cookie から、この会社の（削除されていない）スタッフ id を取り出す */
export async function staffFromRequest(
  request: NextRequest,
  db: SupabaseClient,
  company: CrmCompany
): Promise<string | null> {
  const id = request.cookies.get(STAFF_COOKIE)?.value;
  if (!isUuid(id)) return null;
  const { data } = await db
    .from("crm_staff")
    .select("id")
    .eq("id", id)
    .eq("company", company)
    .is("archived_at", null)
    .maybeSingle();
  return data?.id ?? null;
}

/** User-Agent から「iPhone」「Android」「Mac」などの端末名 */
export function deviceName(ua: string | null): string {
  if (!ua) return "";
  if (/iPad/.test(ua)) return "iPad";
  if (/iPhone/.test(ua)) return "iPhone";
  if (/Android/.test(ua)) return /Mobile/.test(ua) ? "Android" : "Androidタブレット";
  if (/Macintosh/.test(ua)) return "Mac";
  if (/Windows/.test(ua)) return "Windows";
  return "PC";
}

// ── 似顔絵の設定（クライアントと共通の値だけを受け付ける） ──
const AVATAR_KEYS = [
  "face", "skin", "hair", "hairColor", "eyes", "brows", "nose", "mouth",
  "cheeks", "glasses", "beard", "hat", "color",
] as const;

export function sanitizeAvatar(input: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (!input || typeof input !== "object") return out;
  for (const k of AVATAR_KEYS) {
    const v = (input as Record<string, unknown>)[k];
    if (typeof v === "number" && Number.isInteger(v) && v >= 0 && v < 40) out[k] = v;
  }
  return out;
}

export function sanitizeName(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const name = input.replace(/\s+/g, " ").trim().slice(0, 20);
  return name || null;
}
