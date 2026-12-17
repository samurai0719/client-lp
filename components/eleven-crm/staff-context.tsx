"use client";

// イレブン用：この端末を使っているスタッフ・全員のログイン状況・「対応中」を管理する
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { AvatarConfig } from "./avatar";

export type Staff = {
  id: string;
  name: string;
  avatar: Partial<AvatarConfig>;
  archived: boolean;
  online: boolean;
  last_seen_at: string | null;
  device: string | null;
  viewing: { leadId: string; name: string | null } | string | null;
};

export type Handling = {
  lead_id: string;
  staff_id: string;
  kind: "call" | "manual";
  started_at: string;
  expires_at: string;
  customer_name: string | null;
};

/** 電話をかけたあとに結果を聞くための情報 */
export type PendingCall = { leadId: string; name: string; status: string; at: number };

type Ctx = {
  ready: boolean;
  setupRequired: boolean;
  me: Staff | null;
  meId: string | null;
  staff: Staff[];
  activeStaff: Staff[];
  online: Staff[];
  handling: Handling[];
  staffById: (id: string | null | undefined) => Staff | undefined;
  handlingFor: (leadId: string) => (Handling & { staff?: Staff }) | null;
  selectMe: (id: string | null) => void;
  refresh: () => Promise<void>;
  setHandling: (leadId: string, on: boolean, kind?: "call" | "manual", force?: boolean) => Promise<{ ok: boolean; busy?: Staff; error?: string }>;
  pendingCall: PendingCall | null;
  setPendingCall: (p: PendingCall | null) => void;
  /** 電話ボタン：対応中にしてから電話アプリを開く。ほかの人が対応中なら確認を出す */
  requestCall: (lead: { id: string; name: string; phone: string; status: string }) => void;
  callConfirm: { lead: { id: string; name: string; phone: string; status: string }; holder: Staff | undefined; since: string } | null;
  confirmCall: (go: boolean) => void;
};

const StaffCtx = createContext<Ctx | null>(null);
const LS_KEY = "eleven-crm-staff";
const PENDING_KEY = "eleven-crm-pending-call";
export const STAFF_COOKIE = "crm_staff";

