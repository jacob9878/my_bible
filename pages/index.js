import { useState, useRef, useEffect } from "react";
import Head from "next/head";

const Leaf = ({ style }) => (
  <svg viewBox="0 0 40 60" fill="none" xmlns="http://www.w3.org/2000/svg" style={style}>
    <path d="M20 58 C20 58 2 40 2 22 C2 10 10 2 20 2 C30 2 38 10 38 22 C38 40 20 58 20 58Z" fill="currentColor" opacity="0.15" />
    <line x1="20" y1="58" x2="20" y2="8" stroke="currentColor" strokeWidth="1" opacity="0.3" />
    <line x1="20" y1="20" x2="10" y2="12" stroke="currentColor" strokeWidth="0.8" opacity="0.25" />
    <line x1="20" y1="30" x2="8" y2="24" stroke="currentColor" strokeWidth="0.8" opacity="0.25" />
    <line x1="20" y1="20" x2="30" y2="12" stroke="currentColor" strokeWidth="0.8" opacity="0.25" />
    <line x1="20" y1="30" x2="32" y2="24" stroke="currentColor" strokeWidth="0.8" opacity="0.25" />
  </svg>
);

const LoadingDots = () => (
  <div style={{ display: "flex", gap: 6, alignItems: "center", justifyContent: "center", padding: "2rem 0" }}>
    {[0, 1, 2].map((i) => (
      <div
        key={i}
        style={{
          width: 8, height: 8, borderRadius: "50%",
          background: "#8B7355",
          animation: "pulse 1.4s ease-in-out infinite",
          animationDelay: `${i * 0.2}s`,
          opacity: 0.7,
        }}
      />
    ))}
  </div>
);

function parseVerses(text) {
  const lines = text.trim().split("\n").filter((l) => l.trim());
  const blocks = [];
  let current = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    const refMatch = trimmed.match(/^\[(.+?)\]$/);
    if (refMatch) {
      if (current) blocks.push(current);
      current = { ref: refMatch[1], verse: "", notes: [] };
      continue;
    }

    if (!current) current = { ref: "", verse: "", notes: [] };

    if (trimmed.startsWith("★")) {
      current.notes.push(trimmed);
    } else if (trimmed.startsWith('"') || trimmed.startsWith("\u201c") || trimmed.startsWith("\u2018")) {
      current.verse = trimmed.replace(/^["\u201c\u2018]|["\u201d\u2019]$/g, "");
    } else if (!current.verse && !trimmed.startsWith("★")) {
      current.verse = trimmed;
    }
  }
  if (current) blocks.push(current);
  return blocks;
}

