"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";
import AskWidget from "./AskWidget";

const SECTIONS = {
  notes: { label: "note", hasLink: true, linkLabel: "Google Doc", linkPlaceholder: "https://docs.google.com/document/d/...", contentLabel: "Content (or leave blank if linking a Google Doc)", eyebrow: "Field Notes", title: "Published Notes", desc: "Topic write-ups and summaries — write inline or link a Google Doc for longer material.", empty: "No notes published yet. Add your first set of notes to get started." },
  quizzes: { label: "quiz", hasLink: true, linkLabel: "Google Form", linkPlaceholder: "https://docs.google.com/forms/...", contentLabel: "Description (what it covers, format, etc.)", eyebrow: "Scholar's Challenge", title: "Topic Quizzes", desc: "Short self-check quizzes on a single topic, including linked Google Forms.", empty: "No quizzes yet. Add a topic quiz or link a Google Form." },
  prompts: { label: "prompt", hasLink: true, linkLabel: "Google Doc", linkPlaceholder: "https://docs.google.com/document/d/...", contentLabel: "Prompt text", eyebrow: "Collaborative Writing", title: "Writing Prompts", desc: "Prompts to practice framing, structure, and voice under time pressure.", empty: "No writing prompts yet. Add one to start building the set." },
  motions: { label: "motion", hasLink: true, linkLabel: "Google Doc", linkPlaceholder: "https://docs.google.com/document/d/...", contentLabel: "Notes (case for / against, sources, etc.)", eyebrow: "Team Debate", title: "Debate Motions", desc: "Motions worth drilling — for and against, with room for your own case notes.", empty: "No motions yet. Add a motion worth drilling." },
};

const SECTION_KEYS = Object.keys(SECTIONS);

const ANNIV_CSS = `
.av-strip{background:var(--dark-blue,#0B2545);color:var(--gold-soft,#F3E6C8);text-align:center;padding:9px 16px;font-family:'IBM Plex Mono',monospace;font-size:11px;letter-spacing:.22em;text-transform:uppercase}
.av-strip b{color:#E4C176;font-weight:700}
.av-hero{position:relative;overflow:hidden}
.av-kicker{display:inline-flex;align-items:center;gap:10px;font-family:'IBM Plex Mono',monospace;font-size:11.5px;letter-spacing:.2em;text-transform:uppercase;color:var(--gold-ink,#8A6616);background:rgba(201,162,75,.12);border:1px solid rgba(201,162,75,.45);border-radius:999px;padding:7px 16px;margin-bottom:20px}
.av-kicker span{width:6px;height:6px;border-radius:50%;background:var(--gold,#C9A24B);display:inline-block}
.av-h1 .av-20{color:var(--gold,#C9A24B);font-style:normal}
.av-seal{position:relative;display:flex;flex-direction:column;align-items:center;gap:0}
.av-seal svg{width:100%;max-width:300px;height:auto;filter:drop-shadow(0 18px 40px rgba(11,37,69,.18))}
.av-seal-ring{transform-origin:110px 110px;animation:avSpin 60s linear infinite}
@keyframes avSpin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.av-seal-ring{animation:none}}
.av-canvas{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;opacity:.55}
.av-above{position:relative;z-index:1}
.av-star{color:var(--gold,#C9A24B);font-size:13px;letter-spacing:.5em;display:block;text-align:center;margin:6px 0 0}
.av-card{transition:transform .18s ease,box-shadow .18s ease}
.av-card:hover{transform:translateY(-3px);box-shadow:0 22px 44px -30px rgba(11,37,69,.5)}
.av-ribbon{display:inline-flex;align-items:center;gap:8px;background:var(--gold-soft,#F3E6C8);color:var(--gold-ink,#8A6616);border:1px solid rgba(201,162,75,.5);border-radius:999px;padding:6px 14px;font-family:'IBM Plex Mono',monospace;font-size:11px;letter-spacing:.16em;text-transform:uppercase}
`;

