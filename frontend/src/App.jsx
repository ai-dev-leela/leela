import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Link, NavLink, Route, Routes, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowDownRight, ArrowRight, Bell, BookOpen, Check, ChevronDown, CircleHelp, Compass, HeartHandshake,
  Home, MapPin, Menu, Plus, Search, ShieldCheck, Sparkles, UploadCloud, X,
} from "lucide-react";
import api, { imageUrl } from "./api/client";
import { Badge, Confidence, Empty, ItemCard, Loading, Notice, PageTitle, Timeline, Toast } from "./components/UI";

const ToastContext = createContext(() => {});
const useToast = () => useContext(ToastContext);
const categories = ["ID Card", "Phone", "Wallet", "Books", "Accessories", "Electronics"];
const errorText = (error) => error?.response?.data?.detail
  ? (typeof error.response.data.detail === "string" ? error.response.data.detail : "Please check the form and try again.")
  : "Could not reach the detective service. Is the backend running?";

function App() {
  const [toast, setToast] = useState(null);
  const [users, setUsers] = useState([]);
  const [userId, setUserId] = useState(Number(localStorage.getItem("detectiveUserId")) || 0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const showToast = (message, error = false) => {
    setToast({ message, error });
    window.setTimeout(() => setToast(null), 3600);
  };
  const refreshUsers = async () => {
    try {
      const { data } = await api.get("/users");
      setUsers(data);
      if (!data.some((user) => user.id === userId) && data.length) setUserId(data[0].id);
    } catch { /* The landing page remains usable before the API starts. */ }
  };
  useEffect(() => { refreshUsers(); }, []);
  useEffect(() => {
    if (userId) localStorage.setItem("detectiveUserId", String(userId));
  }, [userId]);

  const nav = [
    ["/", "Home", Home], ["/browse", "Browse", Compass], ["/matches", "Matches", Sparkles],
    ["/dashboard", "Dashboard", BookOpen], ["/notifications", "Alerts", Bell],
  ];
  return <ToastContext.Provider value={showToast}>
    <div className="min-h-screen bg-paper">
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-paper/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-ink text-amber-100"><Search size={20} /></span>
            <span className="leading-tight"><strong className="block text-sm font-extrabold tracking-tight text-ink">The Lost &amp; Found</strong><small className="text-[11px] font-semibold tracking-wide text-brand-600">DETECTIVE</small></span>
          </Link>
          <nav className="hidden items-center gap-1 md:flex">{nav.map(([to, label, Icon]) =>
            <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => `flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition ${isActive ? "bg-brand-50 text-brand-700" : "text-slate-500 hover:bg-white hover:text-ink"}`}>
              <Icon size={16} />{label}
            </NavLink>)}
          </nav>
          <div className="hidden items-center gap-3 md:flex">
            <select aria-label="Demo user" value={userId || ""} onChange={(e) => setUserId(Number(e.target.value))} className="max-w-40 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600">
              <option value="">Choose account</option>{users.map((user) => <option key={user.id} value={user.id}>{user.name}</option>)}
            </select>
            <Link to="/report" className="rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-brand-700">Report an item</Link>
          </div>
          <button onClick={() => setMobileOpen(!mobileOpen)} className="rounded-lg p-2 text-ink md:hidden" aria-label="Toggle navigation">{mobileOpen ? <X /> : <Menu />}</button>
        </div>
        {mobileOpen && <div className="border-t bg-white p-3 md:hidden">{nav.map(([to, label, Icon]) =>
          <NavLink key={to} onClick={() => setMobileOpen(false)} to={to} className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold text-slate-600"><Icon size={17} />{label}</NavLink>)}
          <Link onClick={() => setMobileOpen(false)} to="/report" className="mt-2 block rounded-lg bg-brand-600 p-3 text-center text-sm font-bold text-white">Report an item</Link>
          <select aria-label="Demo user" value={userId || ""} onChange={(e) => setUserId(Number(e.target.value))} className="mt-3 w-full rounded-lg border p-3 text-sm"><option value="">Choose account</option>{users.map((user) => <option key={user.id} value={user.id}>{user.name}</option>)}</select>
        </div>}
      </header>
      <main className="mx-auto min-h-[calc(100vh-160px)] max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/report" element={<ReportPage onUserChange={setUserId} refreshUsers={refreshUsers} />} />
          <Route path="/browse" element={<BrowsePage />} />
          <Route path="/items/:id" element={<ItemPage />} />
          <Route path="/matches" element={<MatchesPage />} />
          <Route path="/verify/:id" element={<VerifyPage userId={userId} />} />
          <Route path="/notifications" element={<NotificationsPage userId={userId} />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="*" element={<Empty title="That clue is missing" text="The page you're looking for doesn't exist." />} />
        </Routes>
      </main>
      <footer className="border-t border-slate-200 bg-white/70"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-6 text-xs text-slate-400 sm:px-6"><span>Made for campus communities · Keep good things moving.</span><span className="flex items-center gap-1"><ShieldCheck size={14} /> Private details stay private</span></div></footer>
      <Toast toast={toast} />
    </div>
  </ToastContext.Provider>;
}

function HomePage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { api.get("/dashboard/stats").then(({ data }) => setStats(data)).catch(() => {}).finally(() => setLoading(false)); }, []);
  return <div>
    <section className="relative overflow-hidden rounded-[30px] bg-ink px-6 py-12 text-white sm:px-12 sm:py-16">
      <div className="absolute -right-12 -top-20 h-80 w-80 rounded-full bg-brand-600/30 blur-3xl" />
      <div className="absolute bottom-0 right-[15%] h-48 w-48 rounded-full bg-amber-500/10 blur-3xl" />
      <div className="relative grid items-center gap-10 lg:grid-cols-[1.15fr_.85fr]">
        <div><div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-amber-100"><Sparkles size={14} /> Your campus's cleverest lost &amp; found</div>
          <h1 className="max-w-2xl text-4xl font-black leading-[1.08] tracking-tight sm:text-6xl">Lost something?<br /><span className="text-amber-300">We know a detective.</span></h1>
          <p className="mt-5 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">A smarter, kinder way to reunite campus belongings. Share a clue, and our AI detective will connect the dots.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Link to="/report?type=lost" className="flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-extrabold text-ink hover:bg-amber-300">I lost something <ArrowRight size={16} /></Link><Link to="/report?type=found" className="rounded-xl border border-white/25 px-5 py-3 text-sm font-bold text-white hover:bg-white/10">I found something</Link></div>
          <div className="mt-8 flex items-center gap-3 text-xs text-slate-400"><div className="flex -space-x-2">{["A", "M", "N", "Z"].map((x, i) => <span key={x} className={`grid h-7 w-7 place-items-center rounded-full border-2 border-ink text-[10px] font-bold text-white ${["bg-violet-500", "bg-amber-600", "bg-emerald-600", "bg-rose-500"][i]}`}>{x}</span>)}</div><span>Campus people helping campus people</span></div>
        </div>
        <div className="relative mx-auto w-full max-w-sm">
          <div className="absolute -left-7 top-12 z-10 rounded-2xl bg-white p-3.5 text-ink shadow-xl sm:-left-12"><div className="flex items-center gap-2 text-xs font-bold"><span className="grid h-7 w-7 place-items-center rounded-lg bg-emerald-100 text-emerald-700"><Check size={15} /></span>Clue connected!</div><div className="mt-2 h-1.5 w-32 overflow-hidden rounded-full bg-slate-100"><div className="h-full w-[88%] rounded-full bg-emerald-500" /></div></div>
          <div className="rounded-[28px] border border-white/10 bg-white/10 p-4 shadow-2xl backdrop-blur"><div className="rounded-[21px] bg-paper p-5 text-ink">
            <div className="flex items-center justify-between"><span className="text-xs font-bold text-slate-500">MATCH FOUND</span><span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-extrabold text-emerald-700">88% likely</span></div>
            <div className="my-4 grid grid-cols-2 gap-3"><div className="soft-grid grid h-32 place-items-center rounded-xl bg-brand-50 text-brand-600"><BookOpen size={33} /></div><div className="grid h-32 place-items-center rounded-xl bg-amber-50 text-amber-600"><Search size={33} /></div></div>
            <div className="flex items-center justify-between"><div><p className="text-sm font-extrabold">Blue notebook</p><p className="mt-1 text-xs text-slate-500">Library · 2 hours apart</p></div><div className="grid h-9 w-9 place-items-center rounded-full bg-brand-600 text-white"><HeartHandshake size={18} /></div></div>
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-white px-3 py-2.5 text-xs font-semibold text-slate-600"><ShieldCheck size={15} className="text-brand-600" /> Verify ownership, safely</div>
          </div></div>
          <div className="absolute -bottom-5 -right-3 flex items-center gap-2 rounded-xl bg-amber-300 px-3 py-2 text-xs font-extrabold text-ink shadow-lg"><MapPin size={14} /> Right here on campus</div>
        </div>
      </div>
    </section>
    <section className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">{[
      ["Lost reports", stats?.total_lost ?? "—"], ["Found reports", stats?.total_found ?? "—"],
      ["Possible matches", stats?.matches_found ?? "—"], ["Happy reunions", stats?.items_returned ?? "—"],
    ].map(([label, value], i) => <div key={label} className="rounded-2xl border border-slate-100 bg-white p-4 sm:p-5"><p className="text-xs font-semibold text-slate-500">{label}</p><p className={`mt-2 text-2xl font-black ${i === 3 ? "text-emerald-600" : "text-ink"}`}>{loading ? "…" : value}</p></div>)}</section>
    <section className="mt-12"><PageTitle eyebrow="How it works" title="From lost to found, in three clues" />
      <div className="grid gap-4 md:grid-cols-3">{[
        [UploadCloud, "Share your clue", "Tell us what went missing or what you picked up. A photo helps our detective spot the details."],
        [Sparkles, "We connect the dots", "We compare descriptions, categories, campus locations, timing, and optional image similarity."],
        [ShieldCheck, "Verify, then reunite", "Answer private-detail questions before contact details are shared for a safe hand-off."],
      ].map(([Icon, title, copy], i) => <div key={title} className="rounded-2xl bg-white p-6 shadow-card"><span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon size={20} /></span><p className="mt-5 text-xs font-bold text-amber-600">0{i + 1}</p><h3 className="mt-1 font-extrabold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{copy}</p></div>)}</div>
    </section>
    <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-amber-50 p-6"><div><h2 className="font-extrabold">Have a hunch? Browse the board.</h2><p className="mt-1 text-sm text-slate-500">Your missing item might already be waiting for you.</p></div><Link to="/browse" className="flex items-center gap-2 rounded-xl bg-ink px-4 py-3 text-sm font-bold text-white">Browse reports <ArrowRight size={16} /></Link></div>
  </div>;
}

function ReportPage({ onUserChange, refreshUsers }) {
  const [search] = useSearchParams();
  const toast = useToast();
  const navigate = useNavigate();
  const [kind, setKind] = useState(search.get("type") === "found" ? "found" : "lost");
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [matches, setMatches] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", phone: "", title: "", description: "", category: "Phone", location: "", occurred_at: new Date().toISOString().slice(0, 16) });
  const update = (key) => (event) => setForm((old) => ({ ...old, [key]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError(""); setMatches([]);
    try {
      const { data: user } = await api.post("/users", { name: form.name, email: form.email, phone: form.phone });
      onUserChange(user.id); await refreshUsers();
      const payload = new FormData();
      Object.entries({ user_id: user.id, report_type: kind, title: form.title, description: form.description, category: form.category, location: form.location, occurred_at: new Date(form.occurred_at).toISOString() }).forEach(([key, value]) => payload.append(key, value));
      const file = event.currentTarget.elements.image.files[0];
      if (file) payload.append("image", file);
      const { data: item } = await api.post("/items", payload, { headers: { "Content-Type": "multipart/form-data" } });
      const { data: result } = await api.post(`/matches/run/${item.id}`);
      setMatches(result.matches || []);
      toast(`Report submitted. ${result.matches?.length || 0} possible match(es) found.`);
      setForm((old) => ({ ...old, title: "", description: "", location: "" }));
      if (!result.matches?.length) navigate(`/items/${item.id}`);
    } catch (exception) { setError(errorText(exception)); } finally { setBusy(false); }
  };
  const onImage = (event) => { const file = event.target.files[0]; setPreview(file ? URL.createObjectURL(file) : ""); };
  return <div className="mx-auto max-w-4xl">
    <PageTitle eyebrow="Every clue counts" title="Report an item" description="Add the details you remember. A little context can help us connect the dots." />
    <div className="mb-6 flex rounded-xl bg-white p-1 shadow-sm sm:w-fit">{["lost", "found"].map((type) => <button key={type} onClick={() => setKind(type)} className={`flex-1 rounded-lg px-6 py-2.5 text-sm font-bold capitalize sm:flex-none ${kind === type ? "bg-ink text-white" : "text-slate-500"}`}>{type === "lost" ? "I lost it" : "I found it"}</button>)}</div>
    <form onSubmit={submit} className="grid gap-6 rounded-2xl border border-slate-100 bg-white p-5 shadow-card sm:p-8">
      {error && <Notice error>{error}</Notice>}
      <div className="grid gap-5 md:grid-cols-2">
        <label className="cursor-pointer md:row-span-3"><span className="mb-2 block text-sm font-bold">Photo <span className="font-normal text-slate-400">(optional, max 5 MB)</span></span>
          <input name="image" type="file" accept="image/jpeg,image/png,image/webp" onChange={onImage} className="sr-only" />
          <div className="grid min-h-44 place-items-center overflow-hidden rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 text-center hover:border-brand-400">{preview ? <img src={preview} alt="Selected item preview" className="h-52 w-full object-cover" /> : <div className="px-4 py-8"><UploadCloud className="mx-auto text-brand-600" /><p className="mt-2 text-sm font-semibold text-slate-600">Click to upload a photo</p><p className="mt-1 text-xs text-slate-400">JPG, PNG or WEBP</p></div>}</div>
        </label>
        <Field label="Item title" value={form.title} onChange={update("title")} placeholder="e.g. Blue water bottle" required />
        <label><span className="mb-2 block text-sm font-bold">Category</span><select value={form.category} onChange={update("category")} className={inputClass}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
        <label className="md:col-span-2"><span className="mb-2 block text-sm font-bold">Description</span><textarea value={form.description} onChange={update("description")} placeholder="Color, brand, unique marks, contents, or anything else that might help…" rows="4" required minLength="3" maxLength="3000" className={inputClass} /></label>
        <Field label="Where?" value={form.location} onChange={update("location")} placeholder="e.g. Library, second floor" required />
        <Field label={kind === "lost" ? "When did you last have it?" : "When did you find it?"} type="datetime-local" value={form.occurred_at} onChange={update("occurred_at")} required />
      </div>
      <div className="border-t border-slate-100 pt-5"><h2 className="mb-4 text-sm font-extrabold">Your contact details</h2><div className="grid gap-4 sm:grid-cols-3">
        <Field label="Name" value={form.name} onChange={update("name")} placeholder="Your name" required />
        <Field label="Email" type="email" value={form.email} onChange={update("email")} placeholder="you@campus.edu" required />
        <Field label="Phone" type="tel" value={form.phone} onChange={update("phone")} placeholder="Optional" />
      </div><p className="mt-3 text-xs text-slate-400">Your contact details are not shown publicly. They'll only help after a match.</p></div>
      <button disabled={busy} className="flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3.5 font-bold text-white hover:bg-brand-700 disabled:opacity-60">{busy ? "Following the clues…" : <>Submit report <ArrowRight size={17} /></>}</button>
    </form>
    {matches.length > 0 && <section className="mt-8"><PageTitle eyebrow="Detective's early lead" title="Possible matches found" description="A high-confidence match needs verification before anyone is connected." />
      <div className="grid gap-4">{matches.map((match) => <MatchCard key={match.id} match={match} />)}</div>
    </section>}
  </div>;
}

const inputClass = "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-ink outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100";
function Field({ label, type = "text", ...props }) { return <label><span className="mb-2 block text-sm font-bold">{label}</span><input type={type} className={inputClass} {...props} /></label>; }

function BrowsePage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({ q: "", type: "", category: "", status: "" });
  useEffect(() => {
    setLoading(true); setError("");
    api.get("/items", { params: Object.fromEntries(Object.entries(filters).filter(([, value]) => value)) })
      .then(({ data }) => setItems(data)).catch((exception) => setError(errorText(exception))).finally(() => setLoading(false));
  }, [filters]);
  const update = (key) => (event) => setFilters((old) => ({ ...old, [key]: event.target.value }));
  return <div><PageTitle eyebrow="Campus lost & found" title="Browse reports" description="Search the board to see whether someone's already found your clue." />
    <div className="mb-6 grid gap-3 rounded-2xl bg-white p-4 shadow-card sm:grid-cols-2 lg:grid-cols-4">
      <div className="relative"><Search className="absolute left-3 top-3 text-slate-400" size={17} /><input className={`${inputClass} pl-10`} placeholder="Search reports…" value={filters.q} onChange={update("q")} /></div>
      <select aria-label="Report type" className={inputClass} value={filters.type} onChange={update("type")}><option value="">Lost &amp; found</option><option value="lost">Lost items</option><option value="found">Found items</option></select>
      <select aria-label="Category" className={inputClass} value={filters.category} onChange={update("category")}><option value="">All categories</option>{categories.map((cat) => <option key={cat}>{cat}</option>)}</select>
      <select aria-label="Status" className={inputClass} value={filters.status} onChange={update("status")}><option value="">All statuses</option>{["open", "matched", "verification", "resolved"].map((status) => <option key={status}>{status}</option>)}</select>
    </div>
    {error ? <Notice error>{error}</Notice> : loading ? <Loading /> : items.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{items.map((item) => <ItemCard key={item.id} item={item} />)}</div> : <Empty title="No reports match that search" text="Try a different clue or check back later." />}
  </div>;
}

function ItemPage() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [matches, setMatches] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const toast = useToast();
  const load = () => Promise.all([api.get(`/items/${id}`), api.get("/matches")]).then(([a, b]) => {
    setItem(a.data); setMatches(b.data.filter((match) => match.lost_item_id === Number(id) || match.found_item_id === Number(id)));
  }).catch((exception) => setError(errorText(exception)));
  useEffect(() => { load(); }, [id]);
  const run = async () => { setBusy(true); try { await api.post(`/matches/run/${id}`); await load(); toast("The detective has checked for matches."); } catch (exception) { setError(errorText(exception)); } finally { setBusy(false); } };
  if (!item && !error) return <Loading />;
  if (!item) return <Notice error>{error}</Notice>;
  return <div className="mx-auto max-w-5xl"><Link to="/browse" className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-700">← Back to reports</Link>
    <div className="grid gap-6 rounded-2xl bg-white p-5 shadow-card md:grid-cols-[.8fr_1.2fr] md:p-8">
      {item.image_url ? <img src={imageUrl(item.image_url)} alt={item.title} className="max-h-[420px] w-full rounded-xl object-cover" /> : <div className="soft-grid grid min-h-64 place-items-center rounded-xl bg-brand-50 text-brand-500"><Search size={40} /></div>}
      <div><div className="flex gap-2"><Badge status={item.report_type} /><Badge status={item.status} /></div><h1 className="mt-4 text-3xl font-black">{item.title}</h1>
        <p className="mt-4 leading-7 text-slate-600">{item.description}</p><div className="mt-5 space-y-3 text-sm text-slate-500"><p className="flex gap-2"><MapPin size={17} />{item.location} · {item.category}</p><p>Reported {new Date(item.occurred_at).toLocaleString()}</p><p>Posted by {item.owner_name}</p></div>
        <button onClick={run} disabled={busy} className="mt-7 flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 font-bold text-white disabled:opacity-50"><Sparkles size={17} />{busy ? "Checking clues…" : "Run AI match"}</button>
      </div>
    </div>
    {error && <div className="mt-4"><Notice error>{error}</Notice></div>}
    <section className="mt-8"><PageTitle eyebrow="Connected clues" title="Related matches" />{matches.length ? <div className="grid gap-4">{matches.map((match) => <MatchCard key={match.id} match={match} />)}</div> : <Empty title="No matches yet" text="Run the detective to compare this report with other open clues." />}</section>
  </div>;
}

function MatchCard({ match }) {
  const navigate = useNavigate();
  const items = `${match.lost_item.title} ↔ ${match.found_item.title}`;
  return <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
    <div className="flex flex-wrap items-start justify-between gap-4"><div><div className="flex items-center gap-2"><Badge status={match.status} /><span className="text-xs text-slate-400">Match #{match.id}</span></div><h3 className="mt-3 font-extrabold">{items}</h3><p className="mt-1 text-xs text-slate-500">{match.lost_item.location} · {match.found_item.category}</p></div><Confidence score={match.confidence} compact /></div>
    <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">{Object.entries(match.score_breakdown || {}).map(([key, value]) => <div key={key} className="rounded-lg bg-slate-50 px-3 py-2"><p className="text-[10px] capitalize text-slate-400">{key} signal</p><p className="mt-0.5 text-sm font-bold">{Math.round(value)}%</p></div>)}</div>
    {match.status === "verification" && <button onClick={() => navigate(`/verify/${match.id}`)} className="mt-4 flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-bold text-white">Verify ownership <ArrowRight size={15} /></button>}
    {match.status === "suggested" && <p className="mt-4 text-xs text-amber-700">Needs a manual review before ownership verification.</p>}
  </div>;
}

function MatchesPage() {
  const [matches, setMatches] = useState([]);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => { setLoading(true); api.get("/matches", { params: filter ? { status: filter } : {} }).then(({ data }) => setMatches(data)).catch((e) => setError(errorText(e))).finally(() => setLoading(false)); }, [filter]);
  return <div><PageTitle eyebrow="The detective's board" title="Matches" description="Every lead includes the signals behind its confidence score." />
    <div className="mb-6 flex flex-wrap gap-2">{["", "verification", "suggested", "confirmed", "rejected"].map((value) => <button key={value || "all"} onClick={() => setFilter(value)} className={`rounded-full px-4 py-2 text-xs font-bold capitalize ${filter === value ? "bg-ink text-white" : "bg-white text-slate-500"}`}>{value || "All matches"}</button>)}</div>
    {error ? <Notice error>{error}</Notice> : loading ? <Loading /> : matches.length ? <div className="space-y-4">{matches.map((match) => <MatchCard key={match.id} match={match} />)}</div> : <Empty title="No leads to follow yet" text="Report a lost or found item to let the detective get started." />}</div>;
}

