import { useState, useEffect, useCallback } from "react";
import { useAccount, usePublicClient } from "wagmi";
import { encodeFunctionData, parseUnits } from "viem";
import { useUGF } from "../components/UGFWrapper";
import toast from "react-hot-toast";
import confetti from "canvas-confetti";
import {
  PRESET_AMOUNTS,
  formatUSD,
  formatINR,
  baseScanUrl,
  truncateAddress,
  BLESSINGS,
} from "../lib/constants";
import { SEVA_CERTIFICATE_ABI, CONTRACT_ADDRESS } from "../lib/contract";

/* ─────────────────────────────────────────────────────────────
   CONSTANTS
   ───────────────────────────────────────────────────────────── */
const STEPS = ["amount", "quote", "processing", "success"];

const STATUS_STEPS = [
  { icon: "🔍", label: "Getting quote",           sub: "Contacting UGF network..." },
  { icon: "✍️", label: "Approving payment",        sub: "Sign in your wallet..." },
  { icon: "⛓️", label: "Recording on blockchain", sub: "Submitting to Base Sepolia..." },
  { icon: "🖼️", label: "Minting certificate",      sub: "Creating your Seva NFT..." },
];

const CATEGORY_COLORS = {
  Temple:    "#FF6B00",
  Relief:    "#0E7FAB",
  Education: "#7B1FA2",
};

/* ─────────────────────────────────────────────────────────────
   SMALL SHARED COMPONENTS
   ───────────────────────────────────────────────────────────── */

/* Row in the quote breakdown */
function QuoteRow({ label, value, total = false, green = false }) {
  return (
    <div style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: total ? "14px 0 0" : "10px 0",
      borderTop: total ? "1.5px dashed var(--ink)" : "none",
      marginTop: total ? 4 : 0,
    }}>
      <span className="font-body-med" style={{
        fontSize: total ? 13 : 12,
        fontWeight: total ? 800 : 500,
        color: total ? "var(--ink)" : "var(--text-muted)",
      }}>
        {label}
      </span>
      <span className="font-display" style={{
        fontSize: total ? 15 : 12,
        fontWeight: 800,
        color: green ? "#16a34a" : total ? "var(--saffron)" : "var(--ink)",
      }}>
        {value}
      </span>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   MAIN MODAL COMPONENT
   ───────────────────────────────────────────────────────────── */
