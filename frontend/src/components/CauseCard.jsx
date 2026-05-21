import { useState } from "react";
import { formatUSD } from "../lib/constants";

const CATEGORY_CONFIG = {
  Temple:    { gradient: "linear-gradient(135deg, #FFF7ED, #FFEDD5)", badge: "#F97316", text: "#7C2D12" },
  Relief:    { gradient: "linear-gradient(135deg, #F0F9FF, #E0F2FE)", badge: "#0284C7", text: "#0C4A6E" },
  Education: { gradient: "linear-gradient(135deg, #FAF5FF, #F3E8FF)", badge: "#9333EA", text: "#581C87" },
};

export default function CauseCard({ cause, onDonate }) {
  const [hover, setHover] = useState(false);
  const cfg = CATEGORY_CONFIG[cause.category] || CATEGORY_CONFIG.Temple;
  const pct = Math.min(100, Math.round((cause.raised / cause.goal) * 100));

  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className="card-brutal"
      style={{
        display: "flex",
        flexDirection: "column",
        cursor: "pointer",
        background: "#FFFDF9",
        borderRadius: "var(--radius-card)",
        transition: "all 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.15)",
        transform: hover ? "translate(-4px, -4px)" : "none",
        boxShadow: hover ? "6px 6px 0 var(--saffron)" : "4px 4px 0 #111827",
      }}
    >
      {/* Visual Header */}
      <div style={{
        height: 150,
        display: "flex", alignItems: "center", justifyContent: "center",
        position: "relative",
        background: cfg.gradient,
        borderBottom: "1.5px solid #111827",
        fontSize: "4.5rem",
        flexShrink: 0,
      }}>
        <span style={{
          display: "inline-block",
          transition: "transform 0.4s var(--ease-spring)",
          transform: hover ? "scale(1.15) rotate(-6deg)" : "scale(1)",
          lineHeight: 1,
        }}>
          {cause.emoji}
        </span>

        {/* Tactical Category badge */}
        <span style={{
          position: "absolute", top: 12, right: 12,
          fontSize: 10, fontWeight: 800,
          letterSpacing: "0.08em", textTransform: "uppercase",
          padding: "4px 10px", borderRadius: 99,
          background: "#111827",
          color: "#FFFDF9",
          border: "1px solid #111827",
          boxShadow: "2px 2px 0 var(--saffron)",
        }}>
          {cause.category}
        </span>
      </div>

      {/* Body details */}
      <div style={{
        padding: "24px",
        display: "flex", flexDirection: "column", flex: 1,
      }}>
        <h3 
          className="font-display"
          style={{
            fontSize: 15, fontWeight: 800,
            color: "#111827", lineHeight: 1.35,
            marginBottom: 8,
            letterSpacing: "-0.01em",
            textTransform: "uppercase"
          }}
        >
          {cause.name}
        </h3>
        
        <p 
          className="font-body"
          style={{
            fontSize: 13, lineHeight: 1.6,
            color: "var(--text-muted)", marginBottom: 18, flex: 1,
            fontWeight: 500
          }}
        >
          {cause.description}
        </p>

        {/* Progress metrics */}
        <div style={{
          display: "flex", justifyContent: "space-between",
          fontSize: 11, fontWeight: 800,
          color: "#9CA3AF", marginBottom: 6,
        }}>
          <span>
            RAISED:{" "}
            <strong style={{ color: "var(--saffron)" }}>{formatUSD(cause.raised)}</strong>
          </span>
          <span style={{ color: "var(--saffron)" }}>{pct}%</span>
        </div>

        <div className="progress-bar-brutal" style={{ marginBottom: 16, height: 7 }}>
          <div className="progress-fill-brutal" style={{ width: `${pct}%` }} />
        </div>

        {/* Goal summary */}
        <div style={{
          display: "flex", justifyContent: "space-between",
          fontSize: 11, fontWeight: 800, color: "#9CA3AF",
          marginBottom: 16,
        }}>
          <span>GOAL: {formatUSD(cause.goal)}</span>
          <span style={{ color: "#111827" }}>{cause.raised < cause.goal
            ? `${formatUSD(cause.goal - cause.raised)} TO GO`
            : "✅ FULLY FUNDED!"}</span>
        </div>

        <button
          className="btn-brutal-primary"
          style={{ width: "100%", justifyContent: "center" }}
          onClick={(e) => {
            e.stopPropagation();
            onDonate(cause);
          }}
          id={`donate-${cause.id}`}
        >
          🙏 Donate Seva
        </button>
      </div>
    </div>
  );
}
