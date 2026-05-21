import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { usePublicClient } from "wagmi";
import { CAUSES, formatUSD } from "../lib/constants";
import { SEVA_CERTIFICATE_ABI, CONTRACT_ADDRESS } from "../lib/contract";
import CauseCard from "../components/CauseCard";
import DonationModal from "../components/DonationModal";

/* ════════════════════════════════════════════════════════════════
   DATA
   ════════════════════════════════════════════════════════════════ */
const STATS = [
  { label: "Total Donated",     value: "₹2.4L+", icon: "💰", sub: "Across all causes" },
  { label: "Seva Certificates", value: "847+",   icon: "📜", sub: "NFTs minted on-chain" },
  { label: "Causes Supported",  value: "5",       icon: "🙏", sub: "Verified campaigns" },
  { label: "Seva Donors",       value: "312+",   icon: "🇮🇳", sub: "And growing fast" },
];

const HOW_STEPS = [
  {
    num: "01",
    icon: "🔗",
    title: "Connect Wallet",
    desc: "Link MetaMask, Coinbase, or any WalletConnect app instantly without fees.",
  },
  {
    num: "02",
    icon: "🙏",
    title: "Select Cause",
    desc: "Pick verified temple, disaster, or girl child education funds starting from $1.",
  },
  {
    num: "03",
    icon: "⚡",
    title: "Gasless Checkout",
    desc: "Sign to donate with zero gas. Instantly receive your permanent Seva NFT certificate.",
  },
];

const PARTNER_BADGES = [
  { label: "Base Sepolia L2", icon: "⚡" },
  { label: "UGF Gasless",  icon: "⛽" },
  { label: "RainbowKit",   icon: "🌈" },
  { label: "ERC-721 NFT",  icon: "🖼️" },
  { label: "Base Network", icon: "⛓️" },
];

/* ════════════════════════════════════════════════════════════════
   HERO — TACTILE EDITORIAL FLOATING WIDGETS
   ════════════════════════════════════════════════════════════════ */

/* Yellow sticky-note widget */
function NoteCard({ isFloating = true }) {
  return (
    <div style={{
      position: isFloating ? "absolute" : "relative",
      top: isFloating ? "clamp(100px, 15vh, 140px)" : "auto",
      left: isFloating ? "clamp(20px, 3.5vw, 60px)" : "auto",
      width: isFloating ? "clamp(190px, 18vw, 230px)" : "100%",
      background: "#FFFBF0",
      borderRadius: 16,
      padding: "16px 20px",
      border: "1.5px solid #111827",
      boxShadow: "3px 3px 0 #111827",
      transform: isFloating ? "rotate(-4deg)" : "none",
      animation: isFloating ? "floatCard 4.8s ease-in-out infinite alternate" : "none",
      zIndex: 3,
      pointerEvents: "none",
    }}>
      <div style={{ fontSize: 18, marginBottom: 8 }}>✍️</div>
      <p style={{ fontSize: 11, fontWeight: 700, color: "#111827", lineHeight: 1.5, fontFamily: "'Manrope', sans-serif" }}>
        "Every small act of seva creates ripples of hope across our community."
      </p>
    </div>
  );
}