/* Lightweight gold particle field, anniversary edition */
function GoldField() {
  const ref = useRef(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = 0;
    let H = 0;
    let raf = 0;
    const dots = [];
    const mouse = { x: -999, y: -999 };

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth;
      H = cv.clientHeight;
      cv.width = Math.floor(W * dpr);
      cv.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function seed() {
      dots.length = 0;
      const count = Math.min(90, Math.round((W * H) / 26000));
      for (let i = 0; i < count; i += 1) {
        dots.push({
          x: Math.random() * W,
          y: Math.random() * H,
          r: 0.8 + Math.random() * 1.8,
          vx: (Math.random() - 0.5) * 0.18,
          vy: (Math.random() - 0.5) * 0.18,
          a: 0.18 + Math.random() * 0.5,
        });
      }
    }

    function frame() {
      ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < dots.length; i += 1) {
        const d = dots[i];
        d.x += d.vx;
        d.y += d.vy;
        if (d.x < -10) d.x = W + 10;
        if (d.x > W + 10) d.x = -10;
        if (d.y < -10) d.y = H + 10;
        if (d.y > H + 10) d.y = -10;

        const dx = d.x - mouse.x;
        const dy = d.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 130 && dist > 0.001) {
          d.x += (dx / dist) * 0.5;
          d.y += (dy / dist) * 0.5;
        }

        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(201,162,75," + d.a + ")";
        ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    }

    function onMove(e) {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    }

    resize();
    seed();
    window.addEventListener("resize", () => {
      resize();
      seed();
    });
    window.addEventListener("mousemove", onMove);
    if (reduce) {
      frame();
      cancelAnimationFrame(raf);
    } else {
      raf = requestAnimationFrame(frame);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
    };
  }, []);

  return <canvas ref={ref} className="av-canvas" aria-hidden="true" />;
}

function getGoogleDocEmbedUrl(url) {
  if (!url) return null;
  const match = url.match(/docs\.google\.com\/document\/d\/([a-zA-Z0-9_-]+)/);
  if (match) {
    return "https://docs.google.com/document/d/" + match[1] + "/preview";
  }
  return null;
}

