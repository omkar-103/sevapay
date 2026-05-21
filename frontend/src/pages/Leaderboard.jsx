import { useEffect, useState } from "react";
import { usePublicClient } from "wagmi";
import { SEVA_CERTIFICATE_ABI, CONTRACT_ADDRESS } from "../lib/contract";
import { formatUSD, truncateAddress } from "../lib/constants";

const MEDAL_CONFIG = [
  { emoji: "🥇", label: "Gold",   color: "var(--gold)",   bg: "#FFFDF0", shadow: "6px 6px 0px var(--gold)" },
  { emoji: "🥈", label: "Silver", color: "var(--text-light)", bg: "#F9FAFB", shadow: "6px 6px 0px var(--ink)" },
  { emoji: "🥉", label: "Bronze", color: "#C084FC",       bg: "#FAF5FF", shadow: "6px 6px 0px #C084FC" },
];

/* ── Top-3 Podium Card Redesign ── */
function PodiumCard({ rank, entry }) {
  const [hover, setHover] = useState(false);
  const cfg   = MEDAL_CONFIG[rank - 1];
  const isTop = rank === 1;

  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className="podium-card-wrapper"
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: isTop ? "2.5rem 1.5rem 2.25rem" : "2rem 1.25rem 1.75rem",
        borderRadius: "20px",
        background: cfg.bg,
        border: "2px solid var(--ink)",
        boxShadow: hover
          ? "8px 8px 0px var(--saffron)"
          : cfg.shadow,
        transform: hover
          ? "translateY(-6px)"
          : isTop ? "scale(1.02)" : "scale(1)",
        transition: "all 0.3s var(--ease-spring)",
        position: "relative",
        marginTop: isTop ? 0 : "1.25rem",
        flex: 1,
        minWidth: 0,
      }}
    >
      {isTop && (
        <div style={{
          position: "absolute",
          top: -12,
          left: "50%",
          transform: "translateX(-50%)",
          background: "var(--saffron)",
          color: "var(--cream)",
          fontSize: 9,
          fontWeight: 900,
          letterSpacing: "0.15em",
          textTransform: "uppercase",
          padding: "4px 14px",
          borderRadius: "99px",
          border: "1.5px solid var(--ink)",
          boxShadow: "2px 2px 0 var(--ink)",
          whiteSpace: "nowrap",
        }}>
          Param Donor 🙏
        </div>
      )}

      {/* Ribbon Banner */}
      <div style={{
        fontSize: isTop ? 44 : 36,
        marginBottom: 10,
        filter: "drop-shadow(2px 2px 0 var(--ink))"
      }}>
        {cfg.emoji}
      </div>

      {/* Rank Indicator */}
      <div
        className="font-display"
        style={{
          width: isTop ? 56 : 48,
          height: isTop ? 56 : 48,
          borderRadius: "50%",
          background: "var(--cream)",
          border: "2px solid var(--ink)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: isTop ? 20 : 16,
          fontWeight: 900,
          color: "var(--ink)",
          marginBottom: 12,
          boxShadow: "2px 2px 0 var(--ink)",
        }}
      >
        #{rank}
      </div>

      {/* Donor Address */}
      <div
        className="font-display"
        style={{
          fontSize: 12,
          fontWeight: 800,
          color: "var(--ink)",
          marginBottom: 2,
          maxWidth: "100%",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
          padding: "4px 12px",
          border: "1px solid var(--ink)",
          borderRadius: "8px",
          background: "var(--cream)",
        }}
      >
        {truncateAddress(entry.donor)}
      </div>

      {/* Donation Count */}
      <div className="font-body-med" style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 12 }}>
        {entry.count} Act{entry.count !== 1 ? "s" : ""} of Seva
      </div>

      {/* Total Amount */}
      <div
        className="font-display"
        style={{
          fontSize: isTop ? 22 : 18,
          fontWeight: 900,
          color: "var(--saffron)",
          letterSpacing: "-0.01em",
        }}
      >
        {formatUSD(entry.amount)}
      </div>
      <div className="font-display" style={{ fontSize: 8, color: "var(--text-light)", marginTop: 2, letterSpacing: "0.05em", textTransform: "uppercase" }}>
        Total Seva
      </div>
    </div>
  );
}