/* Monthly Giving status widget */
function MonthlyCard({ isFloating = true }) {
  return (
    <div style={{
      position: isFloating ? "absolute" : "relative",
      top: isFloating ? "clamp(90px, 13vh, 120px)" : "auto",
      right: isFloating ? "clamp(20px, 3.5vw, 60px)" : "auto",
      width: isFloating ? "clamp(190px, 18vw, 230px)" : "100%",
      background: "#FFFDF9",
      borderRadius: 16,
      padding: "16px 18px",
      border: "1.5px solid #111827",
      boxShadow: "3px 3px 0 var(--saffron)",
      transform: isFloating ? "rotate(3deg)" : "none",
      animation: isFloating ? "floatCardRev 4.5s ease-in-out infinite alternate" : "none",
      zIndex: 3,
      pointerEvents: "none",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
        <div style={{
          width: 30, height: 30, borderRadius: 8,
          background: "#111827",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 14,
        }}>📅</div>
        <div>
          <div style={{ fontSize: 11, fontWeight: 800, color: "#111827" }}>Monthly Seva</div>
          <div style={{ fontSize: 9, color: "#6B7280" }}>Auto-covers</div>
        </div>
      </div>
      <p style={{ fontSize: 11, color: "#4B5563", lineHeight: 1.45, fontFamily: "'Manrope', sans-serif" }}>
        Gas-free auto renew mode enabled for active donors.
      </p>
      <div style={{
        marginTop: 10, padding: "5px 8px", borderRadius: 8,
        background: "rgba(249,115,22,0.08)",
        fontSize: 10, fontWeight: 800, color: "var(--saffron)",
        textAlign: "center",
        border: "1px dashed rgba(249,115,22,0.3)"
      }}>
        ✨ 312 Active Donors
      </div>
    </div>
  );
}

/* Campaign tracking widget */
function CampaignCard({ isFloating = true }) {
  return (
    <div style={{
      position: isFloating ? "absolute" : "relative",
      bottom: isFloating ? "clamp(100px, 15vh, 140px)" : "auto",
      left: isFloating ? "clamp(20px, 3.5vw, 60px)" : "auto",
      width: isFloating ? "clamp(200px, 19vw, 240px)" : "100%",
      background: "#FFFDF9",
      borderRadius: 16,
      padding: "16px 18px",
      border: "1.5px solid #111827",
      boxShadow: "3px 3px 0 #111827",
      transform: isFloating ? "rotate(3deg)" : "none",
      animation: isFloating ? "floatCard 5.5s ease-in-out 0.4s infinite alternate" : "none",
      zIndex: 3,
      pointerEvents: "none",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
        <div style={{ fontSize: 20 }}>⛩️</div>
        <div>
          <div style={{ fontSize: 11, fontWeight: 800, color: "#111827" }}>Kedarnath Seva</div>
          <div style={{ fontSize: 9, color: "#6B7280" }}>Temple Restoration</div>
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
        <span style={{ fontSize: 10, fontWeight: 800, color: "var(--saffron)" }}>₹2,04,000 Raised</span>
        <span style={{ fontSize: 10, fontWeight: 800, color: "#111827" }}>68%</span>
      </div>
      <div className="progress-bar-brutal" style={{ height: 6 }}>
        <div className="progress-fill-brutal" style={{ width: "68%" }} />
      </div>
      <p style={{ fontSize: 9, color: "#9CA3AF", marginTop: 6 }}>Target: ₹3,00,000</p>
    </div>
  );
}

/* Blockchain partner integration widget */
function PartnersCard({ isFloating = true }) {
  return (
    <div style={{
      position: isFloating ? "absolute" : "relative",
      bottom: isFloating ? "clamp(100px, 15vh, 140px)" : "auto",
      right: isFloating ? "clamp(20px, 3.5vw, 60px)" : "auto",
      width: isFloating ? "clamp(180px, 18vw, 220px)" : "100%",
      background: "#FFFDF9",
      borderRadius: 16,
      padding: "16px",
      border: "1.5px solid #111827",
      boxShadow: "3px 3px 0 var(--saffron)",
      transform: isFloating ? "rotate(-3deg)" : "none",
      animation: isFloating ? "floatCardRev 5.2s ease-in-out 0.8s infinite alternate" : "none",
      zIndex: 3,
      pointerEvents: "none",
    }}>
      <div style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: "#9CA3AF", marginBottom: 10 }}>
        TECHNICAL CORE
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {[
          { icon: "⛓️", label: "Base Sepolia L2" },
          { icon: "⛽", label: "UGF Gasless Protocol" },
          { icon: "🔐", label: "Secure Multi-sign" },
        ].map((p) => (
          <div key={p.label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 12 }}>{p.icon}</span>
            <span style={{ fontSize: 10, fontWeight: 700, color: "#111827" }}>{p.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* Technical grid mandala */
function MandalaRing({ size = 420 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 420 420" aria-hidden="true" style={{ opacity: 0.14 }}>
      <circle cx="210" cy="210" r="200" fill="none" stroke="#111827" strokeWidth="1" strokeDasharray="3 3" />
      <circle cx="210" cy="210" r="170" fill="none" stroke="#111827" strokeWidth="0.8" />
      <circle cx="210" cy="210" r="140" fill="none" stroke="#F97316" strokeWidth="1.2" strokeDasharray="5 5" />
      <circle cx="210" cy="210" r="100" fill="none" stroke="#111827" strokeWidth="0.5" />
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i * 45 * Math.PI) / 180;
        return <line key={i}
          x1={210 + 100 * Math.cos(a)} y1={210 + 100 * Math.sin(a)}
          x2={210 + 200 * Math.cos(a)} y2={210 + 200 * Math.sin(a)}
          stroke="#111827" strokeWidth="0.8" strokeOpacity="0.4" />;
      })}
      <circle cx="210" cy="210" r="5" fill="#F97316" />
    </svg>
  );
}

/* ════════════════════════════════════════════════════════════════
   MAIN LANDING COMPONENT
   ════════════════════════════════════════════════════════════════ */
export default function Landing() {
  const [activeCause, setActiveCause] = useState(null);
  const [totalSupply, setTotalSupply] = useState(null);
  const [visible, setVisible]         = useState(false);
  const publicClient = usePublicClient();

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 80);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!publicClient || CONTRACT_ADDRESS === "0x0000000000000000000000000000000000000000") return;
    publicClient
      .readContract({ address: CONTRACT_ADDRESS, abi: SEVA_CERTIFICATE_ABI, functionName: "totalSupply" })
      .then(v => setTotalSupply(Number(v)))
      .catch(() => {});
  }, [publicClient]);

  const featured = CAUSES.slice(0, 3);

  return (
    <div style={{ width: "100%", overflowX: "hidden" }}>

      {/* ══════════════════════════════════════════════════════════
          HERO
      ══════════════════════════════════════════════════════════ */}
      <section style={{
        position: "relative",
        width: "100%",
        minHeight: "100vh",
        display: "flex", alignItems: "center", justifyContent: "center",
        overflow: "hidden",
        padding: "100px 0 60px",
      }}>
        {/* Abstract connector lines background */}
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 1, opacity: 0.85 }}>
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" style={{ position: "absolute", top: 0, left: 0 }}>
            {/* Dashed background curves */}
            <path d="M-100,200 C300,50 800,450 1600,100" fill="none" stroke="rgba(249,115,22,0.12)" strokeWidth="1.5" strokeDasharray="8 8" />
            <path d="M-50,600 C500,400 600,100 1500,500" fill="none" stroke="rgba(17,24,37,0.06)" strokeWidth="1.5" strokeDasharray="5 5" />
            <circle cx="70%" cy="30%" r="180" fill="none" stroke="rgba(249,115,22,0.05)" strokeWidth="1" />
            <circle cx="20%" cy="75%" r="120" fill="none" stroke="rgba(17,24,37,0.04)" strokeWidth="1" />
          </svg>
        </div>

        {/* Technical mandala circle */}
        <div style={{
          position: "absolute", top: "50%", left: "50%",
          transform: "translate(-50%, -50%)",
          zIndex: 0,
          animation: "spinTechnical 80s linear infinite",
          pointerEvents: "none",
        }}>
          <MandalaRing size={580} />
        </div>

        {/* ── Desktop Floating widgets ── */}
        <div className="hidden lg:block">
          <NoteCard />
          <MonthlyCard />
          <CampaignCard />
          <PartnersCard />
        </div>

        {/* ── Hero Center container ── */}
        <div 
          className="container"
          style={{
            position: "relative", zIndex: 2,
            display: "flex", flexDirection: "column", alignItems: "center",
            opacity:    visible ? 1 : 0,
            transform:  visible ? "translateY(0)" : "translateY(20px)",
            transition: "opacity 0.8s var(--ease-editorial), transform 0.8s var(--ease-editorial)",
          }}
        >
          <div style={{ maxWidth: 740, width: "100%", textAlign: "center" }}>
            
            {/* Header Badge */}
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 8,
              padding: "6px 14px", borderRadius: 99, marginBottom: 28,
              background: "#FFFDF9",
              border: "1.5px solid #111827",
              boxShadow: "2px 2px 0 #111827",
              fontSize: 10, fontWeight: 800, letterSpacing: "0.1em",
              color: "#111827", textTransform: "uppercase",
            }}>
              <span style={{
                width: 7, height: 7, borderRadius: "50%",
                background: "#22c55e", display: "inline-block",
                animation: "livePulseBrutal 1.5s infinite alternate",
              }} />
              Live on Base L2 · Gasless Philanthropy
            </div>

            {/* Giant Title */}
            <h1
              className="font-display"
              style={{
                fontSize: "clamp(2rem, 5.2vw, 3.8rem)",
                fontWeight: 800,
                lineHeight: 1.08,
                letterSpacing: "-0.03em",
                color: "#111827",
                marginBottom: 20,
              }}
            >
              Give with intent, <br />
              <span className="font-editorial text-highlight-orange italic">
                spread seva
              </span>
              <br />
              permanently on-chain
            </h1>

            {/* Structured Sanskrit character/symbol separator */}
            <div style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: "center", marginBottom: 20 }}>
              <span style={{ width: 32, height: 1, background: "#111827" }} />
              <span className="spiritual-glyph">ॐ</span>
              <span style={{ width: 32, height: 1, background: "#111827" }} />
            </div>

            {/* Readable Description */}
            <p 
              className="font-body"
              style={{
                fontSize: "clamp(13px, 1.6vw, 15px)",
                color: "var(--text-muted)",
                maxWidth: 480,
                margin: "0 auto 12px",
                lineHeight: 1.7,
                fontWeight: 500
              }}
            >
              Directly support verified temples, critical disaster relief, and girls' education funds with zero gas fees. Your karma is secured forever.
            </p>
            <p style={{
              fontSize: 10, color: "var(--saffron)",
              fontWeight: 800, marginBottom: 36, letterSpacing: "0.06em",
              textTransform: "uppercase"
            }}>
              🪔 Temples · Relief · Child Education 🪔
            </p>

            {/* Actions */}
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center", marginBottom: 40 }}>
              <Link to="/causes" className="btn-brutal-primary">
                🙏 Explore Causes
              </Link>
              <Link to="/my-seva" className="btn-brutal-secondary">
                📜 My Certificates
              </Link>
            </div>

            {/* Total supply metric */}
            {totalSupply !== null && (
              <div style={{
                display: "inline-flex", alignItems: "center", gap: 8,
                padding: "8px 18px", borderRadius: 99,
                background: "#FFFDF9",
                border: "1.5px solid #111827",
                boxShadow: "2px 2px 0 var(--saffron)",
                fontSize: 12, fontWeight: 800, color: "#111827",
              }}>
                🎉 <span style={{ color: "var(--saffron)" }}>{totalSupply}</span> Seva Certificates minted to date
              </div>
            )}
          </div>

          {/* ── Mobile Layout Safeguard Stack ── */}
          <div 
            className="grid lg:hidden grid-cols-1 md:grid-cols-2 gap-4" 
            style={{ width: "100%", maxWidth: 600, marginTop: 48 }}
          >
            <NoteCard isFloating={false} />
            <MonthlyCard isFloating={false} />
            <CampaignCard isFloating={false} />
            <PartnersCard isFloating={false} />
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          STATS STRIP — Center Grid Layout
      ══════════════════════════════════════════════════════════ */}
      <section style={{
        width: "100%",
        padding: "clamp(3.5rem, 6vw, 5rem) 0",
        borderTop: "1.5px solid #111827",
        borderBottom: "1.5px solid #111827",
        background: "#FFFDF9",
        position: "relative", zIndex: 2,
      }}>
        <div className="container">
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "24px",
          }}>
            {STATS.map((s, i) => (
              <div
                key={s.label}
                className="border-brutal"
                style={{
                  display: "flex", flexDirection: "column", alignItems: "center",
                  textAlign: "center", padding: "24px 16px",
                  borderRadius: 16,
                  background: "#FFFDF9",
                }}
              >
                <div style={{
                  width: 48, height: 48, borderRadius: 10,
                  border: "1.5px solid #111827",
                  background: i % 2 === 0 ? "var(--saffron-pale)" : "#FFFDF9",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 20, marginBottom: 12,
                }}>
                  {s.icon}
                </div>
                <div style={{
                  fontSize: "clamp(1.5rem, 3vw, 2rem)",
                  fontWeight: 800, color: "#111827",
                  letterSpacing: "-0.02em", marginBottom: 2,
                  lineHeight: 1,
                  fontFamily: "'Neue Machina', sans-serif",
                }}>
                  {s.value}
                </div>
                <div style={{
                  fontSize: 12, fontWeight: 800,
                  color: "#111827", marginBottom: 4,
                  textTransform: "uppercase", letterSpacing: "0.02em"
                }}>
                  {s.label}
                </div>
                <div style={{ fontSize: 10, color: "#6B7280", fontFamily: "'Manrope', sans-serif" }}>
                  {s.sub}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          FEATURED CAUSES — Curator Gallery Page section
      ══════════════════════════════════════════════════════════ */}
      <section style={{
        width: "100%",
        padding: "var(--section-py) 0",
        position: "relative",
        borderBottom: "1.5px solid #111827",
      }}>
        {/* Background decorations */}
        <div style={{ position: "absolute", left: -60, top: "40%", opacity: 0.08, pointerEvents: "none" }}>
          <MandalaRing size={400} />
        </div>

        <div className="container">
          {/* Header */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", marginBottom: 48 }}>
            <div className="section-label">✦ Verified Seva Channels ✦</div>
            <h2
              className="font-display"
              style={{
                fontSize: "clamp(1.6rem, 3.8vw, 2.6rem)",
                fontWeight: 800, color: "#111827",
                lineHeight: 1.12, letterSpacing: "-0.02em",
                marginBottom: 12,
              }}
            >
              Direct impact channels
            </h2>
            <div style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: "center", marginBottom: 12 }}>
              <span style={{ width: 24, height: 1, background: "#111827" }} />
              <span className="spiritual-glyph">ॐ</span>
              <span style={{ width: 24, height: 1, background: "#111827" }} />
            </div>
            <p 
              className="font-body"
              style={{
                fontSize: 13, color: "var(--text-muted)", fontWeight: 500,
                maxWidth: 440, lineHeight: 1.6
              }}
            >
              100% of your contributions go straight to the causes on-chain. Completely gasless and verifiable.
            </p>
          </div>

          {/* Spacious Grid layouts — centered */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))",
            gap: "24px",
            marginBottom: "3rem",
          }}>
            {featured.map(cause => (
              <CauseCard key={cause.id} cause={cause} onDonate={setActiveCause} />
            ))}
          </div>

          <div style={{ textAlign: "center" }}>
            <Link to="/causes" className="btn-brutal-secondary">
              View All 5 Active Causes ➜
            </Link>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          HOW IT WORKS — Brutalist Industrial Dark layout
      ══════════════════════════════════════════════════════════ */}
      <section style={{
        width: "100%",
        padding: "var(--section-py) 0",
        background: "linear-gradient(135deg, #111827 0%, #1A2232 100%)",
        color: "#FFFDF9",
        position: "relative",
        borderBottom: "1.5px solid #111827",
      }}>
        {/* Technical Grid overlay */}
        <div style={{
          position: "absolute", inset: 0,
          backgroundImage: "radial-gradient(rgba(255,255,255,0.04) 1px, transparent 1px)",
          backgroundSize: "32px 32px", pointerEvents: "none",
        }} />

        <div className="container">
          {/* Header */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", marginBottom: 48 }}>
            <div className="section-label section-label-dark">✦ The Flow ✦</div>
            <h2
              className="font-display"
              style={{
                fontSize: "clamp(1.6rem, 3.8vw, 2.6rem)",
                fontWeight: 800, color: "#FFFDF9",
                lineHeight: 1.12, letterSpacing: "-0.02em",
                marginBottom: 12,
              }}
            >
              How on-chain seva works
            </h2>
            <p 
              className="font-body"
              style={{ fontSize: 13, color: "rgba(255,255,255,0.5)", fontWeight: 500 }}
            >
              Zero-friction blockchain transaction pipeline in three simple stages.
            </p>
          </div>

          {/* Three-step Cards */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "24px",
          }}>
            {HOW_STEPS.map((s, i) => (
              <div
                key={i}
                style={{
                  padding: "32px 24px",
                  borderRadius: 16,
                  background: "rgba(255,255,255,0.03)",
                  border: "1.5px solid rgba(255,255,255,0.1)",
                  position: "relative", overflow: "hidden",
                  transition: "all 0.25s var(--ease-editorial)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "var(--saffron)";
                  e.currentTarget.style.background = "rgba(255,255,255,0.06)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
                  e.currentTarget.style.background = "rgba(255,255,255,0.03)";
                }}
              >
                {/* Number overlay */}
                <div style={{
                  position: "absolute", top: 12, right: 20,
                  fontSize: 72, fontWeight: 900,
                  fontFamily: "'Neue Machina', sans-serif",
                  color: "rgba(249,115,22,0.04)",
                  lineHeight: 1, userSelect: "none",
                }}>
                  {s.num}
                </div>

                <div style={{
                  width: 48, height: 48, borderRadius: 10,
                  background: "var(--saffron)",
                  border: "1.5px solid #111827",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 22, marginBottom: 20,
                  boxShadow: "2px 2px 0 #111827"
                }}>
                  {s.icon}
                </div>

                <div style={{
                  fontSize: 9, fontWeight: 800, letterSpacing: "0.08em",
                  textTransform: "uppercase", color: "var(--saffron)", marginBottom: 8,
                }}>
                  STAGE {s.num}
                </div>
                <h3 style={{
                  fontSize: 16, fontWeight: 800, color: "#FFFDF9",
                  marginBottom: 8, lineHeight: 1.3,
                }}>
                  {s.title}
                </h3>
                <p 
                  className="font-body"
                  style={{
                    fontSize: 12, color: "rgba(255,255,255,0.55)",
                    lineHeight: 1.6, fontWeight: 400,
                  }}
                >
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          MARKET OPPORTUNITY — Double brutal outline block
      ══════════════════════════════════════════════════════════ */}
      <section style={{
        width: "100%",
        padding: "var(--section-py) 0",
        position: "relative",
      }}>
        <div className="container-md">
          <div style={{
            borderRadius: 24,
            padding: "clamp(2rem, 5vw, 4rem) 24px",
            textAlign: "center",
            background: "linear-gradient(135deg, #111827 0%, #201308 100%)",
            border: "2px solid #111827",
            boxShadow: "6px 6px 0 var(--saffron)",
            position: "relative", overflow: "hidden",
            color: "#FFFDF9"
          }}>
            {/* Ambient visual gradient details */}
            <div style={{ position: "absolute", top: -80, right: -80, width: 260, height: 260, borderRadius: "50%", background: "radial-gradient(circle, rgba(249,115,22,0.22) 0%, transparent 70%)", pointerEvents: "none" }} />
            
            <div style={{ position: "relative" }}>
              <div style={{ fontSize: 36, marginBottom: 12 }}>🇮🇳</div>
              <div className="section-label section-label-dark">✦ Digital Karma Movement ✦</div>

              <h2
                className="font-display"
                style={{
                  fontSize: "clamp(1.4rem, 3.2vw, 2.2rem)",
                  fontWeight: 800, color: "#EAB308",
                  marginBottom: 16, lineHeight: 1.2, letterSpacing: "-0.01em",
                }}
              >
                The Indian Philanthropy Revolution
              </h2>

              <p 
                className="font-body"
                style={{
                  fontSize: "clamp(12px, 1.5vw, 14px)", lineHeight: 1.8,
                  color: "rgba(255,255,255,0.7)", maxWidth: 640, margin: "0 auto 16px",
                  fontWeight: 500
                }}
              >
                India's annual charitable giving pool exceeds <strong style={{ color: "#EAB308" }}>₹50,000 Crore</strong>, but transparency has historically been low. With over <strong style={{ color: "#EAB308" }}>750 Million active internet users</strong>, SevaPay translates spiritual commitment into permanent, gas-free, trustless blockchain registers.
              </p>

              <p className="font-editorial" style={{
                fontSize: 20, lineHeight: 1.8,
                color: "rgba(249,115,22,0.7)", maxWidth: 500, margin: "0 auto 32px",
              }}>
                "Your name in the sacred temple registry — immortalized on the blockchain forever."
              </p>

              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 10 }}>
                {["Zero Gas Fees ⛽", "On-Chain Seva Receipts 📜", "100% Verifiable 🔍", "Base Sepolia Network ⚡"].map(t => (
                  <span
                    key={t}
                    style={{
                      padding: "8px 16px", borderRadius: 99,
                      fontSize: 11, fontWeight: 800,
                      background: "rgba(255,255,255,0.06)",
                      border: "1.5px solid rgba(255,255,255,0.15)",
                      color: "#FFFDF9",
                      transition: "all 0.2s ease", cursor: "default",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = "rgba(255,255,255,0.12)";
                      e.currentTarget.style.transform = "translateY(-2px)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = "rgba(255,255,255,0.06)";
                      e.currentTarget.style.transform = "translateY(0)";
                    }}
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          PARTNER BADGES
      ══════════════════════════════════════════════════════════ */}
      <section style={{
        width: "100%",
        padding: "2.5rem 0",
        borderTop: "1.5px solid #111827",
        borderBottom: "1.5px solid #111827",
        background: "#FFFDF9",
      }}>
        <div className="container">
          <p style={{
            textAlign: "center", fontSize: 10, fontWeight: 800,
            letterSpacing: "0.14em", textTransform: "uppercase",
            color: "#9CA3AF", marginBottom: 20,
          }}>
            Technical Integrations
          </p>
          <div style={{
            display: "flex", flexWrap: "wrap",
            justifyContent: "center", gap: "12px",
          }}>
            {PARTNER_BADGES.map((p) => (
              <div
                key={p.label}
                style={{
                  display: "flex", alignItems: "center", gap: 6,
                  padding: "8px 16px", borderRadius: 10,
                  background: "#FFFDF9", border: "1.5px solid #111827",
                  boxShadow: "2px 2px 0 #111827",
                  fontSize: 11, fontWeight: 800, color: "#111827",
                  transition: "all 0.2s ease", cursor: "default",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-2px)";
                  e.currentTarget.style.boxShadow = "3px 3px 0 var(--saffron)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "2px 2px 0 #111827";
                }}
              >
                <span style={{ fontSize: 14 }}>{p.icon}</span>
                {p.label}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          FINAL CTA — Brutalist poster layout
      ══════════════════════════════════════════════════════════ */}
      <section style={{
        width: "100%",
        padding: "var(--section-py) 0",
        background: "var(--saffron)",
        color: "#FFFDF9",
        borderBottom: "1.5px solid #111827",
        position: "relative", overflow: "hidden",
        textAlign: "center",
      }}>
        {/* Subtle grid repeat background */}
        <div style={{
          position: "absolute", inset: 0,
          backgroundImage: "repeating-linear-gradient(45deg, rgba(17,24,37,.03) 0, rgba(17,24,37,.03) 1px, transparent 1px, transparent 20px)",
          pointerEvents: "none",
        }} />

        <div className="container" style={{ position: "relative", zIndex: 1 }}>
          <div style={{
            fontSize: 56, lineHeight: 1,
            marginBottom: 20,
            animation: "diyaPulseBrutal 3s ease-in-out infinite",
          }}>
            🪔
          </div>
          <h2
            className="font-display"
            style={{
              fontSize: "clamp(1.6rem, 3.8vw, 2.6rem)",
              fontWeight: 800, color: "#111827",
              marginBottom: 12, letterSpacing: "-0.02em",
            }}
          >
            Begin your seva today
          </h2>
          <p 
            className="font-body"
            style={{
              color: "#FFFDF9",
              fontSize: 14, fontWeight: 500,
              maxWidth: 440, margin: "0 auto 32px",
              lineHeight: 1.6,
            }}
          >
            Connect base wallets, pick sacred funds, and receive digital certificates instantly. Clean. Trustless. Eternal.
          </p>
          <Link
            to="/causes"
            className="btn-brutal-secondary"
            style={{
              padding: "16px 40px",
              fontSize: 15,
              fontWeight: 800,
              boxShadow: "4px 4px 0 #111827"
            }}
          >
            🙏 Start Gasless Seva
          </Link>
        </div>
      </section>

      {activeCause && (
        <DonationModal cause={activeCause} onClose={() => setActiveCause(null)} />
      )}
    </div>
  );
}