export default function HomeClient({ initialData }) {
  const router = useRouter();
  const [isOwner, setIsOwner] = useState(false);
  const [data, setData] = useState(initialData || {});
  const [filters, setFilters] = useState({});
  const [toastMsg, setToastMsg] = useState("");

  const [passOpen, setPassOpen] = useState(false);
  const [passValue, setPassValue] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [formSection, setFormSection] = useState(null);
  const [formFields, setFormFields] = useState({ title: "", topic: "", content: "", link: "" });

  const [viewItem, setViewItem] = useState(null);
  const [viewSection, setViewSection] = useState(null);

  const [savedIds, setSavedIds] = useState([]);
  const [savingKey, setSavingKey] = useState("");

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 4500);
  }, []);

  const loadSection = useCallback(async (section) => {
    const res = await fetch(`/api/data/${section}`);
    const json = await res.json();
    setData((prev) => ({ ...prev, [section]: json.items || [] }));
  }, []);

  useEffect(() => {
    SECTION_KEYS.forEach((s) => {
      setFilters((prev) => ({ ...prev, [s]: "All" }));
    });
    fetch("/api/session")
      .then((r) => r.json())
      .then((j) => setIsOwner(!!j.isOwner))
      .catch(() => {});

    supabase.auth.getSession().then(({ data: s }) => {
      if (!s || !s.session) return;
      supabase
        .from("saved_notes")
        .select("note_id")
        .then(({ data: rows }) => {
          if (rows) setSavedIds(rows.map((r) => r["note_id"]));
        });
    });
  }, []);

  async function toggleSave(e, section, item) {
    e.stopPropagation();
    const { data: s } = await supabase.auth.getSession();
    if (!s || !s.session) {
      showToast("Log in to save items to your vault.");
      setTimeout(() => router.push("/login"), 900);
      return;
    }
    const noteKey = `${section}:${item.id}`;
    if (savingKey === noteKey) return;
    setSavingKey(noteKey);

    if (savedIds.includes(noteKey)) {
      const { error } = await supabase.from("saved_notes").delete().eq("note_id", noteKey);
      if (error) {
        showToast("Could not remove, please try again.");
      } else {
        setSavedIds((ids) => ids.filter((x) => x !== noteKey));
        showToast("Removed from your vault.");
      }
    } else {
      const { error: insertErr } = await supabase.from("saved_notes").insert({
        user_id: s.session.user.id,
        note_id: noteKey,
        title: item.title,
        category: item.topic || "",
        doc_url: item.link || `/#${section}`,
      });
      if (insertErr) {
        showToast("Save failed: " + insertErr["message"]);
      } else {
        setSavedIds((ids) => [...ids, noteKey]);
        showToast("Saved to your vault.");
      }
    }
    setSavingKey("");
  }

  function saveButton(section, item) {
    const noteKey = `${section}:${item.id}`;
    const isSaved = savedIds.includes(noteKey);
    return (
      <button
        type="button"
        onClick={(e) => toggleSave(e, section, item)}
        disabled={savingKey === noteKey}
        aria-pressed={isSaved}
        aria-label={isSaved ? "Remove from your vault" : "Save to your vault"}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          cursor: savingKey === noteKey ? "wait" : "pointer",
          fontFamily: "inherit",
          fontSize: 12.5,
          fontWeight: 600,
          lineHeight: 1,
          padding: "7px 12px",
          borderRadius: 999,
          border: "1px solid var(--gold, #C9A24B)",
          background: isSaved ? "var(--dark-blue, #0B2545)" : "#fff",
          color: isSaved ? "var(--gold-soft, #F3E6C8)" : "var(--dark-blue, #0B2545)",
        }}
      >
        <span aria-hidden="true">{isSaved ? "★" : "☆"}</span>
        {isSaved ? "Saved" : "Save"}
      </button>
    );
  }

  async function handleSignOut() {
    await fetch("/api/logout", { method: "POST" });
    setIsOwner(false);
    showToast("Signed out. Viewing as a visitor.");
  }

  async function handleSignIn() {
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: passValue }),
    });
    setPassOpen(false);
    setPassValue("");
    if (res.ok) {
      setIsOwner(true);
      showToast("Signed in, you can now publish and remove items.");
    } else {
      showToast("Incorrect passcode.");
    }
  }

  function openAddForm(section) {
    if (!isOwner) {
      showToast("Sign in as the owner to publish new items.");
      return;
    }
    setFormSection(section);
    setFormFields({ title: "", topic: "", content: "", link: "" });
    setFormOpen(true);
  }

  async function submitAddForm() {
    const cfg = SECTIONS[formSection];
    const title = formFields.title.trim();
    const topic = formFields.topic.trim();
    if (!title || !topic) {
      showToast("Please add a title and topic.");
      return;
    }
    const res = await fetch(`/api/data/${formSection}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        topic,
        content: formFields.content.trim(),
        link: cfg.hasLink ? formFields.link.trim() : "",
      }),
    });
    setFormOpen(false);
    if (res.ok) {
      showToast("Published to the vault.");
      loadSection(formSection);
    } else {
      const j = await res.json().catch(() => ({}));
      showToast(j.error || "Could not save, please try again.");
    }
  }

  async function deleteItem(section, id) {
    const res = await fetch(`/api/data/${section}/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Removed.");
      loadSection(section);
    } else {
      showToast("Could not remove, please try again.");
    }
  }

  function openView(section, item) {
    setViewSection(section);
    setViewItem(item);
  }

  return (
    <>
      <style>{ANNIV_CSS}</style>
      <GoldField />

      <div className="av-strip">
        20 years of the World Scholar&apos;s Cup <b>·</b> 2006 &ndash; 2026
      </div>

      <div className="av-above">
        <header>
          <div className="nav-inner">
            <a href="#top" className="brand">
              <img src="/alpaca.png" alt="ScholarVault alpaca" style={{ width: 34, height: 34, objectFit: "contain" }} />
              <span className="brand-name">ScholarVault</span>
            </a>
            <nav className="links">
              <a href="/notes">Notes</a>
              <a href="/quizzes">Quizzes</a>
              <a href="/prompts">Writing Prompts</a>
              <a href="/motions">Debate Motions</a>
              <a href="/about">About</a>
              <a href="/myspace">My Vault</a>
              <a
                href="#ask-ai"
                onClick={(e) => {
                  e.preventDefault();
                  window.dispatchEvent(new Event("open-ask-widget"));
                }}
              >
                VaultX
              </a>
            </nav>
            <button
              className={`owner-btn${isOwner ? " on" : ""}`}
              onClick={() => (isOwner ? handleSignOut() : setPassOpen(true))}
            >
              <span>{isOwner ? "Editing as owner" : "Owner sign in"}</span>
            </button>
          </div>
        </header>

        <div className="hero av-hero" id="top">
          <div className="hero-inner">
            <div>
              <p className="av-kicker">
                <span aria-hidden="true" />
                Anniversary edition &middot; 2006 &ndash; 2026
              </p>
              <h1 className="av-h1">
                <span className="av-20">20</span> years of Prepare to Excel,
                <br />
                and your study vault.
              </h1>
              <p className="lede">
                A quiet, distraction-free home for everything you&apos;re preparing: study guides and topic notes,
                Scholar&apos;s Challenge quizzes, Collaborative Writing prompts, and our debate guide of Team Debate motions.
              </p>
              <div style={{ marginBottom: 26 }}>
                <a
                  href={"https" + "://www.buymeacoff" + "ee" + ".com" + "/gatikkhonde"}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    background: "#FFDD00",
                    color: "#0B2545",
                    border: "2px solid var(--dark-blue, #0B2545)",
                    borderRadius: 999,
                    padding: "10px 22px",
                    fontFamily: "inherit",
                    fontSize: 14,
                    fontWeight: 700,
                    textDecoration: "none",
                    boxShadow: "0 6px 18px -6px rgba(11,37,69,.35)",
                  }}
                >
                  <span aria-hidden="true">☕</span>
                  Buy me a shawarma
                </a>
              </div>
              <p className="slogan">Prepare to excel</p>
              <div className="hero-ctas">
                <a href="#notes" className="btn btn-primary">Browse the vault</a>
                <a href="/motions" className="btn btn-ghost">Drill a motion</a>
              </div>
            </div>

            <div className="av-seal">
              <svg viewBox="0 0 220 220" role="img" aria-label="ScholarVault 20th anniversary seal">
                <circle cx="110" cy="110" r="104" fill="var(--dark-blue)" />
                <circle cx="110" cy="110" r="104" fill="none" stroke="var(--gold)" strokeWidth="2.5" />
                <g className="av-seal-ring">
                  <circle cx="110" cy="110" r="93" fill="none" stroke="var(--gold)" strokeWidth="1" strokeDasharray="1 6" />
                </g>
                <image href="/alpaca.png" x="62" y="54" width="96" height="96" preserveAspectRatio="xMidYMid meet" />
                <text x="110" y="176" textAnchor="middle" fill="var(--gold-soft)" fontFamily="IBM Plex Mono, monospace" fontSize="8.5" letterSpacing="1.6">PREPARE TO EXCEL</text>
                <text x="110" y="192" textAnchor="middle" fill="#E4C176" fontFamily="IBM Plex Mono, monospace" fontSize="8.5" letterSpacing="1.6">20 YEARS · 2006-2026</text>
              </svg>
            </div>
          </div>
        </div>

        {SECTION_KEYS.map((key, i) => {
          const cfg = SECTIONS[key];
          const items = data[key] || [];
          const topics = [...new Set(items.map((it) => it.topic))].sort();
          const filter = filters[key] || "All";
          const visible = (filter === "All" ? items : items.filter((it) => it.topic === filter))
            .slice()
            .sort((a, b) => b.createdAt - a.createdAt);

          return (
            <section className={`block${i % 2 === 1 ? " alt" : ""}`} id={key} key={key}>
              <div className="wrap">
                <div className="block-head">
                  <div>
                    <p className="eyebrow">{cfg.eyebrow}</p>
                    <h2>{cfg.title}</h2>
                    <p className="desc">{cfg.desc}</p>
                  </div>
                  <button className="add-btn" onClick={() => openAddForm(key)}>+ Add {cfg.label}</button>
                </div>

                {topics.length > 0 && (
                  <div className="filters">
                    {["All", ...topics].map((t) => (
                      <button
                        key={t}
                        className={`chip${filter === t ? " active" : ""}`}
                        onClick={() => setFilters((prev) => ({ ...prev, [key]: t }))}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                )}

                <div className="grid">
                  {visible.length === 0 ? (
                    <div className="empty-state" style={{ gridColumn: "1/-1" }}>
                      <img src="/alpaca.png" alt="" style={{ width: 44, height: 44, marginBottom: 10, opacity: 0.55 }} />
                      <p>{cfg.empty}</p>
                    </div>
                  ) : (
                    visible.map((item) => (
                      <div className="card av-card" key={item.id} onClick={() => openView(key, item)}>
                        {isOwner && (
                          <button
                            className="del-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteItem(key, item.id);
                            }}
                          >
                            Remove
                          </button>
                        )}
                        <span className="topic-tag">{item.topic}</span>
                        <h3>{item.title}</h3>
                        {item.content && <div className="snippet">{item.content}</div>}
                        {item.link && (
                          <div className="doc-link">↗ Open {cfg.linkLabel || "link"}</div>
                        )}
                        <div className="meta" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                          <span>{new Date(item.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</span>
                          {saveButton(key, item)}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </section>
          );
        })}

        <section className="block alt" id="community" style={{ textAlign: "center", padding: "80px 24px" }}>
          <div className="wrap" style={{ maxWidth: 620, margin: "0 auto" }}>
            <p className="eyebrow" style={{ marginBottom: 12 }}>Community</p>
            <h2 style={{ marginBottom: 14 }}>Join the ScholarVault Community</h2>
            <p className="desc" style={{ marginBottom: 28, maxWidth: 480, marginInline: "auto" }}>
              Connect with other World Scholar&apos;s Cup participants, share resources, debate motions, and prep together.
              Everyone&apos;s welcome.
            </p>
            <a
              href="https://discord.gg/aV5JH5DNrW"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
              style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "14px 32px", fontSize: 16 }}
            >
              Join the Discord
            </a>
            <p className="av-star" aria-hidden="true">✦ ✦ ✦</p>
          </div>
        </section>

        <footer>
          <div className="wrap">
            <img src="/alpaca.png" alt="ScholarVault alpaca" className="footer-alpaca" style={{ width: 36 }} />
            <div className="brand-name" style={{ fontFamily: "'Fraunces',serif", color: "var(--dark-blue)" }}>ScholarVault</div>
            <p>Prepare to excel &middot; a study library for the World Scholar&apos;s Cup</p>
            <p style={{ fontSize: 12, color: "var(--gold-ink, #8A6616)", letterSpacing: ".08em" }}>
              Celebrating 20 years of WSC &middot; 2006 &ndash; 2026
            </p>
            <p style={{ fontSize: 11, opacity: 0.7 }}>
              Alpaca icon by Freepik,{" "}
              <a
                href={"https" + "://flat" + "icon" + ".com"}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "inherit" }}
              >
                flaticon.com
              </a>
            </p>
          </div>
        </footer>
      </div>

      {passOpen && (
        <div className="overlay" onClick={(e) => e.target === e.currentTarget && setPassOpen(false)}>
          <div className="modal" style={{ maxWidth: 360 }}>
            <h3 style={{ marginBottom: 4 }}>Owner sign in</h3>
            <p className="modal-sub">Enter the owner passcode to enable publishing and removing items.</p>
            <div className="field">
              <label>Passcode</label>
              <input
                type="password"
                autoFocus
                value={passValue}
                onChange={(e) => setPassValue(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSignIn()}
              />
            </div>
            <div className="modal-actions">
              <button type="button" className="btn-cancel" onClick={() => setPassOpen(false)}>Cancel</button>
              <button type="button" className="btn-save" onClick={handleSignIn}>Sign in</button>
            </div>
          </div>
        </div>
      )}

      {formOpen && formSection && (
        <div className="overlay" onClick={(e) => e.target === e.currentTarget && setFormOpen(false)}>
          <div className="modal">
            <h3>Add {SECTIONS[formSection].label}</h3>
            <p className="modal-sub">This will be published for anyone visiting the vault.</p>
            <div className="field">
              <label>Title</label>
              <input value={formFields.title} onChange={(e) => setFormFields((f) => ({ ...f, title: e.target.value }))} />
            </div>
            <div className="field">
              <label>Topic</label>
              <input
                value={formFields.topic}
                onChange={(e) => setFormFields((f) => ({ ...f, topic: e.target.value }))}
                list="topic-suggestions"
                placeholder="e.g. Biology, Literature, Special Area"
              />
              <datalist id="topic-suggestions">
                <option value="Literature & Media" />
                <option value="Science & Technology" />
                <option value="History" />
                <option value="Social Studies" />
                <option value="Special Area" />
                <option value="Art & Music" />
                <option value="General" />
              </datalist>
            </div>
            {SECTIONS[formSection].hasLink && (
              <div className="field">
                <label>{SECTIONS[formSection].linkLabel} link</label>
                <input
                  type="url"
                  value={formFields.link}
                  onChange={(e) => setFormFields((f) => ({ ...f, link: e.target.value }))}
                  placeholder={SECTIONS[formSection].linkPlaceholder}
                />
              </div>
            )}
            <div className="field">
              <label>{SECTIONS[formSection].contentLabel}</label>
              <textarea value={formFields.content} onChange={(e) => setFormFields((f) => ({ ...f, content: e.target.value }))} />
            </div>
            <div className="modal-actions">
              <button type="button" className="btn-cancel" onClick={() => setFormOpen(false)}>Cancel</button>
              <button type="button" className="btn-save" onClick={submitAddForm}>Publish</button>
            </div>
          </div>
        </div>
      )}

      {viewItem && (
        <div className="overlay" onClick={(e) => e.target === e.currentTarget && setViewItem(null)}>
          <div className="modal view-modal" style={{ position: "relative", maxWidth: viewItem.link ? 760 : 560 }}>
            <button className="close-x" onClick={() => setViewItem(null)}>&times;</button>
            <span className="topic-tag">{viewItem.topic}</span>
            <h3 style={{ marginBottom: 10 }}>{viewItem.title}</h3>
            <div style={{ marginBottom: 14 }}>{saveButton(viewSection, viewItem)}</div>
            {viewItem.link && !getGoogleDocEmbedUrl(viewItem.link) && (
              <div style={{ marginBottom: 14 }}>
                <a href={viewItem.link} target="_blank" rel="noopener noreferrer" className="btn btn-gold">
                  Open {SECTIONS[viewSection]?.linkLabel || "link"}
                </a>
              </div>
            )}
            {viewItem.link && getGoogleDocEmbedUrl(viewItem.link) && (
              <div className="doc-embed-wrap">
                <iframe
                  src={getGoogleDocEmbedUrl(viewItem.link)}
                  className="doc-embed"
                  allowFullScreen
                  title={viewItem.title}
                />
                <a href={viewItem.link} target="_blank" rel="noopener noreferrer" className="doc-embed-open">
                  Open in new tab ↗
                </a>
              </div>
            )}
            {viewItem.content && (
              <div className="body-text" style={{ marginTop: viewItem.link ? 14 : 0 }}>{viewItem.content}</div>
            )}
          </div>
        </div>
      )}

      <div className={`toast${toastMsg ? " show" : ""}`}>{toastMsg}</div>

      <AskWidget />
    </>
  );
}
