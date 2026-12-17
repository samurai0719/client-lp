"use client";

// 株式会社イレブンの顧客管理の外枠（メニュー・右上のログイン中・電話の記録）
import "./eleven.css";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Users, CalendarDays, BarChart3, Settings, LogOut, Repeat, Pencil, PhoneCall, PhoneMissed, Clock3, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/check";
import Avatar, { avatarColor } from "./avatar";
import AvatarEditor from "./AvatarEditor";
import { StaffProvider, useStaff, relTime, viewingLabel, type Staff } from "./staff-context";
import { Portal, Sheet, btn, input } from "./ui";

const NAV = [
  { href: "/admin/leads", label: "顧客", icon: Users },
  { href: "/admin/schedule", label: "予定", icon: CalendarDays },
  { href: "/admin/ads", label: "広告", icon: BarChart3 },
  { href: "/admin/settings", label: "設定", icon: Settings },
];

export default function ElevenShell({ children }: { children: React.ReactNode }) {
  return (
    <StaffProvider>
      <div className="eleven-crm">
        <Frame>{children}</Frame>
      </div>
    </StaffProvider>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  const { ready, setupRequired, me, meId } = useStaff();
  const pathname = usePathname();

  if (!ready) {
    return (
      <div className="min-h-[100dvh] grid place-items-center bg-[#F4F5F9]">
        <div className="flex flex-col items-center gap-3 text-[#6B7280]">
          <Logo size={48} />
          <p className="text-[13px] font-bold">読み込んでいます…</p>
        </div>
      </div>
    );
  }
  if (setupRequired) {
    return (
      <div className="min-h-[100dvh] grid place-items-center bg-[#F4F5F9] p-6">
        <div className="max-w-sm text-center space-y-3">
          <Logo size={48} />
          <p className="font-bold">新しい機能の準備中です</p>
          <p className="text-[13px] text-[#6B7280]">データベースの更新（022_eleven_staff.sql）が終わると使えるようになります。</p>
        </div>
      </div>
    );
  }
  if (!meId || !me) return <StaffPicker />;

  const active = (href: string) => pathname.startsWith(href);

  return (
    <div className="min-h-[100dvh] bg-[#F4F5F9] lg:flex">
      {/* PC：左メニュー */}
      <aside className="hidden lg:flex lg:flex-col w-[232px] shrink-0 bg-white border-r border-[#E6E9F0] sticky top-0 h-[100dvh]">
        <div className="h-[68px] px-5 flex items-center gap-3 border-b border-[#EEF0F5]">
          <Logo size={36} />
          <div className="leading-tight">
            <p className="text-[14px] font-extrabold tracking-wide">株式会社イレブン</p>
            <p className="text-[11.5px] text-[#6B7280] font-bold">顧客管理</p>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-2xl px-3.5 py-3 text-[14.5px] font-bold transition ${
                active(href) ? "bg-[#1E2A55] text-white shadow-[0_8px_18px_-10px_rgba(30,42,85,.8)]" : "text-[#4B5468] hover:bg-[#F1F3F8]"
              }`}
            >
              <Icon className="w-[19px] h-[19px]" />
              {label}
            </Link>
          ))}
        </nav>
        <TeamPanel />
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        {/* 上のバー（スマホ・PC共通。右上にログイン中の人） */}
        <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#E6E9F0] pt-[env(safe-area-inset-top)]">
          <div className="h-[60px] lg:h-[68px] px-4 lg:px-8 flex items-center gap-3">
            <Link href="/admin/leads" className="lg:hidden flex items-center gap-2 min-w-0">
              <Logo size={30} />
              <span className="text-[14px] font-extrabold truncate">イレブン顧客管理</span>
            </Link>
            <p className="hidden lg:block text-[13px] font-bold text-[#6B7280]">{todayLabel()}</p>
            <div className="ml-auto flex items-center gap-2 lg:gap-3">
              <PresenceButton />
              <MeButton />
            </div>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1240px] mx-auto px-4 pt-4 pb-[calc(96px+env(safe-area-inset-bottom))] sm:px-6 lg:px-8 lg:pt-7 lg:pb-10">
          {children}
        </main>

        {/* スマホ：下のメニュー */}
        <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E6E9F0] pb-[env(safe-area-inset-bottom)]">
          <ul className="flex h-[62px]">
            {NAV.map(({ href, label, icon: Icon }) => {
              const on = active(href);
              return (
                <li key={href} className="flex-1">
                  <Link href={href} className={`h-full flex flex-col items-center justify-center gap-1 ${on ? "text-[#1E2A55]" : "text-[#9AA1AE]"}`}>
                    <span className={`grid place-items-center w-12 h-7 rounded-full transition ${on ? "bg-[#E9EDF9]" : ""}`}>
                      <Icon className="w-[21px] h-[21px]" strokeWidth={on ? 2.4 : 2} />
                    </span>
                    <span className="text-[10.5px] font-bold">{label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <CallConfirmSheet />
      <CallResultSheet />
    </div>
  );
}

function todayLabel() {
  return new Date().toLocaleDateString("ja-JP", { timeZone: "Asia/Tokyo", month: "long", day: "numeric", weekday: "short" });
}

export function Logo({ size = 32 }: { size?: number }) {
  return (
    <span
      className="grid place-items-center rounded-[30%] bg-[#1E2A55] text-white font-black shrink-0 shadow-[inset_0_-3px_0_rgba(0,0,0,.18)]"
      style={{ width: size, height: size, fontSize: size * 0.42, letterSpacing: "-0.04em" }}
    >
      11
    </span>
  );
}

/** 顔＋緑の点（ログイン中） */
export function StaffFace({ s, size = 36, showOnline = true }: { s: Staff | undefined; size?: number; showOnline?: boolean }) {
  if (!s) return <span className="rounded-full bg-[#E6E9F0] shrink-0" style={{ width: size, height: size }} />;
  return (
    <span className="relative inline-block shrink-0" style={{ width: size, height: size }}>
      <Avatar avatar={s.avatar} size={size} title={s.name} />
      {showOnline && s.online && (
        <span
          className="absolute -right-0.5 -bottom-0.5 rounded-full bg-[#22C55E] border-2 border-white ec-online"
          style={{ width: Math.max(10, size * 0.3), height: Math.max(10, size * 0.3) }}
        />
      )}
    </span>
  );
}

// ── 右上：ログイン中の人 ──
function PresenceButton() {
  const { online, activeStaff, meId, handling, staffById } = useStaff();
  const [open, setOpen] = useState(false);
  const others = online.filter((s) => s.id !== meId);
  const shown = online.slice(0, 3);
  const sorted = [...activeStaff].sort((a, b) => {
    const ao = a.id === meId || a.online ? 1 : 0, bo = b.id === meId || b.online ? 1 : 0;
    if (ao !== bo) return bo - ao;
    return (b.last_seen_at ?? "").localeCompare(a.last_seen_at ?? "");
  });

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 rounded-full bg-[#F1F3F8] hover:bg-[#E8EBF3] pl-1.5 pr-3 py-1 transition active:scale-[.97]"
        aria-label={`ログイン中 ${online.length}人`}
      >
        <span className="flex -space-x-2.5">
          {shown.map((s) => (
            <span key={s.id} className="rounded-full ring-2 ring-[#F1F3F8]">
              <Avatar avatar={s.avatar} size={28} />
            </span>
          ))}
        </span>
        <span className="flex items-center gap-1.5 text-[12.5px] font-extrabold text-[#1E2A55] whitespace-nowrap">
          <span className="w-2 h-2 rounded-full bg-[#22C55E] ec-online" />
          <span className="hidden sm:inline">ログイン中</span>
          {online.length}人
        </span>
      </button>

      <Sheet open={open} onClose={() => setOpen(false)} title={<span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-[#22C55E]" />いまログイン中 {online.length}人</span>}>
        {others.length === 0 && (
          <p className="mb-3 rounded-2xl bg-[#F7F8FB] px-4 py-3 text-[13px] text-[#6B7280]">ほかにログインしている人はいません。</p>
        )}
        <ul className="space-y-1.5">
          {sorted.map((s) => {
            const isMe = s.id === meId;
            const on = isMe || s.online;
            const h = handling.find((x) => x.staff_id === s.id);
            return (
              <li key={s.id} className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 ${on ? "bg-[#F3FBF6]" : ""}`}>
                <StaffFace s={{ ...s, online: on }} size={46} />
                <div className="min-w-0 flex-1">
                  <p className="font-extrabold text-[15px] flex items-center gap-1.5">
                    <span className="truncate">{s.name}</span>
                    {isMe && <span className="shrink-0 rounded-full bg-[#1E2A55] text-white text-[10.5px] px-2 py-0.5">自分</span>}
                  </p>
                  <p className="text-[12.5px] text-[#6B7280] truncate">
                    {on
                      ? [isMe ? "この端末" : s.device, viewingLabel(s.viewing)].filter(Boolean).join("・") || "ログイン中"
                      : s.last_seen_at ? `最後に使った：${relTime(s.last_seen_at)}${s.device ? `（${s.device}）` : ""}` : "まだ使っていません"}
                  </p>
                  {h && (
                    <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#FFF1E2] text-[#C25E0D] text-[11.5px] font-extrabold px-2 py-0.5">
                      <PhoneCall className="w-3 h-3" />
                      {h.customer_name ? `${h.customer_name}様` : "お客様"}に対応中
                    </p>
                  )}
                </div>
                {on && <span className="text-[11.5px] font-extrabold text-[#16A34A] shrink-0">● オンライン</span>}
              </li>
            );
          })}
        </ul>
        {staffById(meId) && (
          <p className="mt-4 text-[11.5px] text-[#9AA1AE]">画面を開いているあいだ「ログイン中」になります（約1分で更新）。</p>
        )}
      </Sheet>
    </>
  );
}

