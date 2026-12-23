"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";
import AskWidget from "./AskWidget";

const CSS = `
:root{--bg:#F7F8FC;--panel:#fff;--navy:#0B2545;--ink:#0B2545;--mute:#5A6781;--line:#E1E5EE;--gold:#C9A24B;--gold-ink:#8A6616;--gold-soft:#FBF3DF;--tag:#E7EEFA;--tag-ink:#23508F;--btn:#0B2545;--btn-ink:#fff;--dot:201,162,75;
box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#07162B;--panel:#0E2342;--ink:#F3EBD7;--mute:#A9B5CB;--line:#213A62;--gold:#E3C275;--gold-ink:#E3C275;--gold-soft:#1B2C47;--tag:#1A3560;--tag-ink:#BBD0F5;--btn:#E3C275;--btn-ink:#07162B;--dot:227,194,117}}
:root[data-theme="dark"]{--bg:#07162B;--panel:#0E2342;--ink:#F3EBD7;--mute:#A9B5CB;--line:#213A62;--gold:#E3C275;--gold-ink:#E3C275;--gold-soft:#1B2C47;--tag:#1A3560;--tag-ink:#BBD0F5;--btn:#E3C275;--btn-ink:#07162B;--dot:227,194,117}
html{scroll-behavior:smooth;scroll-padding-top:calc(90px + env(safe-area-inset-top,0px))}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:400 16px/1.6 Inter,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
body::before{content:"";position:fixed;inset:0 0 auto;height:env(safe-area-inset-top,0px);background:var(--panel);z-index:30}
#bg{position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none}
.wrap{max-width:1180px;margin:0 auto;padding:0 28px;position:relative;z-index:1}
a{color:inherit;text-decoration:none}
button{font:inherit;color:inherit;cursor:pointer}
:focus-visible{outline:2px solid var(--gold);outline-offset:3px}
.ribbon{position:relative;z-index:2;background:var(--navy);color:#F3E3B5;text-align:center;font:400 12px/1 "Space Mono",monospace;letter-spacing:.14em;padding:9px 12px}
header{position:sticky;top:env(safe-area-inset-top,0px);z-index:20;background:color-mix(in srgb,var(--panel) 88%,transparent);backdrop-filter:blur(10px);border-bottom:1px solid var(--line)}
header .wrap{display:flex;align-items:center;gap:28px;height:72px}
.logo{display:flex;align-items:center;gap:10px;font:700 25px Fraunces,Georgia,serif}
.logo svg{width:40px;height:40px}
nav{display:flex;gap:24px;margin-left:auto;font-weight:500;color:var(--mute)}
nav a{position:relative;padding:4px 0}
nav a:hover{color:var(--ink)}
nav a::after{content:"";position:absolute;left:0;right:100%;bottom:-2px;height:2px;background:var(--gold);transition:right .25s}
nav a:hover::after{right:0}
.owner{border:1px solid var(--line);background:var(--panel);border-radius:8px;padding:8px 16px;font-weight:500}
.owner:hover{border-color:var(--gold)}
.hero{display:grid;grid-template-columns:1.2fr .8fr;gap:40px;align-items:center;min-height:calc(100vh - 140px);padding:56px 0}
.eyebrow{font:700 12px "Space Mono",monospace;letter-spacing:.2em;color:var(--gold-ink);text-transform:uppercase;margin:0 0 14px}
h1{font:800 clamp(38px,5.6vw,68px)/1.05 Fraunces,Georgia,serif;margin:0 0 22px;letter-spacing:-.02em}
h1 em{font-style:normal;background:linear-gradient(100deg,#B8892B,#E8CB82 45%,#B8892B);-webkit-background-clip:text;background-clip:text;color:transparent}
.lead{font-size:19px;color:var(--mute);max-width:34em;margin:0 0 26px}
.motto{font:italic 500 20px Fraunces,Georgia,serif;color:var(--gold-ink);display:flex;align-items:center;gap:12px;margin-bottom:26px}
.motto::before,.motto::after{content:"";width:34px;height:1px;background:var(--gold)}
.btn{display:inline-flex;align-items:center;gap:10px;background:var(--btn);color:var(--btn-ink);border:0;border-radius:10px;padding:15px 26px;font-weight:600;transition:transform .15s,box-shadow .15s}
.btn:hover{transform:translateY(-2px);box-shadow:0 8px 22px rgba(201,162,75,.4)}
.ghost{margin-left:10px;background:none;color:var(--ink);border:1px solid var(--gold)}
.seal{display:grid;place-items:center;perspective:900px}
.seal svg{width:min(100%,430px);transition:transform .12s;filter:drop-shadow(0 24px 40px rgba(11,37,69,.28))}
.ring{transform-origin:200px 200px;animation:spin 60s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
section{padding:72px 0;border-top:1px solid var(--line)}
.head{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;margin-bottom:26px;flex-wrap:wrap}
h2{font:700 clamp(30px,4vw,44px)/1.1 Fraunces,Georgia,serif;margin:0 0 8px}
.head p{color:var(--mute);margin:0;max-width:34em}
.add{background:var(--gold-soft);border:1.5px dashed var(--gold);color:var(--gold-ink);border-radius:10px;padding:12px 20px;font-weight:600}
.add:hover{background:var(--gold);color:#07162B}
.chips{display:flex;gap:10px;margin-bottom:24px}
.chip{border:1px solid var(--line);background:var(--panel);border-radius:99px;padding:8px 20px;font-weight:500}
.chip[aria-pressed=true]{background:var(--btn);color:var(--btn-ink);border-color:var(--btn)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(310px,1fr));gap:22px}
.card{background:var(--panel);border:1px solid var(--line);border-radius:18px;padding:22px;display:flex;flex-direction:column;gap:10px;position:relative;overflow:hidden;transition:transform .2s,border-color .2s,box-shadow .2s}
.card::before{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:linear-gradient(var(--gold),transparent)}
.card:hover{transform:translateY(-4px);border-color:var(--gold);box-shadow:0 14px 30px rgba(11,37,69,.12)}
.tag{align-self:flex-start;background:var(--tag);color:var(--tag-ink);font:700 11px "Space Mono",monospace;letter-spacing:.12em;text-transform:uppercase;padding:5px 10px;border-radius:6px}
.card h3{font:700 21px/1.25 Fraunces,Georgia,serif;margin:0}
.card p{margin:0;color:var(--mute);font-size:15px}
.open{color:var(--gold-ink);font-weight:600;font-size:14px}
.open:hover{text-decoration:underline}
.foot{margin-top:auto;padding-top:10px;display:flex;justify-content:space-between;align-items:center;color:var(--mute);font-size:14px}
.save{display:flex;align-items:center;gap:6px;border:1px solid var(--gold);background:none;border-radius:99px;padding:6px 14px;font-weight:600;font-size:14px;transition:background .15s}
.save:hover{background:var(--gold-soft)}
.save[aria-pressed=true]{background:var(--gold);color:#07162B}
.comm{text-align:center;background:linear-gradient(180deg,transparent,var(--gold-soft))}
.comm p{margin:0 auto 26px;max-width:36em;color:var(--mute);font-size:18px}
footer{text-align:center;padding:48px 0 60px;color:var(--mute);font-size:14px;border-top:1px solid var(--line);background:var(--panel);position:relative;z-index:1}
footer b{display:block;font:700 20px Fraunces,Georgia,serif;color:var(--ink);margin:6px 0}
.chat{position:fixed;right:24px;bottom:calc(24px + env(safe-area-inset-bottom,0px));width:56px;height:56px;border-radius:50%;border:0;background:var(--navy);color:#fff;z-index:25;box-shadow:0 8px 20px rgba(0,0,0,.25)}
.toast{position:fixed;left:50%;bottom:calc(28px + env(safe-area-inset-bottom,0px));transform:translate(-50%,20px);background:var(--navy);color:#fff;padding:13px 24px;border-radius:10px;font-weight:500;opacity:0;pointer-events:none;transition:all .25s;z-index:40;border:1px solid var(--gold)}
.toast.on{opacity:1;transform:translate(-50%,0)}
@media (max-width:860px){.hero{grid-template-columns:1fr;min-height:0;text-align:left}.seal{order:-1;max-width:300px}nav{display:none}.owner{margin-left:auto}.wrap{padding:0 18px}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
.theme{width:40px;height:40px;flex:none;border-radius:50%;border:1px solid var(--line);background:var(--panel);font-size:18px}
.theme:hover{border-color:var(--gold)}
@media (max-width:480px){header .wrap{gap:8px}.logo{font-size:19px;gap:6px}.logo svg{width:32px;height:32px}.owner{padding:6px 10px;font-size:13px}}

.overlay{position:fixed;inset:0;background:rgba(11,37,69,.55);backdrop-filter:blur(4px);z-index:60;display:flex;align-items:center;justify-content:center;padding:20px;overflow-y:auto}
.modal{position:relative;background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:14px;padding:26px;width:100%;max-width:440px;box-shadow:0 30px 70px -30px rgba(11,37,69,.55);max-height:88vh;overflow-y:auto}
.modal.wide{max-width:720px}
.modal h3{font-family:Fraunces,Georgia,serif;font-size:24px;margin:0 0 6px}
.modal-sub{color:var(--mute);font-size:14px;margin:0 0 16px}
.modal input,.modal textarea{width:100%;margin-bottom:10px;padding:11px 14px;border:1px solid var(--line);border-radius:9px;background:var(--bg);color:var(--ink);font:inherit;font-size:14.5px}
.modal input:focus,.modal textarea:focus{outline:2px solid var(--gold);outline-offset:1px}
.modal-actions{display:flex;gap:10px;justify-content:flex-end;margin-top:16px}
.close-x{position:absolute;top:12px;right:14px;border:0;background:transparent;font-size:24px;line-height:1;color:var(--mute);cursor:pointer}
.card{cursor:pointer}

html,body{background:var(--bg)}
main{background:transparent}
ins.adsbygoogle{background:transparent !important}
ins.adsbygoogle[data-ad-status="unfilled"]{display:none !important}
.adsbygoogle,.adsbygoogle iframe{background:transparent !important}
img,svg image{background:transparent}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .adsbygoogle{filter:none}}

/* ---- Neutralize leaks from the legacy light-only global stylesheet ---- */
.hero{background:transparent;border-bottom:0;overflow:visible}
.hero h1{font-size:clamp(38px,5.6vw,68px);line-height:1.05;margin-bottom:22px}
h1,h2,h3{color:var(--ink)}
.chip{color:var(--ink);font-size:14px}
.modal .modal-sub{color:var(--mute);font-size:14px;margin-bottom:16px}
.modal-actions .btn{border:1px solid transparent}
.modal-actions .btn.ghost{border-color:var(--gold)}
.toast{font-size:14px}
`;