function VerifyPage({ userId }) {
  const { id } = useParams();
  const toast = useToast();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState(["", "", ""]);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const loadQuestions = () => api.get(`/verification/${id}/questions`).then(({ data }) => setQuestions(data)).catch((e) => setError(errorText(e)));
  useEffect(() => { loadQuestions(); }, [id]);
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const { data } = await api.post(`/verification/${id}/answer`, { user_id: userId, answers });
      setResult(data);
      if (data.retry_allowed) { toast("One more try—think of the small details."); await loadQuestions(); setAnswers(["", "", ""]); }
      else if (data.passed) toast("Ownership verified. The reports are resolved!");
      else toast("Verification did not pass. Reports are open for new leads.", true);
    } catch (exception) { setError(errorText(exception)); } finally { setBusy(false); }
  };
  if (!userId) return <Notice error>Choose or create your account from the navigation before answering ownership questions.</Notice>;
  return <div className="mx-auto max-w-3xl"><PageTitle eyebrow="Keep it safe" title="Verify ownership" description="Answer the three questions using details only the real owner is likely to know." />
    {error && <div className="mb-4"><Notice error>{error}</Notice></div>}
    {result && !result.retry_allowed ? <div className="rounded-2xl bg-white p-8 text-center shadow-card"><div className={`mx-auto grid h-14 w-14 place-items-center rounded-full ${result.passed ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}><ShieldCheck size={28} /></div><h2 className="mt-4 text-2xl font-black">{result.passed ? "Ownership verified!" : "Not quite this time"}</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">{result.passed ? "The items are marked resolved. Check your notifications to safely connect with the finder." : "The reports have been reopened so the detective can follow other leads."}</p><button onClick={() => navigate("/matches")} className="mt-6 rounded-xl bg-ink px-5 py-3 text-sm font-bold text-white">Back to matches</button></div> :
      questions.length ? <div className="rounded-2xl bg-white p-5 shadow-card sm:p-8"><div className="mb-6 flex items-start gap-3 rounded-xl bg-brand-50 p-4 text-sm leading-6 text-brand-800"><CircleHelp size={20} className="mt-0.5 shrink-0" /><span>These private-detail questions help keep belongings in the right hands. We need at least two correct answers. {result?.retry_allowed && "One retry remains."}</span></div>
        <form onSubmit={submit} className="space-y-5">{questions.map((question, i) => <label key={question.id} className="block rounded-xl border border-slate-100 p-4"><span className="mb-2 block text-sm font-bold"><span className="mr-2 text-brand-600">0{i + 1}</span>{question.question}</span><input value={answers[i]} onChange={(e) => setAnswers(answers.map((value, j) => j === i ? e.target.value : value))} required placeholder="Your answer…" className={inputClass} /></label>)}<button disabled={busy} className="w-full rounded-xl bg-brand-600 px-5 py-3.5 font-bold text-white disabled:opacity-50">{busy ? "Checking answers…" : "Submit answers"}</button></form></div> : <Loading />}
  </div>;
}

function NotificationsPage({ userId }) {
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState("");
  const toast = useToast();
  const load = () => userId && api.get(`/notifications/${userId}`).then(({ data }) => setNotifications(data)).catch((e) => setError(errorText(e)));
  useEffect(() => { load(); }, [userId]);
  const read = async (notification) => { try { await api.post(`/notifications/${notification.id}/read`); await load(); toast("Marked as read."); } catch (e) { setError(errorText(e)); } };
  return <div><PageTitle eyebrow="Your detective inbox" title="Notifications" description="A heads-up whenever a new clue or recovery comes through." />
    {error ? <Notice error>{error}</Notice> : !userId ? <Empty title="Choose a demo account" text="Select your account in the top navigation to see its notifications." /> : notifications.length ? <div className="space-y-3">{notifications.map((notice) => <div key={notice.id} className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-white p-5 ${notice.is_read ? "border-slate-100" : "border-brand-100 shadow-card"}`}><div className="flex items-start gap-3"><span className={`mt-0.5 grid h-9 w-9 place-items-center rounded-xl ${notice.type === "success" ? "bg-emerald-100 text-emerald-700" : "bg-brand-50 text-brand-600"}`}><Bell size={17} /></span><div><div className="flex items-center gap-2"><h3 className="text-sm font-extrabold">{notice.title}</h3>{!notice.is_read && <span className="h-2 w-2 rounded-full bg-brand-500" />}</div><p className="mt-1 text-sm text-slate-500">{notice.message}</p><p className="mt-2 text-xs text-slate-400">{new Date(notice.created_at).toLocaleString()}</p></div></div>{!notice.is_read && <button onClick={() => read(notice)} className="flex items-center gap-1 text-xs font-bold text-brand-700"><Check size={15} /> Mark read</button>}</div>)}</div> : <Empty title="All caught up" text="When a new lead comes in, you'll find it here." />}</div>;
}

