import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { isAuthBypassEnabled, DEV_ADMIN_USER } from "@/lib/auth/bypass";

/**
 * 高長建設の管理画面を使えるメールアドレスか判定する。
 *
 * Supabase のログイン成功だけでは、誰でも作れるアカウントまで通ってしまうため、
 * 環境変数の許可リストで明示的に絞る（adofy 側の ADOFY_ADMIN_EMAILS と同じ方式）。
 * 未設定なら誰も通さない（安全側に倒す）。
 *
 *   TAKANAGA_ADMIN_EMAILS="owner@example.com,partner@example.com"
 */
export function isTakanagaAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const allowed = (process.env.TAKANAGA_ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (allowed.length === 0) {
    console.error("[admin] TAKANAGA_ADMIN_EMAILS が未設定のためアクセスを拒否しました");
    return false;
  }
  return allowed.includes(email.toLowerCase());
}

export async function requireAdmin(
  supabase: SupabaseClient
): Promise<{ user: { id: string } } | null> {
  // バイパスモード（ローカル / Preview のみ、Production は絶対に通らない）
  if (isAuthBypassEnabled()) {
    return { user: { id: DEV_ADMIN_USER.id } };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !isTakanagaAdminEmail(user.email)) return null;
  return { user };
}

export function unauthorizedResponse() {
  return NextResponse.json({ error: "認証が必要です" }, { status: 401 });
}