const META = {
  notes: { eb: "Field notes", t: "Published Notes", d: "Topic write-ups and summaries, write inline or link a Google Doc for longer material.", add: "Add note", linkLabel: "Google Doc" },
  quizzes: { eb: "Scholar\u2019s Challenge", t: "Topic Quizzes", d: "Short self-check quizzes on a single topic, including linked Google Forms.", add: "Add quiz", linkLabel: "Google Form" },
  prompts: { eb: "Collaborative writing", t: "Writing Prompts", d: "Prompts to practice framing, structure, and voice under time pressure.", add: "Add prompt", linkLabel: "Google Doc" },
  motions: { eb: "Team debate", t: "Debate Motions", d: "Motions worth drilling, for and against, with room for your own case notes.", add: "Add motion", linkLabel: "Google Doc" },
};

const SECTION_KEYS = Object.keys(META);

const NAV = [
  { href: "/notes", label: "Notes" },
  { href: "/quizzes", label: "Quizzes" },
  { href: "/prompts", label: "Writing Prompts" },
  { href: "/motions", label: "Debate Motions" },
  { href: "/about", label: "About" },
  { href: "/myspace", label: "My Vault", id: "mv" },
  { href: "#vaultx", label: "VaultX", vaultx: true },
];

function getGoogleDocEmbedUrl(url) {
  if (!url) return null;
  const match = url.match(/docs\.google\.com\/document\/d\/([a-zA-Z0-9_-]+)/);
  return match ? "https://docs.google.com/document/d/" + match[1] + "/preview" : null;
}

