/**
 * SakhiAssistant.jsx
 * Global Sakhi AI chat assistant.
 *
 * Features:
 * - Opens expanded by default.
 * - Automatically minimizes after the configured scroll threshold.
 * - Automatically expands when scrolling back above the threshold.
 * - Keeps chat scrolling inside the message area (never scrolls the page).
 * - Uses the SHIELD backend /api/chat endpoint for AI responses.
 *
 * Voice input and text-to-speech have intentionally been removed to keep
 * this version focused and avoid browser-permission / speech API issues.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import "./ChatBot.css";

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3001";

const WELCOME_TEXT =
  "Namaste! I am Sakhi AI 🌸, your gender equity companion. Ask me about girl child education, women's health, safety, government schemes, or ways to bridge the gender gap.";

const SUGGESTIONS = [
  "What is Beti Bachao Beti Padhao?",
  "How can we improve the sex ratio?",
  "Explain Sukanya Samriddhi Yojana",
  "What are women's employment rights in India?",
  "How can child marriage be prevented?",
  "How can technology support women empowerment?",
];

const createMessage = (role, text, isError = false) => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
  role,
  text,
  time: new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  }),
  isError,
});

async function callGemini(message, history) {
  const response = await fetch(`${API_BASE}/api/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message,
      history,
    }),
  });

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error("The server returned an invalid response.");
  }

  if (!response.ok) {
    throw new Error(data?.error || `Request failed (${response.status}).`);
  }

  if (typeof data?.reply !== "string" || !data.reply.trim()) {
    throw new Error("The server did not return a valid reply.");
  }

  return data.reply.trim();
}

export default function SakhiAssistant({
  inline = false,
  autoMinimizeOnScroll = false,
  collapseAfter = 350,
}) {
  const [minimized, setMinimized] = useState(false);
  const [messages, setMessages] = useState(() => [
    createMessage("bot", WELCOME_TEXT),
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const messagesRef = useRef(null);
  const inputRef = useRef(null);
  const historyRef = useRef([]);
  const sendingRef = useRef(false);

  /*
   * Automatically minimize on scroll down and expand on scroll up.
   * The initial state is also checked when the component mounts.
   */
  useEffect(() => {
    if (!autoMinimizeOnScroll || inline) {
      setMinimized(false);
      return undefined;
    }

    let animationFrameId = null;

    const updateMinimizedState = () => {
      const shouldMinimize = window.scrollY > collapseAfter;
      setMinimized(shouldMinimize);
      animationFrameId = null;
    };

    const handleScroll = () => {
      if (animationFrameId !== null) return;

      animationFrameId = window.requestAnimationFrame(
        updateMinimizedState
      );
    };

    // Apply the correct state on first render / page restoration.
    updateMinimizedState();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);

      if (animationFrameId !== null) {
        window.cancelAnimationFrame(animationFrameId);
      }
    };
  }, [autoMinimizeOnScroll, collapseAfter, inline]);

  /*
   * Scroll only the chatbot's own message list.
   * Do not use scrollIntoView(), because it can move the whole page.
   */
  useEffect(() => {
    const container = messagesRef.current;

    if (!container || minimized) return;

    container.scrollTop = container.scrollHeight;
  }, [messages, loading, minimized]);

  const processMessage = useCallback(
    async (rawText) => {
      const text = rawText.trim();

      if (!text || sendingRef.current) return;

      sendingRef.current = true;
      setLoading(true);

      const userMessage = createMessage("user", text);

      setMessages((previous) => [...previous, userMessage]);
      setInput("");

      const currentHistory = [...historyRef.current];

      try {
        const reply = await callGemini(text, currentHistory);

        historyRef.current = [
          ...currentHistory,
          { role: "user", text },
          { role: "model", text: reply },
        ];

        setMessages((previous) => [
          ...previous,
          createMessage("bot", reply),
        ]);
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.";

        setMessages((previous) => [
          ...previous,
          createMessage(
            "bot",
            `Sorry, I couldn't get a response. ${message}`,
            true
          ),
        ]);
      } finally {
        sendingRef.current = false;
        setLoading(false);
      }
    },
    []
  );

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

  const handleClearChat = () => {
    if (sendingRef.current) return;

    historyRef.current = [];
    setMessages([createMessage("bot", WELCOME_TEXT)]);
    setInput("");
  };

  const handleSuggestion = (suggestion) => {
    if (loading) return;
    processMessage(suggestion);
  };

  const panelClassName = [
    "sakhi-panel",
    inline ? "sakhi-inline" : "",
    minimized ? "sakhi-minimized" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const statusText = loading
    ? "Thinking..."
    : "Gender Equity Assistant";

  return (
    <div className="sakhi-root">
      <section
        className={panelClassName}
        aria-label="Sakhi AI chat assistant"
      >
        {/* Header */}
        <header
          className={`sakhi-header ${minimized ? "sakhi-minimized-hdr" : ""
            }`}
        >
          <div style={{ display: "flex", alignItems: "center", minWidth: 0 }}>
            <div className="sakhi-avatar">
              <span role="img" aria-label="Lotus">
                🌸
              </span>
              <span
                className={`sakhi-dot ${loading ? "loading" : ""}`}
              />
            </div>

            <div className="sakhi-hinfo">
              <div className="sakhi-hname">Sakhi AI</div>
              <div className="sakhi-hstatus">{statusText}</div>
            </div>
          </div>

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
                onClick={() => setMinimized((previous) => !previous)}
                title={minimized ? "Expand chat" : "Minimize chat"}
                aria-label={minimized ? "Expand chat" : "Minimize chat"}
                aria-expanded={!minimized}
              >
                {minimized ? "▲" : "▼"}
              </button>
            )}
          </div>
        </header>

        {/* Chat content is hidden while minimized. */}
        {!minimized && (
          <>
            <div className="sakhi-langstrip">
              <span className="sakhi-lchip">English</span>
              <span className="sakhi-lchip">Hindi</span>
              <span className="sakhi-lchip">Hinglish</span>
            </div>

            <div className="sakhi-msgs" ref={messagesRef}>
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`sakhi-row ${message.role === "user" ? "sakhi-user" : ""
                    }`}
                >
                  <div className={`sakhi-mavatar ${message.role}`}>
                    {message.role === "bot" ? "🌸" : "👤"}
                  </div>

                  <div className="sakhi-mcontent">
                    <div
                      className={`sakhi-bubble ${message.role} ${message.isError ? "error" : ""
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
                            : "flex-start",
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
                  <div className="sakhi-mavatar bot">🌸</div>
                  <div className="sakhi-tbubble">
                    <span className="sakhi-tdot" />
                    <span className="sakhi-tdot" />
                    <span className="sakhi-tdot" />
                  </div>
                </div>
              )}
            </div>

            {messages.length === 1 && (
              <div className="sakhi-chips">
                <div className="sakhi-chips-lbl">
                  Suggested questions
                </div>

                <div className="sakhi-chips-row">
                  {SUGGESTIONS.map((suggestion) => (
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

            {/* Message input */}
            <div className="sakhi-inputarea">
              <div className="sakhi-inputrow">
                <textarea
                  ref={inputRef}
                  className="sakhi-textarea"
                  value={input}
                  rows={1}
                  placeholder="Type your message..."
                  aria-label="Type your message"
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={loading}
                  onInput={(event) => {
                    event.currentTarget.style.height = "auto";
                    event.currentTarget.style.height = `${Math.min(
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