function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const load = () => api.get("/dashboard/stats").then(({ data }) => setStats(data)).catch((e) => setError(errorText(e)));
  useEffect(() => { load(); }, []);
  const seed = async () => { setBusy(true); try { await api.post("/seed"); await load(); toast("Demo data loaded. Pick a demo account in the navigation."); } catch (e) { setError(errorText(e)); } finally { setBusy(false); } };
  if (error && !stats) return <Notice error>{error}</Notice>;
  const tiles = [["Lost reports", stats?.total_lost, "bg-rose-50 text-rose-600"], ["Found items", stats?.total_found, "bg-emerald-50 text-emerald-600"], ["Matches found", stats?.matches_found, "bg-brand-50 text-brand-600"], ["Items returned", stats?.items_returned, "bg-amber-50 text-amber-700"]];
  return <div><PageTitle eyebrow="Your campus at a glance" title="Detective dashboard" description="Follow every lead, from first report to happy hand-off." action={<button onClick={seed} disabled={busy} className="flex items-center gap-2 rounded-xl bg-ink px-4 py-3 text-sm font-bold text-white disabled:opacity-50"><Plus size={16} />{busy ? "Loading…" : "Load demo data"}</button>} />
    {error && <div className="mb-4"><Notice error>{error}</Notice></div>}
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{tiles.map(([label, value, tone]) => <div key={label} className="rounded-2xl bg-white p-5 shadow-card"><span className={`inline-flex rounded-lg px-2.5 py-1.5 text-xs font-bold ${tone}`}>{label}</span><p className="mt-4 text-3xl font-black">{value ?? "—"}</p><p className="mt-1 text-xs text-slate-400">Across campus</p></div>)}</div>
    <section className="mt-8 rounded-2xl bg-white p-5 shadow-card sm:p-7"><PageTitle eyebrow="Under the magnifying glass" title="AI Detective Timeline" description="Human-readable clues from each lightweight AI agent." /><Timeline entries={stats?.recent_activity || []} /></section>
    <section className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-100 bg-amber-50 p-5"><div><h2 className="font-extrabold">Want to see the full story?</h2><p className="mt-1 text-sm text-slate-500">Load ready-to-match campus examples in one click.</p></div><button onClick={seed} disabled={busy} className="rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-extrabold text-ink">Load Demo Data</button></section>
  </div>;
}

export default App;