export default function DonationModal({ cause, onClose }) {
  const { address }   = useAccount();
  const publicClient  = usePublicClient();
  const ugf           = useUGF();

  const [step,       setStep]       = useState("amount");
  const [amountCents,setAmount]     = useState(500);     // $5 default
  const [customAmt,  setCustom]     = useState("");
  const [quote,      setQuote]      = useState(null);
  const [statusIdx,  setStatusIdx]  = useState(0);
  const [txHash,     setTxHash]     = useState(null);
  const [tokenId,    setTokenId]    = useState(null);
  const [blessing,   setBlessing]   = useState("");
  const [error,      setError]      = useState(null);
  const [mounted,    setMounted]    = useState(false);

  const stepIndex = STEPS.indexOf(step);

  useEffect(() => {
    setBlessing(BLESSINGS[Math.floor(Math.random() * BLESSINGS.length)]);
    const t = setTimeout(() => setMounted(true), 20);
    return () => clearTimeout(t);
  }, []);

  // Close on Escape
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Prevent body scroll
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  const effectiveAmount = customAmt
    ? Math.round(parseFloat(customAmt) * 100)
    : amountCents;

  /* ── Step 1 → 2: Get UGF quote ──────────────────────────── */
  const handleGetQuote = useCallback(async () => {
    if (!address) { toast.error("Please connect your wallet first! 🙏"); return; }
    if (effectiveAmount < 100) { toast.error("Minimum donation is $1"); return; }
    setError(null);
    try {
      const calldata = encodeFunctionData({
        abi: SEVA_CERTIFICATE_ABI,
        functionName: "mint",
        args: [address, cause.name, BigInt(effectiveAmount), ""],
      });
      const q = await ugf.getQuote({
        to:      CONTRACT_ADDRESS,
        data:    calldata,
        value:   parseUnits((effectiveAmount / 100).toString(), 6).toString(),
        from:    address,
        chainId: 84532,
      });
      setQuote(q);
      setStep("quote");
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to get quote");
      toast.error("Quote failed — " + (err.message || "Try again"));
    }
  }, [address, effectiveAmount, cause, ugf]);

  /* ── Step 2 → 3 → 4: Execute ───────────────────────────── */
  const handleConfirm = useCallback(async () => {
    setStep("processing");
    setStatusIdx(0);
    setError(null);

    const timer = setInterval(() => {
      setStatusIdx((i) => Math.min(i + 1, STATUS_STEPS.length - 1));
    }, 3000);

    try {
      setStatusIdx(1);
      const settled = await ugf.settle(quote);

      setStatusIdx(2);
      const result  = await ugf.execute(settled);
      const hash = result.txHash || result.hash;
      setTxHash(hash);

      let confirmed = false, attempts = 0;
      while (!confirmed && attempts < 40) {
        await new Promise((r) => setTimeout(r, 3000));
        const status = await ugf.getStatus(result.id || hash);
        if (status.status === "confirmed" || status.status === "success") confirmed = true;
        if (status.status === "failed") throw new Error("Transaction failed on-chain");
        attempts++;
      }

      setStatusIdx(3);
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
          args: { donor: address },
          fromBlock: "latest",
        });
        if (logs.length) setTokenId(logs[logs.length - 1].args.tokenId?.toString());
      } catch (_) { /* non-critical */ }

      clearInterval(timer);
      setStep("success");

      // Demo mode — persist to localStorage
      if (CONTRACT_ADDRESS === "0x0000000000000000000000000000000000000000") {
        const stored = JSON.parse(localStorage.getItem("mock_certs") || "[]");
        const nextId = String(848 + stored.length);
        stored.push({
          tokenId: nextId,
          cert: {
            donor:         address,
            causeName:     cause.name,
            amountUSD:     effectiveAmount.toString(),
            timestamp:     Math.floor(Date.now() / 1000).toString(),
            blessingIndex: Math.floor(Math.random() * BLESSINGS.length),
          },
        });
        localStorage.setItem("mock_certs", JSON.stringify(stored));
        setTokenId(nextId);
      }

      // Confetti 🎉
      confetti({ particleCount: 140, spread: 90,  origin: { y: 0.6 }, colors: ["#FF6B00", "#FFD700", "#FF9500"] });
      setTimeout(() => confetti({ particleCount: 80, spread: 120, origin: { y: 0.5 }, angle: 60  }), 300);
      setTimeout(() => confetti({ particleCount: 80, spread: 120, origin: { y: 0.5 }, angle: 120 }), 600);

    } catch (err) {
      clearInterval(timer);
      console.error(err);
      setError(err.message || "Transaction failed");
      setStep("quote");
    }
  }, [address, quote, ugf, publicClient, cause, effectiveAmount]);

  const shareWhatsApp = () => {
    const text = `I just contributed ${formatUSD(effectiveAmount)} (${formatINR(effectiveAmount)}) to support "${cause.name}" on SevaPay! 🙏 Fully gasless and secured on Base Sepolia. Join me in spreading Seva! 🪔✨`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, "_blank");
  };

  return (
    <>
      {/* Modal-scoped keyframes & brutal styles */}
      <style>{`
        @keyframes modalSlideUp {
          from { opacity: 0; transform: translateY(28px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0)   scale(1); }
        }
        @keyframes overlayFadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes statusPop {
          0%   { opacity: 0; transform: translateY(6px);  }
          100% { opacity: 1; transform: translateY(0);    }
        }
        @keyframes certAppear {
          from { opacity:0; transform: scale(0.95) translateY(12px); }
          to   { opacity:1; transform: scale(1)    translateY(0);    }
        }
      `}</style>

      {/* ── Backdrop Blur Overlay ─────────────────────────────────── */}
      <div
        onClick={(e) => e.target === e.currentTarget && onClose()}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 200,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "rgba(17, 24, 39, 0.45)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          animation: "overlayFadeIn 0.25s ease",
          padding: "1.5rem",
        }}
      >
        {/* Centered Modal Container */}
        <div
          className="editorial-canvas"
          onClick={(e) => e.stopPropagation()}
          style={{
            width: "100%",
            maxWidth: 480,
            maxHeight: "92vh",
            overflowY: "auto",
            background: "var(--cream)",
            border: "2px solid var(--ink)",
            borderRadius: "24px",
            boxShadow: "var(--shadow-brutal-lg)",
            animation: "modalSlideUp 0.38s cubic-bezier(.16,1,.3,1) both",
            pointerEvents: "all",
            position: "relative",
          }}
        >
          {/* Technical grid inside the modal */}
          <div className="editorial-grid" />

          {/* ── Header Asymmetric Banner ───────────────────────────── */}
          <div
            style={{
              background: "var(--cream-warm)",
              borderBottom: "2px solid var(--ink)",
              padding: "24px 24px 18px",
              position: "relative",
              zIndex: 1,
            }}
          >
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
              {/* Left Side: Cause branding */}
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 12,
                    flexShrink: 0,
                    background: "var(--cream)",
                    border: "1.5px solid var(--ink)",
                    boxShadow: "2px 2px 0 var(--ink)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 24,
                  }}
                >
                  {cause.emoji}
                </div>
                <div>
                  <div
                    className="font-display"
                    style={{
                      fontSize: 10,
                      fontWeight: 800,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      color: "var(--saffron)",
                      marginBottom: 2,
                    }}
                  >
                    {cause.category} · SEVAPAY
                  </div>
                  <h2
                    className="font-display"
                    style={{
                      fontSize: 15,
                      fontWeight: 800,
                      color: "var(--ink)",
                      lineHeight: 1.25,
                      letterSpacing: "-0.01em",
                      maxWidth: 260,
                    }}
                  >
                    {cause.name}
                  </h2>
                </div>
              </div>

              {/* Close Button */}
              <button
                onClick={onClose}
                aria-label="Close"
                className="btn-brutal-secondary"
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  padding: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  boxShadow: "2px 2px 0 var(--ink)",
                }}
              >
                <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M10 2L2 10M2 2l8 8" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            {/* Gauge Step Indicator */}
            {step !== "success" && (
              <div style={{ marginTop: 18, borderTop: "1.5px dashed var(--ink)", paddingTop: 16 }}>
                <div style={{ display: "flex", gap: 8 }}>
                  {["amount", "quote", "processing"].map((s, i) => (
                    <div
                      key={s}
                      style={{
                        flex: 1,
                        height: 6,
                        borderRadius: 3,
                        border: "1px solid var(--ink)",
                        background: stepIndex >= i ? "var(--saffron)" : "var(--cream)",
                        transition: "background 0.3s ease",
                      }}
                    />
                  ))}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
                  {["Amount", "Review", "Processing"].map((label, i) => (
                    <span
                      key={label}
                      className="font-display"
                      style={{
                        fontSize: 9,
                        fontWeight: 800,
                        color: stepIndex >= i ? "var(--ink)" : "var(--text-light)",
                        letterSpacing: "0.08em",
                        textTransform: "uppercase",
                      }}
                    >
                      {label}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ── Modal Content Body ──────────────────────────────────── */}
          <div style={{ padding: "24px", position: "relative", zIndex: 1 }}>

            {/* ════════ STEP 1: AMOUNT SELECTION ════════ */}
            {step === "amount" && (
              <div style={{ animation: "statusPop 0.35s ease" }}>
                <h3
                  className="font-display"
                  style={{
                    fontSize: 17,
                    fontWeight: 800,
                    color: "var(--ink)",
                    letterSpacing: "-0.01em",
                    marginBottom: 6,
                  }}
                >
                  Choose your <span className="font-editorial">seva amount</span>
                </h3>
                <p className="font-body" style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 20, lineHeight: 1.5 }}>
                  A permanent, soulbound Seva Certificate NFT will be minted directly to your connected wallet.
                </p>

                {/* Preset Chips Grid */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(4, 1fr)",
                    gap: 10,
                    marginBottom: 16,
                  }}
                >
                  {PRESET_AMOUNTS.map((cents) => (
                    <button
                      key={cents}
                      type="button"
                      className={`font-display amount-chip-brutal${!customAmt && amountCents === cents ? " active" : ""}`}
                      onClick={() => { setAmount(cents); setCustom(""); }}
                      id={`amount-${cents}`}
                    >
                      {formatUSD(cents)}
                    </button>
                  ))}
                </div>

                {/* Custom Amount Entry */}
                <div style={{ position: "relative", marginBottom: 16 }}>
                  <span
                    className="font-display"
                    style={{
                      position: "absolute",
                      left: 16,
                      top: "50%",
                      transform: "translateY(-50%)",
                      fontSize: 16,
                      fontWeight: 800,
                      color: customAmt ? "var(--saffron)" : "var(--ink)",
                      pointerEvents: "none",
                    }}
                  >
                    $
                  </span>
                  <input
                    type="number"
                    min="1"
                    max="10000"
                    placeholder="Enter custom amount..."
                    value={customAmt}
                    onChange={(e) => setCustom(e.target.value)}
                    className="font-display"
                    style={{
                      width: "100%",
                      height: 52,
                      padding: "0 16px 0 36px",
                      borderRadius: 12,
                      border: "1.5px solid var(--ink)",
                      background: "var(--cream-warm)",
                      fontSize: 14,
                      fontWeight: 800,
                      color: "var(--ink)",
                      outline: "none",
                      boxShadow: "2px 2px 0 var(--ink)",
                      boxSizing: "border-box",
                    }}
                    id="custom-amount-input"
                  />
                </div>

                {/* INR Conversion Details */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    padding: "10px 16px",
                    borderRadius: 12,
                    background: "var(--cream-warm)",
                    border: "1.5px solid var(--ink)",
                    boxShadow: "3px 3px 0 rgba(249,115,22,0.15)",
                    marginBottom: 24,
                  }}
                >
                  <span className="font-body-med" style={{ fontSize: 13, color: "var(--text-muted)" }}>≈</span>
                  <span className="font-display" style={{ fontSize: 15, fontWeight: 800, color: "var(--saffron)" }}>
                    {formatINR(effectiveAmount)}
                  </span>
                  <span className="font-body" style={{ fontSize: 11, color: "var(--text-muted)" }}>
                    at ₹83/USD
                  </span>
                  <span style={{ fontSize: 13 }}>🇮🇳</span>
                </div>

                {/* Error Banner */}
                {error && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      padding: "10px 14px",
                      borderRadius: 10,
                      background: "#FEF2F2",
                      border: "1.5px solid var(--ink)",
                      boxShadow: "2px 2px 0 #EF4444",
                      marginBottom: 16,
                    }}
                  >
                    <span style={{ fontSize: 14 }}>⚠️</span>
                    <span className="font-body-bold" style={{ fontSize: 12, color: "#EF4444" }}>{error}</span>
                  </div>
                )}

                {/* Continue Button */}
                <button
                  onClick={handleGetQuote}
                  id="get-quote-btn"
                  className="btn-brutal-primary"
                  style={{
                    width: "100%",
                    height: 52,
                    borderRadius: 12,
                    fontSize: 14,
                  }}
                >
                  <span>Continue Seva</span>
                  <span style={{ fontSize: 16 }}>→</span>
                </button>

                {/* Trust Footer */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, marginTop: 16 }}>
                  <span style={{ fontSize: 12 }}>🔐</span>
                  <span className="font-body-med" style={{ fontSize: 11, color: "var(--text-light)" }}>
                    Secured on Base Sepolia · Gasless checkout
                  </span>
                </div>
              </div>
            )}

            {/* ════════ STEP 2: REVIEW & QUOTE ════════ */}
            {step === "quote" && quote && (
              <div style={{ animation: "statusPop 0.35s ease" }}>
                <h3
                  className="font-display"
                  style={{
                    fontSize: 17,
                    fontWeight: 800,
                    color: "var(--ink)",
                    letterSpacing: "-0.01em",
                    marginBottom: 6,
                  }}
                >
                  Review your <span className="font-editorial">donation details</span>
                </h3>
                <p className="font-body" style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 20, lineHeight: 1.5 }}>
                  Verify your impact stats below before signing your transaction on-chain.
                </p>

                {/* Cause Summary Strip */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "12px 16px",
                    borderRadius: 12,
                    background: "var(--cream-warm)",
                    border: "1.5px solid var(--ink)",
                    boxShadow: "3px 3px 0 var(--ink)",
                    marginBottom: 20,
                  }}
                >
                  <span style={{ fontSize: 24 }}>{cause.emoji}</span>
                  <div>
                    <div className="font-display" style={{ fontSize: 13, fontWeight: 800, color: "var(--ink)" }}>{cause.name}</div>
                    <div className="font-body" style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>
                      Verified Initiative · {cause.category}
                    </div>
                  </div>
                </div>

                {/* Cost Breakdown */}
                <div
                  style={{
                    padding: "16px 20px",
                    borderRadius: 12,
                    background: "var(--cream-warm)",
                    border: "1.5px solid var(--ink)",
                    boxShadow: "3px 3px 0 var(--ink)",
                    marginBottom: 20,
                  }}
                >
                  <QuoteRow
                    label="Donation Amount"
                    value={formatUSD(effectiveAmount)}
                  />
                  <QuoteRow
                    label="⛽ Gas Fee (UGF Sponsored)"
                    value={`$${((quote.estimatedGasCost || 0) / 1e6).toFixed(4)}`}
                    green
                  />
                  <QuoteRow
                    label="Total Value"
                    value={`~${formatUSD(effectiveAmount + Math.ceil((quote.estimatedGasCost || 0) / 100))}`}
                    total
                  />
                </div>

                {/* Gasless Sponsored Badge */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "12px 16px",
                    borderRadius: 12,
                    background: "rgba(22,163,74,0.05)",
                    border: "1.5px solid #16a34a",
                    boxShadow: "2px 2px 0 #16a34a",
                    marginBottom: 24,
                  }}
                >
                  <span style={{ fontSize: 18 }}>⛽</span>
                  <span className="font-body" style={{ fontSize: 12, fontWeight: 600, color: "#16a34a" }}>
                    <strong>Zero ETH Required</strong> — gas is fully sponsored via UGF relayers.
                  </span>
                </div>

                {/* Error Banner */}
                {error && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      padding: "10px 14px",
                      borderRadius: 10,
                      background: "#FEF2F2",
                      border: "1.5px solid var(--ink)",
                      boxShadow: "2px 2px 0 #EF4444",
                      marginBottom: 16,
                    }}
                  >
                    <span style={{ fontSize: 14 }}>⚠️</span>
                    <span className="font-body-bold" style={{ fontSize: 12, color: "#EF4444" }}>{error}</span>
                  </div>
                )}

                {/* Confirm Actions */}
                <div style={{ display: "flex", gap: 12 }}>
                  <button
                    onClick={() => { setStep("amount"); setError(null); }}
                    className="btn-brutal-secondary"
                    style={{
                      flex: 1,
                      height: 50,
                      borderRadius: 12,
                      fontSize: 13,
                    }}
                  >
                    ← Back
                  </button>
                  <button
                    onClick={handleConfirm}
                    id="confirm-donate-btn"
                    className="btn-brutal-primary"
                    style={{
                      flex: 2,
                      height: 50,
                      borderRadius: 12,
                      fontSize: 13,
                    }}
                  >
                    🙏 Confirm Seva
                  </button>
                </div>
              </div>
            )}

            {/* ════════ STEP 3: PROCESSING TRANSCRIPT ════════ */}
            {step === "processing" && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  padding: "16px 0 8px",
                  animation: "statusPop 0.35s ease",
                }}
              >
                {/* Diya animated flame icon */}
                <div
                  className="diya-glow-brutal"
                  style={{
                    fontSize: 64,
                    lineHeight: 1,
                    marginBottom: 24,
                    display: "inline-block",
                  }}
                >
                  🪔
                </div>

                <h3
                  className="font-display"
                  style={{
                    fontSize: 18,
                    fontWeight: 800,
                    color: "var(--ink)",
                    letterSpacing: "-0.01em",
                    marginBottom: 4,
                    textAlign: "center",
                  }}
                >
                  Recording Seva on Blockchain
                </h3>
                <p className="font-body" style={{ fontSize: 12, color: "var(--text-light)", marginBottom: 24, textAlign: "center" }}>
                  Your secure gasless transactions are resolving through relayers...
                </p>

                {/* Log Tracker */}
                <div
                  style={{
                    width: "100%",
                    background: "var(--cream-warm)",
                    borderRadius: 16,
                    border: "1.5px solid var(--ink)",
                    boxShadow: "4px 4px 0 var(--ink)",
                    overflow: "hidden",
                  }}
                >
                  {STATUS_STEPS.map((s, i) => (
                    <div
                      key={i}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        padding: "12px 16px",
                        borderBottom: i < STATUS_STEPS.length - 1 ? "1.5px solid var(--ink)" : "none",
                        background: i === statusIdx ? "rgba(255,107,0,0.05)" : "transparent",
                        transition: "background 0.3s ease",
                      }}
                    >
                      <div
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 8,
                          flexShrink: 0,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          border: "1.5px solid var(--ink)",
                          background: i < statusIdx
                            ? "rgba(22,163,74,0.1)"
                            : i === statusIdx
                              ? "var(--saffron-pale)"
                              : "var(--cream)",
                          fontSize: 12,
                        }}
                      >
                        {i < statusIdx ? "✅" : i === statusIdx ? s.icon : "⏳"}
                      </div>
                      <div>
                        <div
                          className="font-display"
                          style={{
                            fontSize: 12,
                            fontWeight: 800,
                            color: i < statusIdx
                              ? "#16a34a"
                              : i === statusIdx
                                ? "var(--saffron)"
                                : "var(--text-light)",
                            transition: "color 0.3s ease",
                          }}
                        >
                          {s.label}
                        </div>
                        {i === statusIdx && (
                          <div className="font-body" style={{ fontSize: 10, color: "var(--text-muted)", marginTop: 2 }}>
                            {s.sub}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <p className="font-body-med" style={{ fontSize: 12, color: "var(--text-light)", textAlign: "center", marginTop: 20 }}>
                  🙏 Please keep this window open while we secure your mint...
                </p>
              </div>
            )}

            {/* ════════ STEP 4: SUCCESS CERTIFICATE ════════ */}
            {step === "success" && (
              <div style={{ animation: "statusPop 0.4s ease" }}>
                {/* Header */}
                <div style={{ textAlign: "center", marginBottom: 20 }}>
                  <div
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: 16,
                      background: "var(--cream-warm)",
                      border: "1.5px solid #16a34a",
                      boxShadow: "3px 3px 0 #16a34a",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 28,
                      margin: "0 auto 16px",
                    }}
                  >
                    🎉
                  </div>
                  <h3
                    className="font-display"
                    style={{
                      fontSize: 22,
                      fontWeight: 800,
                      color: "var(--ink)",
                      letterSpacing: "-0.02em",
                      marginBottom: 4,
                      lineHeight: 1.15,
                    }}
                  >
                    Jai Ho! 🙏
                  </h3>
                  <p className="font-body" style={{ fontSize: 13, color: "var(--text-muted)", lineHeight: 1.5 }}>
                    Your beautiful act of Seva is recorded on-chain forever.
                  </p>
                </div>

                {/* Seva Certificate Poster Card */}
                <div
                  style={{
                    borderRadius: 16,
                    border: "2px solid var(--ink)",
                    boxShadow: "6px 6px 0 var(--saffron)",
                    overflow: "hidden",
                    background: "var(--cream-warm)",
                    marginBottom: 20,
                    position: "relative",
                    animation: "certAppear 0.5s 0.2s var(--ease-spring) both",
                  }}
                >
                  {/* Internal Graph Overlay */}
                  <div className="editorial-grid" style={{ opacity: 0.15 }} />

                  {/* Decorative Inner Grid Padding */}
                  <div
                    style={{
                      margin: 12,
                      border: "1.5px solid var(--ink)",
                      padding: "24px 20px",
                      background: "var(--cream)",
                      position: "relative",
                    }}
                  >
                    {/* Certificate Heading */}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                      <span className="font-display" style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--ink)" }}>
                        SEVA CERTIFICATE
                      </span>
                      <span className="font-display" style={{ fontSize: 9, fontWeight: 800, background: "var(--ink)", color: "var(--cream)", padding: "2px 8px" }}>
                        BASE SEPOLIA
                      </span>
                    </div>

                    {/* Diya motif */}
                    <div style={{ fontSize: 24, textAlign: "center", marginBottom: 12 }}>🪔</div>

                    {/* Donor Details */}
                    <div style={{ textAlign: "center", marginBottom: 16 }}>
                      <div className="font-display" style={{ fontSize: 10, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>
                        Granted To
                      </div>
                      <span className="font-display" style={{ fontSize: 12, fontWeight: 800, color: "var(--ink)", border: "1px solid var(--ink)", padding: "4px 10px", background: "var(--cream-warm)", borderRadius: 6 }}>
                        {truncateAddress(address)}
                      </span>
                    </div>

                    {/* Amount */}
                    <div style={{ textAlign: "center", marginBottom: 16 }}>
                      <div className="font-editorial" style={{ fontSize: 22, color: "var(--saffron)", fontWeight: 400 }}>
                        Seva Value
                      </div>
                      <h2 className="font-display" style={{ fontSize: 34, fontWeight: 900, color: "var(--ink)", lineHeight: 1.1 }}>
                        {formatUSD(effectiveAmount)}
                      </h2>
                      <p className="font-body-bold" style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>
                        → {cause.name}
                      </p>
                    </div>

                    {/* Blessing */}
                    <p
                      className="font-editorial"
                      style={{
                        fontSize: 13,
                        color: "var(--text-muted)",
                        textAlign: "center",
                        lineHeight: 1.45,
                        borderTop: "1.5px dashed var(--ink)",
                        paddingTop: 14,
                        margin: 0,
                      }}
                    >
                      "{blessing}"
                    </p>
                  </div>

                  {/* Certificate Footer */}
                  <div
                    style={{
                      background: "var(--ink)",
                      padding: "10px 20px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      color: "var(--cream)",
                    }}
                  >
                    <span className="font-display" style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.05em" }}>
                      SOULBOUND NFT
                    </span>
                    {tokenId && (
                      <span className="font-display" style={{ fontSize: 9, fontWeight: 800, color: "var(--saffron)" }}>
                        TOKEN #{tokenId}
                      </span>
                    )}
                  </div>
                </div>

                {/* Success Action Buttons */}
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <button
                    onClick={shareWhatsApp}
                    id="share-whatsapp-btn"
                    className="btn-brutal-primary"
                    style={{
                      width: "100%",
                      height: 50,
                      borderRadius: 12,
                      fontSize: 14,
                      background: "#22c55e",
                      borderColor: "var(--ink)",
                    }}
                  >
                    📲 Share Seva Certificate
                  </button>

                  {tokenId && (
                    <a
                      href={baseScanUrl(tokenId)}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-brutal-secondary"
                      style={{
                        width: "100%",
                        height: 50,
                        borderRadius: 12,
                        fontSize: 13,
                        textDecoration: "none",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      🔗 View on BaseScan
                    </a>
                  )}

                  <button
                    onClick={onClose}
                    className="font-display"
                    style={{
                      width: "100%",
                      height: 40,
                      background: "transparent",
                      border: "none",
                      fontSize: 12,
                      fontWeight: 800,
                      color: "var(--text-muted)",
                      cursor: "pointer",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = "var(--ink)")}
                    onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-muted)")}
                  >
                    Close Window
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