function writeCookie(id: string | null) {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = id
    ? `${STAFF_COOKIE}=${id}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`
    : `${STAFF_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
}

export function StaffProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [setupRequired, setSetupRequired] = useState(false);
  const [meId, setMeId] = useState<string | null>(null);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [handling, setHandlingList] = useState<Handling[]>([]);
  const [pendingCall, setPendingCallState] = useState<PendingCall | null>(null);
  const [callConfirm, setCallConfirm] = useState<Ctx["callConfirm"]>(null);
  const pathRef = useRef(pathname);
  useEffect(() => { pathRef.current = pathname; }, [pathname]);

  const pulse = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/eleven/pulse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: pathRef.current, visible: document.visibilityState === "visible" }),
      });
      if (res.status === 503) { setSetupRequired(true); setReady(true); return; }
      if (res.status === 401) { location.href = "/admin/login"; return; }
      if (!res.ok) return;
      const data = await res.json();
      setStaff(data.staff ?? []);
      setHandlingList(data.handling ?? []);
      const local = localStorage.getItem(LS_KEY);
      // サーバーが認めた「自分」を正とする（削除された人・別会社の人は選び直し）
      if (data.me) {
        setMeId(data.me);
        if (local !== data.me) localStorage.setItem(LS_KEY, data.me);
      } else if (local && (data.staff ?? []).some((s: Staff) => s.id === local && !s.archived)) {
        writeCookie(local); // cookie だけ消えていた
        setMeId(local);
      } else {
        if (local) localStorage.removeItem(LS_KEY);
        writeCookie(null);
        setMeId(null);
      }
      setReady(true);
    } catch {
      setReady(true);
    }
  }, []);

  // 起動時に cookie を localStorage から復元してから問い合わせる
  useEffect(() => {
    const local = localStorage.getItem(LS_KEY);
    if (local && !document.cookie.includes(`${STAFF_COOKIE}=${local}`)) writeCookie(local);
    try {
      const p = JSON.parse(sessionStorage.getItem(PENDING_KEY) || "null") as PendingCall | null;
      if (p && Date.now() - p.at < 3 * 3600_000) setPendingCallState(p);
    } catch { /* noop */ }
    pulse();
    const t = setInterval(() => { if (document.visibilityState === "visible") pulse(); }, 30_000);
    const onVis = () => { if (document.visibilityState === "visible") pulse(); };
    document.addEventListener("visibilitychange", onVis);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", onVis); };
  }, [pulse]);

  // 画面を移動したら「見ている画面」をすぐ更新
  useEffect(() => { if (ready) pulse(); }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  const selectMe = useCallback((id: string | null) => {
    if (id) localStorage.setItem(LS_KEY, id); else localStorage.removeItem(LS_KEY);
    writeCookie(id);
    setMeId(id);
    if (id) setTimeout(pulse, 50);
  }, [pulse]);

  const staffById = useCallback((id: string | null | undefined) => staff.find((s) => s.id === id), [staff]);

  const handlingFor = useCallback((leadId: string) => {
    const h = handling.find((x) => x.lead_id === leadId && new Date(x.expires_at).getTime() > Date.now());
    return h ? { ...h, staff: staff.find((s) => s.id === h.staff_id) } : null;
  }, [handling, staff]);

  const setHandling = useCallback<Ctx["setHandling"]>(async (leadId, on, kind = "manual", force = false) => {
    if (!on) {
      setHandlingList((l) => l.filter((h) => h.lead_id !== leadId));
      const res = await fetch(`/api/admin/eleven/handling?leadId=${leadId}`, { method: "DELETE" });
      pulse();
      return { ok: res.ok };
    }
    const res = await fetch("/api/admin/eleven/handling", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadId, kind, force }),
    });
    if (res.status === 409) {
      const j = await res.json().catch(() => ({}));
      return { ok: false, busy: staff.find((s) => s.id === j.holder?.staff_id) };
    }
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      return { ok: false, error: j.error ?? "うまくいきませんでした" };
    }
    const j = await res.json();
    setHandlingList((l) => [...l.filter((h) => h.lead_id !== leadId), { ...j.handling, customer_name: null }]);
    pulse();
    return { ok: true };
  }, [pulse, staff]);

  const setPendingCall = useCallback((p: PendingCall | null) => {
    setPendingCallState(p);
    if (p) sessionStorage.setItem(PENDING_KEY, JSON.stringify(p)); else sessionStorage.removeItem(PENDING_KEY);
  }, []);

  const dial = useCallback(async (lead: { id: string; name: string; phone: string; status: string }, force: boolean) => {
    // 先に「対応中」を入れてから電話アプリへ（電話アプリに切り替わると通信が止まることがあるため）
    await setHandling(lead.id, true, "call", force);
    setPendingCall({ leadId: lead.id, name: lead.name, status: lead.status, at: Date.now() });
    location.href = `tel:${lead.phone.replace(/[^\d+]/g, "")}`;
  }, [setHandling, setPendingCall]);

  const requestCall = useCallback<Ctx["requestCall"]>((lead) => {
    const h = handlingFor(lead.id);
    if (h && h.staff_id !== meId) {
      setCallConfirm({ lead, holder: h.staff, since: h.started_at });
      return;
    }
    dial(lead, false);
  }, [dial, handlingFor, meId]);

  const confirmCall = useCallback((go: boolean) => {
    const c = callConfirm;
    setCallConfirm(null);
    if (go && c) dial(c.lead, true);
  }, [callConfirm, dial]);

  const value = useMemo<Ctx>(() => {
    const activeStaff = staff.filter((s) => !s.archived);
    return {
      ready, setupRequired, meId,
      me: staff.find((s) => s.id === meId) ?? null,
      staff, activeStaff,
      online: activeStaff.filter((s) => s.online || s.id === meId),
      handling: handling.filter((h) => new Date(h.expires_at).getTime() > Date.now()),
      staffById, handlingFor, selectMe, refresh: pulse, setHandling,
      pendingCall, setPendingCall, requestCall, callConfirm, confirmCall,
    };
  }, [ready, setupRequired, meId, staff, handling, staffById, handlingFor, selectMe, pulse, setHandling, pendingCall, setPendingCall, requestCall, callConfirm, confirmCall]);

  return <StaffCtx.Provider value={value}>{children}</StaffCtx.Provider>;
}

export function useStaff(): Ctx {
  const c = useContext(StaffCtx);
  if (!c) throw new Error("StaffProvider がありません");
  return c;
}

/** 「3分前」「2時間前」「12/05」 */
export function relTime(iso: string | null | undefined, now = Date.now()): string {
  if (!iso) return "";
  const t = new Date(iso).getTime();
  const m = Math.floor((now - t) / 60000);
  if (m < 1) return "たった今";
  if (m < 60) return `${m}分前`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}時間前`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}日前`;
  return new Date(iso).toLocaleDateString("ja-JP", { timeZone: "Asia/Tokyo", month: "numeric", day: "numeric" });
}

export function viewingLabel(v: Staff["viewing"]): string {
  if (!v) return "";
  if (typeof v === "object") return v.name ? `${v.name}様を表示中` : "お客様の詳細を表示中";
  if (v.startsWith("/admin/leads")) return "顧客一覧を表示中";
  if (v.startsWith("/admin/schedule")) return "予定を表示中";
  if (v.startsWith("/admin/ads")) return "広告を表示中";
  if (v.startsWith("/admin/settings")) return "設定を表示中";
  return "";
}