/* ── Ranked List Row Redesign ── */
function LeaderRow({ rank, entry }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "1.25rem",
        padding: "1rem 1.5rem",
        borderRadius: "16px",
        background: "var(--cream-warm)",
        border: "1.5px solid var(--ink)",
        boxShadow: "3px 3px 0 var(--ink)",
        marginBottom: 12,
        transition: "all 0.2s var(--ease-editorial)",
        cursor: "default",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = "var(--saffron)";
        e.currentTarget.style.transform = "translateX(4px)";
        e.currentTarget.style.boxShadow = "4px 4px 0 var(--ink)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "var(--ink)";
        e.currentTarget.style.transform = "translateX(0)";
        e.currentTarget.style.boxShadow = "3px 3px 0 var(--ink)";
      }}
    >
      {/* Rank badge */}
      <div
        className="font-display"
        style={{
          width: 32,
          height: 32,
          borderRadius: "8px",
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "var(--cream)",
          border: "1.5px solid var(--ink)",
          fontSize: 12,
          fontWeight: 800,
          color: "var(--ink)",
          boxShadow: "1.5px 1.5px 0 var(--ink)",
        }}
      >
        {rank}
      </div>

      {/* Address & count info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          className="font-display"
          style={{
            fontSize: 13,
            fontWeight: 800,
            color: "var(--ink)",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {truncateAddress(entry.donor)}
        </div>
        <div className="font-body" style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>
          {entry.count} donation{entry.count !== 1 ? "s" : ""} · Verified on Base Sepolia
        </div>
      </div>

      {/* Total Seva */}
      <div style={{ textAlign: "right", flexShrink: 0 }}>
        <div className="font-display" style={{ fontSize: 14, fontWeight: 900, color: "var(--saffron)" }}>
          {formatUSD(entry.amount)}
        </div>
        <div className="font-display" style={{ fontSize: 8, color: "var(--text-light)", letterSpacing: "0.05em", textTransform: "uppercase", marginTop: 2 }}>
          Seva Value
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   LEADERBOARD PAGE MAIN COMPONENT
   ═══════════════════════════════════════════════════════════════ */