// ── 右上：自分（顔を押すと編集・切り替え・ログアウト） ──
function MeButton() {
  const { me, selectMe, refresh } = useStaff();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  if (!me) return null;

  async function logout() {
    if (isSupabaseConfigured()) await createClient().auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  if (editing) {
    return (
      <Portal>
      <div className="fixed inset-0 z-[90] bg-[#F4F5F9] overflow-y-auto">
        <AvatarEditor
          title="自分の似顔絵を編集"
          initialAvatar={me.avatar}
          initialName={me.name}
          saveLabel="保存する"
          saving={saving}
          error={err}
          onBack={() => setEditing(false)}
          onSave={async (avatar, name) => {
            setSaving(true); setErr("");
            const res = await fetch(`/api/admin/eleven/staff/${me.id}`, {
              method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ avatar, name }),
            });
            setSaving(false);
            if (!res.ok) { setErr((await res.json().catch(() => ({}))).error ?? "保存に失敗しました"); return; }
            await refresh();
            setEditing(false);
          }}
        />
      </div>
      </Portal>
    );
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-full lg:pl-1 lg:pr-3 lg:py-1 lg:hover:bg-[#F1F3F8] transition"
        aria-label={`${me.name}（自分）のメニュー`}
        aria-expanded={open}
      >
        <Avatar avatar={me.avatar} size={38} ring={avatarColor(me.avatar).c} />
        <span className="hidden lg:flex flex-col items-start leading-tight">
          <span className="text-[13.5px] font-extrabold max-w-[120px] truncate">{me.name}</span>
          <span className="text-[11px] text-[#6B7280] font-bold">この端末を使用中</span>
        </span>
      </button>
      {open && (
        <div className="absolute right-0 top-[calc(100%+8px)] w-[260px] rounded-3xl bg-white border border-[#E6E9F0] shadow-[0_18px_40px_-12px_rgba(16,24,40,.28)] p-2 ec-rise z-50">
          <div className="flex items-center gap-3 px-3 py-3">
            <Avatar avatar={me.avatar} size={48} />
            <div className="min-w-0">
              <p className="font-extrabold truncate">{me.name}</p>
              <p className="text-[12px] text-[#6B7280]">この端末を使っている人</p>
            </div>
          </div>
          <MenuItem icon={Pencil} onClick={() => { setOpen(false); setEditing(true); }}>似顔絵・名前を編集</MenuItem>
          <MenuItem icon={Repeat} onClick={() => { setOpen(false); selectMe(null); }}>使う人を切り替える</MenuItem>
          <div className="my-1 h-px bg-[#EEF0F5]" />
          <MenuItem icon={LogOut} onClick={logout} danger>ログアウト</MenuItem>
        </div>
      )}
    </div>
  );
}