export default function Home() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(false);
  const textareaRef = useRef(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = textareaRef.current.scrollHeight + "px";
    }
  }, [input]);

  const showToast = () => {
    setToast(true);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(false), 3500);
  };

  const handleSubmit = async () => {
    if (!input.trim() || loading) return;
    setLoading(true);
    setResult(null);
    setError(null);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "오류가 발생했습니다.");
        setLoading(false);
        return;
      }

      const text = data.text || "";

      if (text.trim() === "INVALID") {
        setLoading(false);
        showToast();
        return;
      }

      const parsed = parseVerses(text);
      setResult(parsed.length > 0 ? parsed : null);
      if (parsed.length === 0) setError("말씀을 불러오지 못했습니다. 다시 시도해 주세요.");
    } catch (e) {
      setError("오류가 발생했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleSubmit();
  };

  const handleReset = () => {
    setInput("");
    setResult(null);
    setError(null);
  };

  return (
    <>
      <Head>
        <title>말씀 상담소</title>
        <meta name="description" content="고민을 나누면 성경 말씀으로 답해드립니다" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@300;400;500&family=Crimson+Pro:ital,wght@0,300;0,400;1,300;1,400&display=swap"
          rel="stylesheet"
        />
      </Head>

      <div style={{ minHeight: "100vh", background: "#F9F5EE", fontFamily: "'Georgia', 'Batang', serif", position: "relative", overflow: "hidden" }}>
        <style>{`
          @keyframes pulse { 0%,100%{opacity:0.3;transform:scale(0.8)} 50%{opacity:1;transform:scale(1)} }
          @keyframes fadeIn { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
          @keyframes float { 0%,100%{transform:translateY(0) rotate(0deg)} 50%{transform:translateY(-8px) rotate(3deg)} }
          @keyframes toastIn { from{opacity:0;transform:translate(-50%,-14px) scale(0.95)} to{opacity:1;transform:translate(-50%,0) scale(1)} }
          textarea { resize: none; outline: none; border: none; }
          textarea:focus { outline: none; }
          .submit-btn { cursor: pointer; transition: all 0.2s; }
          .submit-btn:hover { opacity: 0.85; transform: translateY(-1px); }
          .submit-btn:active { transform: scale(0.97); }
          .reset-btn { cursor: pointer; transition: all 0.2s; }
          .reset-btn:hover { opacity: 0.7; }
          .verse-card { animation: fadeIn 0.5s ease forwards; }
          .verse-card:nth-child(2) { animation-delay: 0.15s; opacity: 0; }
          .leaf-float { animation: float 6s ease-in-out infinite; }
          .leaf-float2 { animation: float 8s ease-in-out infinite; animation-delay: -3s; }
        `}</style>

        {/* Toast */}
        {toast && (
          <div style={{
            position: "fixed", top: 28, left: "50%", transform: "translateX(-50%)",
            zIndex: 999, display: "flex", alignItems: "center", gap: 10,
            background: "#3D3028", color: "#F9F5EE",
            borderRadius: 40, padding: "11px 22px",
            boxShadow: "0 8px 28px rgba(61,48,40,0.25)",
            whiteSpace: "nowrap",
            animation: "toastIn 0.35s cubic-bezier(0.34,1.56,0.64,1) forwards",
          }}>
            <span style={{ fontSize: 15 }}>🌿</span>
            <span style={{ fontFamily: "'Noto Serif KR', serif", fontWeight: 300, fontSize: 13.5, letterSpacing: "0.03em" }}>
              감정이나 고민을 적어주세요
            </span>
          </div>
        )}

        {/* Decorative leaves */}
        <div style={{ position: "fixed", top: 40, right: -10, color: "#8B7355", pointerEvents: "none" }} className="leaf-float">
          <Leaf style={{ width: 80, height: 120, transform: "rotate(20deg)" }} />
        </div>
        <div style={{ position: "fixed", bottom: 80, left: -5, color: "#6B8B5E", pointerEvents: "none" }} className="leaf-float2">
          <Leaf style={{ width: 60, height: 90, transform: "rotate(-15deg)" }} />
        </div>
        <div style={{ position: "fixed", top: "40%", right: 20, color: "#6B8B5E", pointerEvents: "none", opacity: 0.5 }} className="leaf-float">
          <Leaf style={{ width: 40, height: 60, transform: "rotate(35deg)" }} />
        </div>

        <div style={{ maxWidth: 620, margin: "0 auto", padding: "3rem 1.5rem 4rem", position: "relative", zIndex: 1 }}>

          {/* Header */}
          <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 8 }}>
              <div style={{ height: 1, width: 40, background: "linear-gradient(to right, transparent, #8B7355)" }} />
              <span style={{ fontSize: 11, letterSpacing: "0.25em", color: "#8B7355", fontFamily: "'Crimson Pro', serif", fontStyle: "italic" }}>말씀 상담소</span>
              <div style={{ height: 1, width: 40, background: "linear-gradient(to left, transparent, #8B7355)" }} />
            </div>
            <h1 style={{ fontFamily: "'Noto Serif KR', serif", fontWeight: 300, fontSize: 28, color: "#3D3028", margin: "0 0 6px", letterSpacing: "0.05em", lineHeight: 1.3 }}>
              오늘 하루는 어떠셨나요
            </h1>
            <p style={{ fontFamily: "'Noto Serif KR', serif", fontWeight: 300, fontSize: 13.5, color: "#8B7355", margin: 0, lineHeight: 1.8 }}>
              마음속에 품은 고민을 편하게 털어놓으세요
            </p>
          </div>

          {/* Input */}
          {!result && (
            <div style={{ background: "#FFFDF8", border: "1px solid #DDD6C4", borderRadius: 16, padding: "1.5rem", marginBottom: "1.25rem", boxShadow: "0 2px 12px rgba(139,115,85,0.08)" }}>
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder="요즘 어떤 감정이나 고민이 있으신가요? 자유롭게 적어주세요."
                style={{
                  width: "100%", minHeight: 130, background: "transparent",
                  fontFamily: "'Noto Serif KR', serif", fontWeight: 300, fontSize: 15,
                  color: "#3D3028", lineHeight: 1.9, letterSpacing: "0.02em",
                  boxSizing: "border-box",
                }}
              />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 12, paddingTop: 12, borderTop: "1px solid #EDE7D9" }}>
                <span style={{ fontSize: 11.5, color: "#B0A090", fontFamily: "'Crimson Pro', serif", fontStyle: "italic" }}>
                  {input.length > 0 ? `${input.length}자` : "Ctrl+Enter로 전송"}
                </span>
                <button
                  className="submit-btn"
                  onClick={handleSubmit}
                  disabled={!input.trim() || loading}
                  style={{
                    background: input.trim() ? "#6B5A45" : "#C8BFB2",
                    color: "#F9F5EE", border: "none", borderRadius: 10,
                    padding: "8px 22px", fontFamily: "'Noto Serif KR', serif",
                    fontSize: 13.5, fontWeight: 400, letterSpacing: "0.05em",
                    cursor: input.trim() ? "pointer" : "not-allowed",
                  }}
                >
                  말씀 받기
                </button>
              </div>
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div style={{ textAlign: "center", padding: "1rem 0" }}>
              <LoadingDots />
              <p style={{ fontFamily: "'Noto Serif KR', serif", fontWeight: 300, fontSize: 13, color: "#8B7355", marginTop: 4 }}>말씀을 찾고 있습니다…</p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div style={{ background: "#FDF2F2", border: "1px solid #E8C8C8", borderRadius: 12, padding: "1rem 1.25rem", textAlign: "center" }}>
              <p style={{ fontFamily: "'Noto Serif KR', serif", fontSize: 14, color: "#8B4040", margin: 0 }}>{error}</p>
            </div>
          )}

          {/* Results */}
          {result && result.length > 0 && (
            <div>
              <div style={{ background: "#F2EDE4", borderRadius: 12, padding: "0.875rem 1.25rem", marginBottom: "1.5rem", borderLeft: "3px solid #C4B49A" }}>
                <p style={{ fontFamily: "'Noto Serif KR', serif", fontWeight: 300, fontSize: 13.5, color: "#6B5A45", margin: 0, lineHeight: 1.8, whiteSpace: "pre-wrap" }}>
                  {input}
                </p>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: "1.25rem" }}>
                <div style={{ height: 1, flex: 1, background: "linear-gradient(to right, #C4B49A, transparent)" }} />
                <span style={{ fontSize: 11, letterSpacing: "0.2em", color: "#8B7355", fontFamily: "'Crimson Pro', serif", fontStyle: "italic" }}>오늘의 말씀</span>
                <div style={{ height: 1, flex: 1, background: "linear-gradient(to left, #C4B49A, transparent)" }} />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                {result.map((block, i) => (
                  <div key={i} className="verse-card" style={{
                    background: "#FFFDF8", border: "1px solid #DDD6C4",
                    borderRadius: 14, padding: "1.5rem 1.5rem 1.25rem",
                    boxShadow: "0 2px 12px rgba(139,115,85,0.07)",
                  }}>
                    {block.ref && (
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                        <div style={{ width: 3, height: 16, background: "#8B7355", borderRadius: 2 }} />
                        <span style={{ fontFamily: "'Crimson Pro', serif", fontSize: 14, color: "#8B7355", fontWeight: 400, letterSpacing: "0.05em" }}>
                          {block.ref}
                        </span>
                      </div>
                    )}
                    {block.verse && (
                      <p style={{ fontFamily: "'Noto Serif KR', serif", fontWeight: 400, fontSize: 16, color: "#2E2416", lineHeight: 2.1, margin: 0, letterSpacing: "0.03em" }}>
                        {block.verse}
                      </p>
                    )}
                    {block.notes.length > 0 && (
                      <div style={{ marginTop: 14, paddingTop: 12, borderTop: "1px dashed #E0D8CC" }}>
                        {block.notes.map((note, j) => (
                          <p key={j} style={{ fontFamily: "'Noto Serif KR', serif", fontWeight: 300, fontSize: 12.5, color: "#7A6A55", margin: j > 0 ? "6px 0 0" : "0", lineHeight: 1.7 }}>
                            {note}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div style={{ textAlign: "center", marginTop: "2rem" }}>
                <button className="reset-btn" onClick={handleReset} style={{
                  fontFamily: "'Noto Serif KR', serif", fontWeight: 300, fontSize: 13,
                  color: "#8B7355", letterSpacing: "0.08em", padding: "6px 16px",
                  border: "1px solid #DDD6C4", borderRadius: 20, background: "transparent", cursor: "pointer",
                }}>
                  다른 고민 나누기
                </button>
              </div>
            </div>
          )}

          {/* Footer */}
          <div style={{ textAlign: "center", marginTop: "3rem" }}>
            <div style={{ height: 1, background: "linear-gradient(to right, transparent, #C4B49A, transparent)", marginBottom: 12 }} />
            <p style={{ fontFamily: "'Crimson Pro', serif", fontStyle: "italic", fontSize: 12, color: "#B0A090", margin: 0 }}>
              개역한글 성경
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
