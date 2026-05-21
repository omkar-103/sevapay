import { useState } from "react";
import { CAUSES, CATEGORIES } from "../lib/constants";
import CauseCard from "../components/CauseCard";
import DonationModal from "../components/DonationModal";

const FILTER_LABELS = {
  All:       "🌐 All Causes",
  Temple:    "⛰️ Temples",
  Relief:    "🌊 Disaster Relief",
  Education: "📚 Education",
};

export default function Causes() {
  const [activeFilter, setFilter] = useState("All");
  const [activeCause, setCause]   = useState(null);

  const filtered =
    activeFilter === "All"
      ? CAUSES
      : CAUSES.filter((c) => c.category === activeFilter);

  return (
    <div style={{ width: "100%", background: "transparent", position: "relative" }}>

      {/* ── PAGE HERO ── */}
      <section style={{
        width: "100%",
        borderBottom: "1.5px solid #111827",
        padding: "clamp(6.5rem,14vh,9rem) 0 clamp(2.5rem,5vw,4rem)",
        textAlign: "center",
        position: "relative",
        overflow: "hidden",
      }}>
        {/* Subtle decorative paths */}
        <div style={{ position: "absolute", inset: 0, opacity: 0.8, pointerEvents: "none" }}>
          <svg width="100%" height="100%">
            <path d="M-100,100 C300,300 800,50 1600,200" fill="none" stroke="rgba(249,115,22,0.06)" strokeWidth="1.5" strokeDasharray="6 6" />
          </svg>
        </div>

        <div className="container-md" style={{ position: "relative", zIndex: 1 }}>
          <div className="section-label">✦ Exhibition Gallery ✦</div>

          <h1
            className="font-display"
            style={{
              fontSize: "clamp(2rem, 5.5vw, 3.8rem)",
              fontWeight: 800, color: "#111827",
              lineHeight: 1.08, letterSpacing: "-0.03em",
              marginBottom: 16,
            }}
          >
            Explore <span className="font-editorial italic">seva channels</span>
          </h1>

          <div style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: "center", marginBottom: 16 }}>
            <span style={{ width: 24, height: 1, background: "#111827" }} />
            <span className="spiritual-glyph">ॐ</span>
            <span style={{ width: 24, height: 1, background: "#111827" }} />
          </div>

          <p 
            className="font-body"
            style={{
              fontSize: "clamp(13px, 1.8vw, 15px)",
              color: "var(--text-muted)", fontWeight: 500,
              maxWidth: 480, margin: "0 auto 8px",
              lineHeight: 1.6,
            }}
          >
            Directly connect your wallet and choose verified causes. Your donations are logged permanently on-chain.
          </p>
          <p style={{
            fontSize: 12, color: "var(--saffron)",
            fontWeight: 800, marginTop: 10,
            textTransform: "uppercase", letterSpacing: "0.04em"
          }}>
            🕉️ Prasad delivered directly via the blockchain 🕉️
          </p>
        </div>
      </section>

      {/* ── FILTER + GRID ── */}
      <section style={{
        width: "100%",
        padding: "clamp(2.5rem,5vw,4rem) 0 clamp(4rem,7vw,5rem)",
      }}>
        <div className="container">

          {/* Filter chips */}
          <div style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "0.6rem",
            marginBottom: "3rem",
          }}>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                className={`filter-chip-brutal${activeFilter === cat ? " active" : ""}`}
                onClick={() => setFilter(cat)}
                id={`filter-${cat.toLowerCase()}`}
              >
                {FILTER_LABELS[cat] || cat}
              </button>
            ))}
          </div>

          {/* Result label */}
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            marginBottom: "1.75rem",
            flexWrap: "wrap", gap: "0.5rem",
          }}>
            <p style={{
              fontSize: 11, fontWeight: 800, color: "#111827",
              letterSpacing: "0.04em", textTransform: "uppercase"
            }}>
              {filtered.length} cause{filtered.length !== 1 ? "s" : ""} found
              {activeFilter !== "All" && ` in ${activeFilter}`}
            </p>
            {activeFilter !== "All" && (
              <button
                onClick={() => setFilter("All")}
                style={{
                  fontSize: 11, fontWeight: 800, color: "#111827",
                  background: "var(--saffron-pale)",
                  border: "1.5px solid #111827",
                  boxShadow: "2px 2px 0 #111827",
                  borderRadius: 99, padding: "5px 12px",
                  cursor: "pointer", transition: "all 0.2s",
                  letterSpacing: "0.02em", textTransform: "uppercase"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-1px)";
                  e.currentTarget.style.boxShadow = "3px 3px 0 var(--saffron)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "2px 2px 0 #111827";
                }}
              >
                Clear filter ×
              </button>
            )}
          </div>

          {/* Cards grid */}
          {filtered.length > 0 ? (
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(310px, 1fr))",
              gap: "28px",
            }}>
              {filtered.map((cause) => (
                <CauseCard key={cause.id} cause={cause} onDonate={setCause} />
              ))}
            </div>
          ) : (
            <div 
              className="border-brutal"
              style={{
                textAlign: "center",
                padding: "4rem 20px",
                display: "flex", flexDirection: "column", alignItems: "center",
                background: "#FFFDF9",
                borderRadius: 16,
                maxWidth: 500,
                margin: "0 auto"
              }}
            >
              <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
              <h3 style={{ fontSize: 16, fontWeight: 800, color: "#111827", marginBottom: 8, textTransform: "uppercase" }}>
                No active causes
              </h3>
              <p style={{ fontSize: 13, color: "#6B7280", marginBottom: 20, fontFamily: "'Manrope', sans-serif" }}>
                We currently don't have active projects in this category.
              </p>
              <button
                className="btn-brutal-secondary"
                onClick={() => setFilter("All")}
              >
                Show all channels
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ── INFO BANNER ── */}
      <section style={{
        width: "100%",
        paddingBottom: "clamp(4rem,7vw,5rem)",
      }}>
        <div className="container-md">
          <div 
            className="border-brutal"
            style={{
              borderRadius: 20,
              padding: "24px",
              display: "flex", alignItems: "center",
              flexWrap: "wrap", gap: "20px",
              background: "#FFFDF9",
            }}
          >
            {/* Icon */}
            <div style={{
              width: 56, height: 56, flexShrink: 0,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: "var(--saffron-pale)",
              border: "1.5px solid #111827",
              borderRadius: 12, fontSize: 24,
              boxShadow: "2px 2px 0 #111827"
            }}>
              ⛽
            </div>
            {/* Text */}
            <div style={{ flex: 1, minWidth: 240 }}>
              <h3 style={{
                fontSize: 15, fontWeight: 800,
                color: "#111827", marginBottom: 6, letterSpacing: "-0.01em",
                textTransform: "uppercase"
              }}>
                100% Gasless via Base L2 forwarding
              </h3>
              <p 
                className="font-body"
                style={{ fontSize: 13, color: "var(--text-muted)", lineHeight: 1.6, fontWeight: 500 }}
              >
                Gas fees are completely sponsored by the UGF network. Simply connect your wallet, select amount, and approve the signature.
              </p>
            </div>
            {/* Badge */}
            <div style={{
              padding: "8px 16px", borderRadius: 99,
              background: "#111827",
              color: "#FFFDF9",
              border: "1.5px solid #111827",
              boxShadow: "2px 2px 0 var(--saffron)",
              fontSize: 11, fontWeight: 800,
              flexShrink: 0, whiteSpace: "nowrap",
              textTransform: "uppercase", letterSpacing: "0.04em"
            }}>
              ⚡ Sponsored checkout
            </div>
          </div>
        </div>
      </section>

      {activeCause && (
        <DonationModal cause={activeCause} onClose={() => setCause(null)} />
      )}
    </div>
  );
}