function Llama() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <defs>
        <image id="llama" width="100" height="100" href="/alpaca.png" />
      </defs>
    </svg>
  );
}

export default function HomeClient({ initialData }) {
  const router = useRouter();
  const [isOwner, setIsOwner] = useState(false);
  const [data, setData] = useState(initialData || {});
  const [filters, setFilters] = useState({});
  const [toastMsg, setToastMsg] = useState("");
  const [savedIds, setSavedIds] = useState([]);
  const [savingKey, setSavingKey] = useState("");
  const [viewItem, setViewItem] = useState(null);
  const [viewSection, setViewSection] = useState(null);
  const [passOpen, setPassOpen] = useState(false);
  const [passValue, setPassValue] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [formSection, setFormSection] = useState(null);
  const [formFields, setFormFields] = useState({ title: "", topic: "", content: "", link: "" });
  const [theme, setTheme] = useState("");

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    window.clearTimeout(window.__svToast);
    window.__svToast = window.setTimeout(() => setToastMsg(""), 2400);
  }, []);

  const loadSection = useCallback(async (section) => {
    const res = await fetch(`/api/data/${section}`);
    const json = await res.json();
    setData((prev) => ({ ...prev, [section]: json.items || [] }));
  }, []);

  useEffect(() => {
    SECTION_KEYS.forEach((s) => setFilters((prev) => ({ ...prev, [s]: "All" })));
    fetch("/api/session").then((r) => r.json()).then((j) => setIsOwner(!!j.isOwner)).catch(() => {});
    supabase.auth.getSession().then(({ data: s }) => {
      if (!s || !s.session) return;
      supabase.from("saved_notes").select("note_id").then(({ data: rows }) => {
        if (rows) setSavedIds(rows.map((r) => r.note_id));
      });
    });
    try {
      const stored = localStorage.getItem("sv20-theme");
      if (stored) {
        document.documentElement.dataset.theme = stored;
        setTheme(stored);
      }
    } catch (e) {}
  }, []);

  /* gold particle field */
  useEffect(() => {
    const cv = document.getElementById("bg");
    if (!cv || !cv.getContext) return;
    const cx = cv.getContext("2d");
    let W = 0, H = 0, raf = 0, P = [];
    const m = { x: -999, y: -999 };
    const reduce = window.matchMedia("(prefers-reduced-motion:reduce)").matches;

    const color = () => {
      const v = getComputedStyle(document.documentElement).getPropertyValue("--dot").trim();
      return v || "201,162,75";
    };
    const size = () => {
      const d = window.devicePixelRatio || 1;
      W = window.innerWidth; H = window.innerHeight;
      cv.width = W * d; cv.height = H * d;
      cx.setTransform(d, 0, 0, d, 0, 0);
      const n = Math.min(90, Math.round((W * H) / 16000));
      P = [];
      for (let i = 0; i < n; i++) {
        P.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25, r: Math.random() * 1.6 + .8 });
      }
    };
    const step = () => {
      const c = color();
      cx.clearRect(0, 0, W, H);
      for (let i = 0; i < P.length; i++) {
        const a = P[i];
        if (!reduce) {
          const dx = a.x - m.x, dy = a.y - m.y, dd = Math.hypot(dx, dy);
          if (dd < 140 && dd > 0) { a.vx += (dx / dd) * .05; a.vy += (dy / dd) * .05; }
          a.vx *= .99; a.vy *= .99;
          a.x += a.vx; a.y += a.vy;
          if (a.x < 0) a.x = W; if (a.x > W) a.x = 0;
          if (a.y < 0) a.y = H; if (a.y > H) a.y = 0;
        }
        cx.beginPath();
        cx.fillStyle = "rgba(" + c + ",.55)";
        cx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        cx.fill();
      }
      raf = requestAnimationFrame(step);
    };
    const onMove = (e) => { m.x = e.clientX; m.y = e.clientY; };
    size();
    step();
    window.addEventListener("resize", size);
    window.addEventListener("pointermove", onMove);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  /* seal tilt */
  useEffect(() => {
    const wrap = document.getElementById("seal");
    if (!wrap) return;
    const svg = wrap.querySelector("svg");
    const move = (e) => {
      const r = wrap.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5;
      const y = (e.clientY - r.top) / r.height - .5;
      svg.style.transform = "rotateY(" + x * 18 + "deg) rotateX(" + -y * 18 + "deg)";
    };
    const leave = () => { svg.style.transform = ""; };
    wrap.addEventListener("pointermove", move);
    wrap.addEventListener("pointerleave", leave);
    return () => {
      wrap.removeEventListener("pointermove", move);
      wrap.removeEventListener("pointerleave", leave);
    };
  }, []);

  function toggleTheme() {
    const next = (document.documentElement.dataset.theme || (window.matchMedia("(prefers-color-scheme:dark)").matches ? "dark" : "light")) === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    setTheme(next);
    try { localStorage.setItem("sv20-theme", next); } catch (e) {}
  }

  async function toggleSave(e, section, item) {
    e.stopPropagation();
    const { data: s } = await supabase.auth.getSession();
    if (!s || !s.session) {
      showToast("Log in to save items to your vault.");
      window.setTimeout(() => router.push("/login"), 900);
      return;
    }
    const key = `${section}:${item.id}`;
    if (savingKey === key) return;
    setSavingKey(key);
    if (savedIds.includes(key)) {
      const { error } = await supabase.from("saved_notes").delete().eq("note_id", key);
      if (error) showToast("Could not remove, please try again.");
      else { setSavedIds((ids) => ids.filter((x) => x !== key)); showToast("Removed from your vault."); }
    } else {
      const { error: insertErr } = await supabase.from("saved_notes").insert({
        user_id: s.session.user.id, note_id: key, title: item.title,
        category: item.topic || "", doc_url: item.link || `/#${section}`,
      });
      if (insertErr) showToast("Save failed: " + insertErr["message"]);
      else { setSavedIds((ids) => [...ids, key]); showToast("Saved to your vault."); }
    }
    setSavingKey("");
  }

  async function handleSignIn() {
    const res = await fetch("/api/login", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: passValue }),
    });
    setPassOpen(false);
    setPassValue("");
    if (res.ok) { setIsOwner(true); showToast("Signed in, you can now publish and remove items."); }
    else showToast("Incorrect passcode.");
  }

  async function handleSignOut() {
    await fetch("/api/logout", { method: "POST" });
    setIsOwner(false);
    showToast("Signed out. Viewing as a visitor.");
  }

  function openAddForm(section) {
    if (!isOwner) { showToast("Sign in as the owner to publish new items."); return; }
    setFormSection(section);
    setFormFields({ title: "", topic: "", content: "", link: "" });
    setFormOpen(true);
  }

  async function submitAddForm() {
    const title = formFields.title.trim();
    const topic = formFields.topic.trim();
    if (!title || !topic) { showToast("Please add a title and topic."); return; }
    const res = await fetch(`/api/data/${formSection}`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, topic, content: formFields.content.trim(), link: formFields.link.trim() }),
    });
    setFormOpen(false);
    if (res.ok) { showToast("Published to the vault."); loadSection(formSection); }
    else showToast("Could not save, please try again.");
  }

  async function deleteItem(e, section, id) {
    e.stopPropagation();
    const res = await fetch(`/api/data/${section}/${id}`, { method: "DELETE" });
    if (res.ok) { showToast("Removed."); loadSection(section); }
    else showToast("Could not remove, please try again.");
  }

  function openView(section, item) {
    setViewSection(section);
    setViewItem(item);
  }

  const savedCount = savedIds.length;

  return (
    <>
      <style>{CSS}</style>
      <canvas id="bg" aria-hidden="true" />
      <div className="ribbon">20 YEARS OF THE WORLD SCHOLAR&rsquo;S CUP &middot; 2006 &ndash; 2026</div>

      <header>
        <div className="wrap">
          <a className="logo" href="#top" aria-label="ScholarVault home">
            <svg viewBox="0 0 100 100" aria-hidden="true"><use href="#llama" /></svg>
            ScholarVault
          </a>
          <nav aria-label="Main">
            {NAV.map((l) =>
              l.vaultx ? (
                <a key={l.label} href="#vaultx" onClick={(e) => { e.preventDefault(); window.dispatchEvent(new Event("open-ask-widget")); }}>
                  {l.label}
                </a>
              ) : (
                <a key={l.label} href={l.href} id={l.id}>
                  {l.label}{l.id === "mv" && savedCount ? ` (${savedCount})` : ""}
                </a>
              )
            )}
          </nav>
          <button className="owner" onClick={() => (isOwner ? handleSignOut() : setPassOpen(true))}>
            {isOwner ? "Editing as owner" : "Owner sign in"}
          </button>
          <button className="theme" type="button" onClick={toggleTheme} aria-label="Switch theme">
            {theme === "dark" ? "\u2600\uFE0F" : "\u{1F319}"}
          </button>
        </div>
      </header>

      <Llama />

      <main id="top">
        <div className="wrap hero">
          <div>
            <p className="eyebrow">Twenty years of WSC &middot; the free study guide for teams</p>
            <h1>Your WSC study guide and debate guide, <em>in one vault.</em></h1>
            <p className="lead">A quiet, distraction-free home for everything you&rsquo;re preparing: study guides and topic notes, Scholar&rsquo;s Challenge quizzes, Collaborative Writing prompts, and our debate guide of Team Debate motions.</p>
            <a
              className="btn"
              href={"https" + "://www.buymeacoff" + "ee" + ".com" + "/gatikkhonde"}
              target="_blank"
              rel="noopener noreferrer"
              style={{ background: "#FFDD00", color: "#0B2545", borderColor: "#0B2545", marginBottom: 18 }}
            >
              <span aria-hidden="true">{"\u2615"}</span> Buy me a shawarma
            </a>
            <div className="motto">Prepare to excel</div>
            <a className="btn" href="/notes">Browse the vault</a>
            <a className="btn ghost" href="/motions">Drill a motion</a>
          </div>
          <div className="seal" id="seal">
            <svg viewBox="0 0 400 400" role="img" aria-label="ScholarVault 20th anniversary seal">
              <defs>
                <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#F3DB96" />
                  <stop offset=".5" stopColor="#C9A24B" />
                  <stop offset="1" stopColor="#8F6A1C" />
                </linearGradient>
                <path id="arc" d="M200 200 m-158 0 a158 158 0 1 1 316 0 a158 158 0 1 1 -316 0" />
              </defs>
              <circle cx="200" cy="200" r="190" fill="url(#g)" />
              <circle cx="200" cy="200" r="178" fill="#0B2545" />
              <circle cx="200" cy="200" r="120" fill="none" stroke="#C9A24B" strokeWidth="1.5" strokeDasharray="2 7" strokeLinecap="round" />
              <g className="ring">
                <text fontFamily="Space Mono,monospace" fontSize="17" fontWeight="700" letterSpacing="7" fill="#E8CB82">
                  <textPath href="#arc">PREPARE TO EXCEL {"\u2726"} 20 YEARS OF WSC {"\u2726"} 2006{"\u2013"}2026 {"\u2726"} </textPath>
                </text>
              </g>
              <g transform="translate(112 112) scale(1.76)"><use href="#llama" /></g>
              <circle cx="318" cy="318" r="46" fill="url(#g)" stroke="#0B2545" strokeWidth="5" />
              <text x="318" y="334" textAnchor="middle" fontFamily="Fraunces,Georgia,serif" fontWeight="800" fontSize="46" fill="#0B2545">20</text>
            </svg>
          </div>
        </div>

        {SECTION_KEYS.map((key) => {
          const meta = META[key];
          const items = data[key] || [];
          const topics = [...new Set(items.map((it) => it.topic).filter(Boolean))].sort();
          const filter = filters[key] || "All";
          const visible = (filter === "All" ? items : items.filter((it) => it.topic === filter))
            .slice()
            .sort((a, b) => b.createdAt - a.createdAt);

          return (
            <section id={key} key={key}>
              <div className="wrap">
                <div className="head">
                  <div>
                    <p className="eyebrow">{meta.eb}</p>
                    <h2>{meta.t}</h2>
                    <p>{meta.d}</p>
                  </div>
                  <button className="add" onClick={() => openAddForm(key)}>+ {meta.add}</button>
                </div>

                <div className="chips">
                  {["All", ...topics].map((t) => (
                    <button
                      key={t}
                      className="chip"
                      aria-pressed={filter === t}
                      onClick={() => setFilters((prev) => ({ ...prev, [key]: t }))}
                    >
                      {t}
                    </button>
                  ))}
                </div>

                <div className="grid">
                  {visible.length === 0 ? (
                    <p style={{ color: "var(--mute)", gridColumn: "1/-1" }}>Nothing published here yet. Check back soon.</p>
                  ) : (
                    visible.map((item) => {
                      const noteKey = `${key}:${item.id}`;
                      const isSaved = savedIds.includes(noteKey);
                      return (
                        <article className="card" key={item.id} onClick={() => openView(key, item)}>
                          <span className="tag">{item.topic || "General"}</span>
                          <h3>{item.title}</h3>
                          {item.content ? <p>{item.content}</p> : null}
                          {item.link ? (
                            <span className="open">{"\u2197"} Open {meta.linkLabel}</span>
                          ) : null}
                          <div className="foot">
                            <span>{new Date(item.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</span>
                            <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                              {isOwner && (
                                <button className="save" onClick={(e) => deleteItem(e, key, item.id)}>Remove</button>
                              )}
                              <button
                                className="save"
                                aria-pressed={isSaved}
                                disabled={savingKey === noteKey}
                                onClick={(e) => toggleSave(e, key, item)}
                              >
                                {isSaved ? "\u2605 Saved" : "\u2606 Save"}
                              </button>
                            </span>
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              </div>
            </section>
          );
        })}

        <section className="comm" id="about">
          <div className="wrap">
            <p className="eyebrow">Community</p>
            <h2>Join the ScholarVault Community</h2>
            <p>Connect with other World Scholar&rsquo;s Cup participants, share resources, debate motions, and prep together. Everyone&rsquo;s welcome.</p>
            <a className="btn" href="https://discord.gg/aV5JH5DNrW" target="_blank" rel="noopener noreferrer">Join the Discord</a>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap">
          <svg viewBox="0 0 100 100" width="46" height="46" aria-hidden="true"><use href="#llama" /></svg>
          <b>ScholarVault</b>
          Prepare to excel &middot; a study library for the World Scholar&rsquo;s Cup
          <br />
          Celebrating 20 years of WSC &middot; Alpaca icon by Freepik
        </div>
      </footer>

      <button className="chat" aria-label="Open chat" onClick={() => window.dispatchEvent(new Event("open-ask-widget"))}>
        <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 3C6.5 3 2 6.6 2 11c0 2.2 1.1 4.2 3 5.6V21l4.1-2.3c.9.2 1.9.3 2.9.3 5.5 0 10-3.6 10-8s-4.5-8-10-8z" />
        </svg>
      </button>

      <div className={"toast" + (toastMsg ? " on" : "")} role="status">{toastMsg}</div>

      {passOpen && (
        <div className="overlay" onClick={(e) => e.target === e.currentTarget && setPassOpen(false)}>
          <div className="modal">
            <h3>Owner sign in</h3>
            <p className="modal-sub">Enter the owner passcode to enable publishing and removing items.</p>
            <input
              type="password"
              autoFocus
              value={passValue}
              onChange={(e) => setPassValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSignIn()}
              placeholder="Passcode"
            />
            <div className="modal-actions">
              <button className="btn ghost" onClick={() => setPassOpen(false)}>Cancel</button>
              <button className="btn" onClick={handleSignIn}>Sign in</button>
            </div>
          </div>
        </div>
      )}

      {formOpen && formSection && (
        <div className="overlay" onClick={(e) => e.target === e.currentTarget && setFormOpen(false)}>
          <div className="modal">
            <h3>Add {META[formSection].add.replace("Add ", "")}</h3>
            <p className="modal-sub">This will be published for anyone visiting the vault.</p>
            <input value={formFields.title} onChange={(e) => setFormFields((f) => ({ ...f, title: e.target.value }))} placeholder="Title" />
            <input value={formFields.topic} onChange={(e) => setFormFields((f) => ({ ...f, topic: e.target.value }))} placeholder="Topic (e.g. History, Science, General)" />
            <input value={formFields.link} onChange={(e) => setFormFields((f) => ({ ...f, link: e.target.value }))} placeholder={META[formSection].linkLabel + " link (optional)"} />
            <textarea value={formFields.content} onChange={(e) => setFormFields((f) => ({ ...f, content: e.target.value }))} placeholder="Content or description" rows={5} />
            <div className="modal-actions">
              <button className="btn ghost" onClick={() => setFormOpen(false)}>Cancel</button>
              <button className="btn" onClick={submitAddForm}>Publish</button>
            </div>
          </div>
        </div>
      )}

      {viewItem && (
        <div className="overlay" onClick={(e) => e.target === e.currentTarget && setViewItem(null)}>
          <div className="modal wide">
            <button className="close-x" onClick={() => setViewItem(null)}>{"\u00D7"}</button>
            <span className="tag">{viewItem.topic || "General"}</span>
            <h3 style={{ marginTop: 10 }}>{viewItem.title}</h3>
            {viewItem.link && !getGoogleDocEmbedUrl(viewItem.link) && (
              <p style={{ marginTop: 12 }}>
                <a className="open" href={viewItem.link} target="_blank" rel="noopener noreferrer">
                  {"\u2197"} Open {META[viewSection] ? META[viewSection].linkLabel : "link"}
                </a>
              </p>
            )}
            {viewItem.link && getGoogleDocEmbedUrl(viewItem.link) && (
              <div style={{ marginTop: 14 }}>
                <iframe
                  src={getGoogleDocEmbedUrl(viewItem.link)}
                  style={{ width: "100%", height: 420, border: "1px solid var(--line)", borderRadius: 8 }}
                  allowFullScreen
                  title={viewItem.title}
                />
                <p style={{ marginTop: 10 }}>
                  <a className="open" href={viewItem.link} target="_blank" rel="noopener noreferrer">Open in new tab {"\u2197"}</a>
                </p>
              </div>
            )}
            {viewItem.content && (
              <p style={{ marginTop: 14, color: "var(--ink)", whiteSpace: "pre-wrap" }}>{viewItem.content}</p>
            )}
            <div className="modal-actions">
              <button className="btn ghost" onClick={() => setViewItem(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      <AskWidget />
    </>
  );
}