function MenuItem({ icon: Icon, children, onClick, danger }: { icon: typeof Pencil; children: React.ReactNode; onClick: () => void; danger?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[14px] font-bold transition ${danger ? "text-[#C2272D] hover:bg-[#FDECEC]" : "text-[#1E2A55] hover:bg-[#F1F3F8]"}`}
    >
      <Icon className="w-[18px] h-[18px]" />
      {children}
    </button>
  );
}

// ── PC 左下：チームの顔ぶれ ──
function TeamPanel() {
  const { activeStaff, meId, handling } = useStaff();
  const list = [...activeStaff].sort((a, b) => Number(b.online || b.id === meId) - Number(a.online || a.id === meId));
  return (
    <div className="border-t border-[#EEF0F5] p-3">
      <p className="px-2 pb-2 text-[11.5px] font-extrabold text-[#9AA1AE] tracking-wider">メンバー</p>
      <ul className="space-y-0.5 max-h-[38vh] overflow-y-auto">
        {list.map((s) => {
          const on = s.online || s.id === meId;
          const busy = handling.some((h) => h.staff_id === s.id);
          return (
            <li key={s.id} className="flex items-center gap-2.5 rounded-2xl px-2 py-1.5">
              <StaffFace s={{ ...s, online: on }} size={30} />
              <span className={`text-[13px] font-bold truncate flex-1 ${on ? "text-[#121933]" : "text-[#9AA1AE]"}`}>{s.name}</span>
              {busy && <span className="w-2 h-2 rounded-full bg-[#F2862B] ec-busy" title="対応中" />}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// ── 初めて開いた端末：「誰が使いますか？」 ──
function StaffPicker() {
  const { activeStaff, selectMe, refresh } = useStaff();
  const [creating, setCreating] = useState(activeStaff.length === 0);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  if (creating) {
    return (
      <AvatarEditor
        title={activeStaff.length ? "自分の似顔絵をつくる" : "はじめに、自分の似顔絵をつくりましょう"}
        saveLabel="この顔ではじめる"
        saving={saving}
        error={err}
        onBack={activeStaff.length ? () => setCreating(false) : undefined}
        onSave={async (avatar, name) => {
          setSaving(true); setErr("");
          const res = await fetch("/api/admin/eleven/staff", {
            method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ avatar, name }),
          });
          const j = await res.json().catch(() => ({}));
          setSaving(false);
          if (!res.ok) { setErr(j.error ?? "登録に失敗しました"); return; }
          selectMe(j.staff.id);
          await refresh();
        }}
      />
    );
  }

  return (
    <div className="min-h-[100dvh] bg-[#F4F5F9] flex flex-col items-center px-5 py-10 sm:py-16">
      <Logo size={44} />
      <h1 className="mt-5 text-[22px] sm:text-[26px] font-extrabold text-center">この端末を使うのは誰ですか？</h1>
      <p className="mt-2 text-[13.5px] text-[#6B7280] text-center max-w-sm">
        選んだ人の名前で、電話や対応の記録が残ります。<br className="hidden sm:block" />
        ほかのメンバーにも「ログイン中」「対応中」が表示されます。
      </p>
      <ul className="mt-8 flex flex-wrap justify-center gap-3 sm:gap-4 w-full max-w-4xl">
        {activeStaff.map((s) => (
          <li key={s.id} className="w-[calc(50%-6px)] sm:w-[200px]">
            <button
              type="button"
              onClick={() => selectMe(s.id)}
              className="w-full flex flex-col items-center gap-3 rounded-[28px] bg-white border border-[#E6E9F0] px-3 pt-6 pb-5 hover:border-[#1E2A55] hover:shadow-[0_14px_30px_-16px_rgba(30,42,85,.5)] active:scale-[.97] transition"
            >
              <StaffFace s={s} size={88} />
              <span className="text-[15.5px] font-extrabold max-w-full truncate">{s.name}</span>
              <span className="text-[11.5px] text-[#9AA1AE] -mt-2">
                {s.online ? "ほかの端末でログイン中" : s.last_seen_at ? `${relTime(s.last_seen_at)}に使用` : "まだ使っていません"}
              </span>
            </button>
          </li>
        ))}
        <li className="w-[calc(50%-6px)] sm:w-[200px]">
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="w-full h-full min-h-[190px] flex flex-col items-center justify-center gap-3 rounded-[28px] border-2 border-dashed border-[#C9CFDD] text-[#1E2A55] hover:bg-white hover:border-[#1E2A55] active:scale-[.97] transition"
          >
            <span className="grid place-items-center w-[64px] h-[64px] rounded-full bg-[#E9EDF9]"><Plus className="w-7 h-7" /></span>
            <span className="text-[14.5px] font-extrabold">新しく自分をつくる</span>
          </button>
        </li>
      </ul>
    </div>
  );
}

// ── 電話：ほかの人が対応中のときの確認 ──
function CallConfirmSheet() {
  const { callConfirm, confirmCall } = useStaff();
  const c = callConfirm;
  return (
    <Sheet open={!!c} onClose={() => confirmCall(false)} title="ほかの人が対応中です">
      {c && (
        <div className="space-y-5">
          <div className="flex items-center gap-3 rounded-2xl bg-[#FFF5EA] px-4 py-3.5">
            <StaffFace s={c.holder} size={48} />
            <p className="text-[14.5px] leading-relaxed">
              <b>{c.holder?.name ?? "ほかの人"}</b>が<b>{c.lead.name}様</b>に対応中です
              <span className="block text-[12.5px] text-[#9A6B00]">{relTime(c.since)}から</span>
            </p>
          </div>
          <p className="text-[13.5px] text-[#4B5468]">二重に電話をかけないよう、先に{c.holder?.name ?? "担当の人"}に確認してください。</p>
          <div className="grid grid-cols-2 gap-2.5">
            <button type="button" className={`${btn.ghost} h-12`} onClick={() => confirmCall(false)}>やめておく</button>
            <button type="button" className={`${btn.call} h-12`} onClick={() => confirmCall(true)}>それでもかける</button>
          </div>
        </div>
      )}
    </Sheet>
  );
}

// ── 電話のあと：結果を記録 ──
const OUTCOMES = [
  { key: "connected", label: "つながった", icon: PhoneCall, color: "#16A34A", bg: "#E7F7EE" },
  { key: "absent", label: "出なかった", icon: PhoneMissed, color: "#C2272D", bg: "#FDECEC" },
  { key: "callback", label: "折り返し待ち", icon: Clock3, color: "#C25E0D", bg: "#FFF1E2" },
] as const;

function CallResultSheet() {
  const { pendingCall, setPendingCall, refresh } = useStaff();
  const [visible, setVisible] = useState(false);
  const [outcome, setOutcome] = useState<string>("");
  const [memo, setMemo] = useState("");
  const [markContacted, setMarkContacted] = useState(true);
  const [saving, setSaving] = useState(false);

  // 電話アプリから戻ってきたら出す（PCなど画面が切り替わらないときは少し待って出す）
  useEffect(() => {
    if (!pendingCall) { setVisible(false); return; }
    setOutcome(""); setMemo(""); setMarkContacted(true);
    let hidden = document.visibilityState === "hidden";
    const onVis = () => {
      if (document.visibilityState === "hidden") hidden = true;
      else if (hidden) setTimeout(() => setVisible(true), 350);
    };
    document.addEventListener("visibilitychange", onVis);
    const t = setTimeout(() => { if (!hidden) setVisible(true); }, Date.now() - pendingCall.at > 4000 ? 300 : 2600);
    return () => { document.removeEventListener("visibilitychange", onVis); clearTimeout(t); };
  }, [pendingCall]);

  if (!pendingCall) return null;
  const canMark = pendingCall.status === "new" || pendingCall.status === "uncontacted";

  async function save(end: boolean) {
    if (!pendingCall || !outcome) return;
    setSaving(true);
    await fetch("/api/admin/eleven/call-log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadId: pendingCall.leadId, outcome, memo, end, markContacted: outcome === "connected" && canMark && markContacted }),
    });
    setSaving(false);
    setPendingCall(null);
    setVisible(false);
    await refresh();
    window.dispatchEvent(new CustomEvent("eleven-crm:changed", { detail: { leadId: pendingCall.leadId } }));
  }

  return (
    <Sheet
      open={visible}
      onClose={() => { setVisible(false); setPendingCall(null); }}
      title={`${pendingCall.name}様への電話はどうでしたか？`}
      footer={
        <div className="grid grid-cols-2 gap-2.5">
          <button type="button" disabled={!outcome || saving} className={`${btn.ghost} h-12 text-[14px]`} onClick={() => save(false)}>
            記録して対応中のまま
          </button>
          <button type="button" disabled={!outcome || saving} className={`${btn.primary} h-12 text-[14px]`} onClick={() => save(true)}>
            {saving ? "記録中…" : "記録して対応を終える"}
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-2">
          {OUTCOMES.map((o) => (
            <button
              key={o.key}
              type="button"
              onClick={() => setOutcome(o.key)}
              aria-pressed={outcome === o.key}
              className={`flex flex-col items-center gap-1.5 rounded-2xl border-2 py-3.5 transition active:scale-95 ${
                outcome === o.key ? "border-[#1E2A55] bg-[#EEF1F8]" : "border-[#E6E9F0] bg-white hover:border-[#C9CFDD]"
              }`}
            >
              <span className="grid place-items-center w-11 h-11 rounded-full" style={{ background: o.bg, color: o.color }} aria-hidden>
                <o.icon className="w-[22px] h-[22px]" />
              </span>
              <span className="text-[13px] font-extrabold">{o.label}</span>
            </button>
          ))}
        </div>
        {outcome === "connected" && canMark && (
          <label className="flex items-center gap-2.5 rounded-2xl bg-[#F3FBF6] px-3.5 py-3 text-[13.5px] font-bold">
            <input type="checkbox" checked={markContacted} onChange={(e) => setMarkContacted(e.target.checked)} className="w-5 h-5 accent-[#16A34A]" />
            ステータスを「連絡済み」にする
          </label>
        )}
        <textarea
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          rows={3}
          placeholder="話した内容のメモ（任意）"
          className={`${input} resize-none`}
        />
      </div>
    </Sheet>
  );
}
