import { Link } from "react-router-dom";
import { AlertCircle, ArrowRight, Bell, CheckCircle2, Clock3, MapPin, Search, Sparkles } from "lucide-react";

export function PageTitle({ eyebrow, title, description, action }) {
  return <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
    <div>{eyebrow && <p className="mb-2 text-xs font-bold uppercase tracking-[.18em] text-brand-600">{eyebrow}</p>}
      <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{title}</h1>
      {description && <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">{description}</p>}</div>{action}
  </div>;
}

export function Badge({ children, status }) {
  const styles = { open: "bg-slate-100 text-slate-600", suggested: "bg-amber-100 text-amber-700", matched: "bg-brand-50 text-brand-700",
    verification: "bg-brand-100 text-brand-700", confirmed: "bg-emerald-100 text-emerald-700", resolved: "bg-emerald-100 text-emerald-700",
    rejected: "bg-rose-100 text-rose-700", lost: "bg-rose-50 text-rose-700", found: "bg-emerald-50 text-emerald-700" };
  return <span className={`inline-flex rounded-full px-3 py-1 text-[11px] font-bold capitalize ${styles[status] || "bg-slate-100 text-slate-600"}`}>{children || status}</span>;
}

export function Confidence({ score, compact = false }) {
  const tone = score >= 75 ? "bg-emerald-500" : score >= 55 ? "bg-amber-500" : "bg-slate-400";
  return <div className={compact ? "w-28" : "w-full"}>
    <div className="mb-1 flex justify-between text-xs font-bold text-slate-600"><span>Match confidence</span><span>{Math.round(score)}%</span></div>
    <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${tone}`} style={{ width: `${score}%` }} /></div>
  </div>;
}

export function ItemCard({ item }) {
  return <Link to={`/items/${item.id}`} className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-card transition hover:-translate-y-1 hover:shadow-lg">
    {item.image_url ? <img src={imageUrl(item.image_url)} alt={item.title} className="h-44 w-full object-cover" /> :
      <div className="soft-grid flex h-44 items-center justify-center bg-brand-50 text-brand-500"><Search size={34} strokeWidth={1.5} /></div>}
    <div className="p-5"><div className="mb-3 flex items-center justify-between"><Badge status={item.report_type}>{item.report_type}</Badge><Badge status={item.status} /></div>
      <h3 className="font-bold text-ink group-hover:text-brand-700">{item.title}</h3>
      <p className="mt-2 line-clamp-2 text-sm leading-5 text-slate-500">{item.description}</p>
      <div className="mt-4 flex items-center justify-between text-xs text-slate-400"><span className="flex items-center gap-1"><MapPin size={13} />{item.location}</span><span>{item.category}</span></div>
    </div>
  </Link>;
}

export function Notice({ children, error = false }) {
  const Icon = error ? AlertCircle : CheckCircle2;
  return <div className={`flex items-start gap-2 rounded-xl p-3 text-sm ${error ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"}`}><Icon size={17} className="mt-0.5 shrink-0" />{children}</div>;
}

export function Empty({ title = "Nothing here yet", text = "Reports will show up here when available." }) {
  return <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 px-6 py-14 text-center"><div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600"><Sparkles size={22} /></div><h3 className="font-bold">{title}</h3><p className="mt-1 text-sm text-slate-500">{text}</p></div>;
}

export function Loading() { return <div className="animate-pulse rounded-2xl bg-white p-8 text-sm text-slate-400">Detective is checking the clues…</div>; }

export function Timeline({ entries = [] }) {
  if (!entries.length) return <Empty title="No detective activity yet" text="Agent decisions will appear here as reports are matched." />;
  return <div className="space-y-4">{entries.map((entry, i) => <div key={`${entry.agent_name}-${i}`} className="flex gap-3">
    <div className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600"><Clock3 size={15} /></div>
    <div className="min-w-0 flex-1 border-b border-slate-100 pb-4"><div className="flex flex-wrap items-center justify-between gap-2"><strong className="text-sm">{entry.agent_name}: {entry.action}</strong><span className="text-[11px] text-slate-400">{entry.created_at ? new Date(entry.created_at).toLocaleString() : ""}</span></div><p className="mt-1 text-sm leading-5 text-slate-500">{entry.reasoning}</p></div>
  </div>)}</div>;
}

export function Toast({ toast }) {
  if (!toast) return null;
  return <div className={`fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-xl ${toast.error ? "bg-rose-600" : "bg-ink"}`}>
    {toast.error ? <AlertCircle size={17} /> : <Bell size={17} />}{toast.message}<ArrowRight size={14} />
  </div>;
}