export default function Leaderboard() {
  const publicClient              = usePublicClient();
  const [leaders, setLeaders]     = useState([]);
  const [loading, setLoading]     = useState(false);
  const [totalEvents, setTotal]   = useState(0);

  useEffect(() => {
    if (!publicClient || CONTRACT_ADDRESS === "0x0000000000000000000000000000000000000000") {
      // Demo mode
      const stored = JSON.parse(localStorage.getItem("mock_certs") || "[]");
      const map = {};
      stored.forEach((s) => {
        const addr = s.cert.donor;
        const amt  = Number(s.cert.amountUSD);
        if (!map[addr]) map[addr] = { donor: addr, amount: 0, count: 0 };
        map[addr].amount += amt;
        map[addr].count  += 1;
      });

      const seedData = [
        { donor: "0xAbCd1234567890AbCd1234567890AbCd12345678", amount: 7500, count: 5 },
        { donor: "0x9876Fedc9876FeD99876FeD99876Fedc9876FeD998765432", amount: 5000, count: 3 },
        { donor: "0x1111222233334444555566667777888899990000", amount: 3200, count: 2 },
        { donor: "0xAaBbCcDdEeFf00112233445566778899AaBbCcDd", amount: 2100, count: 2 },
        { donor: "0xDeAdBeEf00000000DeAdBeEf00000000DeAdBeEf", amount: 1000, count: 1 },
      ];
      seedData.forEach(s => { if (!map[s.donor]) map[s.donor] = s; });

      const sorted = Object.values(map).sort((a, b) => b.amount - a.amount);
      setLeaders(sorted.slice(0, 20));
      setTotal(seedData.reduce((a, c) => a + c.count, 0) + stored.length);
      return;
    }

    setLoading(true);
    const load = async () => {
      try {
        const logs = await publicClient.getLogs({
          address: CONTRACT_ADDRESS,
          event: {
            type: "event", name: "DonationMade",
            inputs: [
              { type: "address", name: "donor",     indexed: true  },
              { type: "string",  name: "causeName", indexed: false },
              { type: "uint256", name: "amountUSD", indexed: false },
              { type: "uint256", name: "tokenId",   indexed: true  },
            ],
          },
          fromBlock: 0n,
        });
        setTotal(logs.length);
        const map = {};
        logs.forEach((log) => {
          const addr   = log.args.donor;
          const amount = Number(log.args.amountUSD);
          if (!map[addr]) map[addr] = { donor: addr, amount: 0, count: 0 };
          map[addr].amount += amount;
          map[addr].count  += 1;
        });
        setLeaders(Object.values(map).sort((a, b) => b.amount - a.amount).slice(0, 20));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [publicClient]);

  const top3 = leaders.slice(0, 3);
  const rest  = leaders.slice(3);

  return (
    <div style={{ width: "100%", background: "var(--cream)" }}>
      {/* Page-Scoped Responsive Styling */}
      <style>{`
        @media (max-width: 768px) {
          .podium-container {
            grid-template-columns: 1fr !important;
            gap: 1.5rem !important;
          }
          .podium-card-wrapper {
            margin-top: 0 !important;
            transform: none !important;
          }
        }
      `}</style>

      {/* ── HERO ─────────────────────────────────────────────────── */}
      <section
        className="editorial-canvas"
        style={{
          width: "100%",
          borderBottom: "2px solid var(--ink)",
          padding: "clamp(6.5rem, 12vh, 8.5rem) 0 clamp(3rem, 5vw, 4.5rem)",
          textAlign: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Graph Grid */}
        <div className="editorial-grid" />

        {/* Absolute Saffron Aura */}
        <div style={{
          position: "absolute",
          top: -120,
          right: "10%",
          width: 320,
          height: 320,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(249,115,22,0.08) 0%, transparent 70%)",
          pointerEvents: "none"
        }} />

        <div className="container" style={{ position: "relative", zIndex: 1 }}>
          <div style={{ fontSize: 52, marginBottom: 12, filter: "drop-shadow(2px 2px 0 var(--ink))" }}>🏆</div>
          <div className="section-label" style={{ margin: "0 auto 20px" }}>
            Hall of Fame · Seva Tracker
          </div>
          
          <h1
            className="font-display"
            style={{
              fontSize: "clamp(2rem, 5vw, 3.4rem)",
              fontWeight: 800,
              color: "var(--ink)",
              lineHeight: 1.1,
              letterSpacing: "-0.02em",
              marginBottom: 16,
            }}
          >
            Top Seva <span className="font-editorial">Generosity Leaders</span>
          </h1>

          <p
            className="font-body-med"
            style={{
              fontSize: 14,
              color: "var(--text-muted)",
              maxWidth: 580,
              margin: "0 auto",
              lineHeight: 1.6,
            }}
          >
            Every block brings more light. Track the most dedicated Seva patrons on Base Sepolia. {" "}
            {totalEvents > 0 && (
              <span className="text-highlight-orange" style={{ fontWeight: 800, fontSize: 13, textTransform: "uppercase", letterSpacing: "0.02em" }}>
                {totalEvents} donations verified on-chain
              </span>
            )}
          </p>
        </div>
      </section>

      {/* ── CONTENT ──────────────────────────────────────────────── */}
      <section
        className="editorial-canvas"
        style={{
          width: "100%",
          padding: "clamp(3rem, 6vw, 4.5rem) 0 clamp(4rem, 8vw, 6rem)",
          position: "relative",
        }}
      >
        <div className="editorial-grid" />
        <div className="container-md" style={{ position: "relative", zIndex: 1 }}>

          {/* Loading */}
          {loading && (
            <div style={{ textAlign: "center", padding: "5rem 0" }}>
              <div className="diya-glow-brutal" style={{ fontSize: 56, display: "inline-block" }}>🪔</div>
              <p className="font-display" style={{ marginTop: 18, fontSize: 13, fontWeight: 800, color: "var(--ink)" }}>
                Syncing with Base Sepolia Ledger...
              </p>
            </div>
          )}

          {/* Empty */}
          {!loading && leaders.length === 0 && (
            <div style={{ textAlign: "center", padding: "5rem 0" }}>
              <div style={{ fontSize: 60, opacity: 0.3, marginBottom: 20 }}>🙏</div>
              <p className="font-display" style={{ fontSize: 14, fontWeight: 800, color: "var(--text-light)" }}>
                No acts of Seva recorded yet. Be the first to start!
              </p>
            </div>
          )}

          {/* Top 3 Podium */}
          {!loading && top3.length >= 3 && (
            <div style={{ marginBottom: "4rem" }}>
              <p
                className="font-display"
                style={{
                  textAlign: "center",
                  fontSize: 10,
                  fontWeight: 800,
                  letterSpacing: "0.18em",
                  textTransform: "uppercase",
                  color: "var(--text-light)",
                  marginBottom: "2rem",
                }}
              >
                ✦ Peak Patronage ✦
              </p>

              <div
                className="podium-container"
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1.12fr 1fr",
                  gap: "1.5rem",
                  alignItems: "flex-end",
                }}
              >
                {/* Asymmetric Swiss pedestal order: 2nd, 1st, 3rd */}
                <PodiumCard rank={2} entry={top3[1]} />
                <PodiumCard rank={1} entry={top3[0]} />
                <PodiumCard rank={3} entry={top3[2]} />
              </div>
            </div>
          )}

          {/* Full List Rankings */}
          {!loading && rest.length > 0 && (
            <div style={{ maxWidth: 760, margin: "0 auto" }}>
              <div style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                marginBottom: "2rem",
              }}>
                <span
                  className="font-display"
                  style={{
                    fontSize: 11,
                    fontWeight: 800,
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    color: "var(--text-muted)",
                  }}
                >
                  Exhibition Patrons Directory
                </span>
                <div style={{ flex: 1, height: 2, borderBottom: "2px dashed var(--ink)" }} />
              </div>

              {rest.map((entry, i) => (
                <LeaderRow key={entry.donor} rank={i + 4} entry={entry} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
