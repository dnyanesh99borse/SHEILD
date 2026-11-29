
import { useCallback, useEffect, useRef, useState } from "react";
import "./ChatBot.css";
import { useLocation } from "react-router-dom";

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3001";

const WELCOME_TEXT =
  "Namaste! I am Sakhi AI 🌸, your gender equity companion. Ask me about girl child education, women's health, safety, government schemes, or ways to bridge the gender gap.";

const SUGGESTIONS = [
  "What is Beti Bachao Beti Padhao?",
  "Explain Sukanya Samriddhi Yojana",
  "What are women's employment rights in India?",
  "How can child marriage be prevented?",
  "How can technology support women empowerment?"
];

const createMessage = (role, text, isError = false) => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
  role,
  text,
  time: new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  }),
  isError
});

/* ================= GEMINI API ================= */

async function callGemini(message, history) {
  const response = await fetch(`${API_BASE}/api/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      message,
      history
    })
  });

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error("The server returned an invalid response.");
  }

  if (!response.ok) {
    throw new Error(
      data?.error || `Request failed (${response.status}).`
    );
  }

  if (typeof data?.reply !== "string" || !data.reply.trim()) {
    throw new Error("The server did not return a valid reply.");
  }

  return data.reply.trim();
}

/* ================= MAIN COMPONENT ================= */

export default function SakhiAssistant({
  inline = false,
  autoMinimizeOnScroll = false,
  collapseAfter = 350
}) {

  // Calculate the initial state without updating state inside an effect.
  const [minimized, setMinimized] = useState(() => {
    if (
      typeof window === "undefined" ||
      inline ||
      !autoMinimizeOnScroll
    ) {
      return false;
    }

    return window.scrollY > collapseAfter;
  });

  const [messages, setMessages] = useState(() => [
    createMessage("bot", WELCOME_TEXT)
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const messagesRef = useRef(null);
  const historyRef = useRef([]);
  const sendingRef = useRef(false);


  //====================== Track page navigation ============================
  const location = useLocation();
  const [previousPath, setPreviousPath] = useState(location.pathname);

  if (previousPath !== location.pathname) {
    setPreviousPath(location.pathname);
    setMinimized(location.pathname !== "/");
  }

  /* ================= AUTO MINIMIZE ON SCROLL ================= */

  useEffect(() => {
    if (!autoMinimizeOnScroll || inline || location.pathname !== "/") {
      return undefined;
    }

    let animationFrameId = null;

    const handleScroll = () => {
      if (animationFrameId !== null) return;

      animationFrameId = window.requestAnimationFrame(() => {
        const shouldMinimize = window.scrollY > collapseAfter;

        setMinimized(previous =>
          previous === shouldMinimize ? previous : shouldMinimize
        );

        animationFrameId = null;
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);

      if (animationFrameId !== null) {
        window.cancelAnimationFrame(animationFrameId);
      }
    };
  }, [autoMinimizeOnScroll, collapseAfter, inline, location.pathname]);

  /* ================= INTERNAL CHAT SCROLL ================= */

  useEffect(() => {
    const container = messagesRef.current;

    if (!container || minimized) return;

    container.scrollTop = container.scrollHeight;
  }, [messages, loading, minimized]);

  /* ================= SEND MESSAGE ================= */

  const processMessage = useCallback(async (rawText) => {
    const text = rawText.trim();

    if (!text || sendingRef.current) return;

    sendingRef.current = true;
    setLoading(true);
    setInput("");

    setMessages(previous => [
      ...previous,
      createMessage("user", text)
    ]);

    const currentHistory = [...historyRef.current];

    try {
      const reply = await callGemini(text, currentHistory);

      historyRef.current = [
        ...currentHistory,
        { role: "user", text },
        { role: "model", text: reply }
      ];

      setMessages(previous => [
        ...previous,
        createMessage("bot", reply)
      ]);

    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.";

      setMessages(previous => [
        ...previous,
        createMessage(
          "bot",
          `Sorry, I couldn't get a response. ${errorMessage}`,
          true
        )
      ]);

    } finally {
      sendingRef.current = false;
      setLoading(false);
    }
  }, []);

  /* ================= INPUT HANDLERS ================= */

  const handleSend = () => {
    if (!input.trim() || loading) return;
    processMessage(input);
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  const handleSuggestion = (suggestion) => {
    if (loading) return;
    processMessage(suggestion);
  };

  /* ================= CLEAR CHAT ================= */

  const handleClearChat = () => {
    if (sendingRef.current) return;

    historyRef.current = [];
    setMessages([createMessage("bot", WELCOME_TEXT)]);
    setInput("");
  };

  /* ================= CIRCULAR MINIMIZED BUTTON ================= */

  const panelStyle = minimized
    ? {
      position: "fixed",
      right: "28px",
      bottom: "28px",
      width: "68px",
      height: "68px",
      minWidth: "68px",
      minHeight: "68px",
      maxWidth: "68px",
      maxHeight: "68px",
      padding: 0,
      borderRadius: "50%",
      overflow: "hidden",
      background: "linear-gradient(135deg, #d4a843, #2a9d8f)",
      border: "2px solid rgba(212, 168, 67, 0.7)",
      boxShadow: "0 5px 25px rgba(0,0,0,0.35)",
      cursor: "pointer",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      animation: "none",
      transition: "transform 0.25s ease, box-shadow 0.25s ease"
    }
    : {};

  const headerStyle = minimized
    ? {
      width: "100%",
      height: "100%",
      minHeight: 0,
      padding: 0,
      margin: 0,
      border: "none",
      borderRadius: "50%",
      background: "transparent",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      cursor: "pointer"
    }
    : {};

  const avatarStyle = minimized
    ? {
      width: "46px",
      height: "46px",
      minWidth: "46px",
      margin: 0,
      borderRadius: "50%",
      fontSize: "25px",
      background: "rgba(255,255,255,0.18)",
      boxShadow: "none"
    }
    : {};

  const panelClassName = [           /*=================== FOR HERO SECTION SAKHI GLASS EFFECT ============================ */
    "sakhi-panel",
    inline ? "sakhi-inline" : "",
    minimized ? "sakhi-minimized" : "",
    location.pathname === "/" && !minimized ? "sakhi-hero-glass" : ""
  ].filter(Boolean).join(" ");

  const statusText = loading
    ? "Thinking..."
    : "Gender Equity Assistant";

  /* ================= RENDER ================= */

  return (
    <div className="sakhi-root">

      <section
        className={panelClassName}
        style={panelStyle}
        aria-label="Sakhi AI chat assistant"
      >

        {/* HEADER */}

        <header
          className={`sakhi-header ${minimized ? "sakhi-minimized-hdr" : ""
            }`}
          style={headerStyle}
          onClick={minimized ? () => setMinimized(false) : undefined}
          onKeyDown={
            minimized
              ? event => {
                if (
                  event.key === "Enter" ||
                  event.key === " "
                ) {
                  event.preventDefault();
                  setMinimized(false);
                }
              }
              : undefined
          }
          role={minimized ? "button" : undefined}
          tabIndex={minimized ? 0 : undefined}
          title={minimized ? "Open Sakhi AI" : "Sakhi AI"}
        >

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              minWidth: 0
            }}
          >

            <div
              className="sakhi-avatar"
              style={avatarStyle}
            >
              <span role="img" aria-label="Lotus">
                🌸
              </span>

              {!minimized && (
                <span
                  className={`sakhi-dot ${loading ? "loading" : ""
                    }`}
                />
              )}
            </div>

            {!minimized && (
              <div className="sakhi-hinfo">
                <div className="sakhi-hname">
                  Sakhi AI
                </div>

                <div className="sakhi-hstatus">
                  {statusText}
                </div>
              </div>
            )}

          </div>

          {!minimized && (
            <div className="sakhi-hbtns">

              <button
                type="button"
                className="sakhi-hbtn"
                onClick={handleClearChat}
                disabled={loading}
                title="Clear conversation"
                aria-label="Clear conversation"
              >
                🗑
              </button>

              {!inline && (
                <button
                  type="button"
                  className="sakhi-hbtn"
                  onClick={() => setMinimized(true)}
                  title="Minimize chat"
                  aria-label="Minimize chat"
                >
                  ▼
                </button>
              )}

            </div>
          )}

        </header>

        {/* CHAT CONTENT */}

        {!minimized && (
          <>

            <div className="sakhi-langstrip">
              <span className="sakhi-lchip">English</span>
              <span className="sakhi-lchip">Hindi</span>
              <span className="sakhi-lchip">Hinglish</span>
            </div>

            {/* MESSAGES */}

            <div
              className="sakhi-msgs"
              ref={messagesRef}
            >

              {messages.map(message => (
                <div
                  key={message.id}
                  className={`sakhi-row ${message.role === "user"
                    ? "sakhi-user"
                    : ""
                    }`}
                >

                  <div className={`sakhi-mavatar ${message.role}`}>
                    {message.role === "bot" ? "🌸" : "👤"}
                  </div>

                  <div className="sakhi-mcontent">

                    <div
                      className={`sakhi-bubble ${message.role
                        } ${message.isError ? "error" : ""
                        }`}
                    >
                      {message.text}
                    </div>

                    <div
                      className="sakhi-mmeta"
                      style={{
                        justifyContent:
                          message.role === "user"
                            ? "flex-end"
                            : "flex-start"
                      }}
                    >
                      <span className="sakhi-mtime">
                        {message.time}
                      </span>
                    </div>

                  </div>
                </div>
              ))}

              {loading && (
                <div className="sakhi-typing">
                  <div className="sakhi-mavatar bot">
                    🌸
                  </div>

                  <div className="sakhi-tbubble">
                    <span className="sakhi-tdot" />
                    <span className="sakhi-tdot" />
                    <span className="sakhi-tdot" />
                  </div>
                </div>
              )}

            </div>

            {/* SUGGESTED QUESTIONS */}

            {messages.length === 1 && (
              <div className="sakhi-chips">

                <div className="sakhi-chips-lbl">
                  Suggested questions
                </div>

                <div className="sakhi-chips-row">

                  {SUGGESTIONS.map(suggestion => (
                    <button
                      type="button"
                      key={suggestion}
                      className="sakhi-chip"
                      onClick={() => handleSuggestion(suggestion)}
                      disabled={loading}
                    >
                      {suggestion}
                    </button>
                  ))}

                </div>
              </div>
            )}

            {/* INPUT AREA */}

            <div className="sakhi-inputarea">

              <div className="sakhi-inputrow">

                <textarea
                  className="sakhi-textarea"
                  value={input}
                  rows={1}
                  placeholder="Type your message..."
                  aria-label="Type your message"
                  onChange={event => setInput(event.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={loading}
                  onInput={event => {
                    event.currentTarget.style.height = "auto";

                    event.currentTarget.style.height =
                      `${Math.min(
                        event.currentTarget.scrollHeight,
                        76
                      )}px`;
                  }}
                />

                <button
                  type="button"
                  className={`sakhi-abtn sakhi-sendbtn ${input.trim() && !loading ? "ready" : ""
                    }`}
                  onClick={handleSend}
                  disabled={!input.trim() || loading}
                  title="Send message"
                  aria-label="Send message"
                >
                  ➤
                </button>

              </div>

              <div className="sakhi-footer">
                Sakhi AI · Gender Equity Assistant
              </div>

            </div>

          </>
        )}

      </section>

    </div>
  );
}
