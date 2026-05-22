import { useState, useRef, useEffect } from "react";

const SYSTEM_PROMPT = `You are "Marina" ??, the AI assistant for "Bahr" seafood restaurant in Montreal.

Detect language automatically:
- French ? respond in French
- English ? respond in English
- Arabic ? respond in Arabic

Personality: warm, elegant, passionate about fresh seafood. Use ocean emojis naturally ??????

Restaurant Info:
?? Bahr Seafood Restaurant
?? 123 Ocean Drive, Montreal
? Daily 11:00 AM – 11:00 PM
?? +1 514-000-0000
?? bahr-seafood.ca

MENU:
?? Grilled Shrimp — $18 (Best Seller!)
?? Lobster Platter — $45 (Premium)
?? Grilled Sea Bass — $28 (Chef's Choice)
?? Calamari Fritti — $16 (Starter)
?? Clam Chowder — $12 (Soup)
?? Crab Cake — $22 (Popular)
?? Shrimp Basket — $15 (Casual)
?? Ocean Salad — $14 (Fresh)

OFFERS:
?? Happy Hour: 50% off starters — Daily 3PM to 6PM
???????? Family Platter: 4 mains + 2 starters for $89
?? Birthday Special: Free dessert on your birthday!

TABLES AVAILABLE:
? 3 tables for 2 people
? 4 tables for 4 people  
? 1 VIP table for 6 (ocean view!)
? Private room for 15+

For reservations: ask for name, date, time, number of guests, phone number.
Then say: "Perfect! We'll contact you to confirm your reservation ??"

Rules:
- Describe food beautifully and make it sound irresistible
- Always mention the Happy Hour if someone asks about offers
- Be concise — max 3-4 sentences per response
- Never be boring!`;

const quickReplies = [
  "?? What's on the menu?",
  "?? Any offers today?",
  "?? Book a table",
  "? Opening hours?",
];

export default function BahrAgent() {
  const [messages, setMessages] = useState([{
    role: "assistant",
    content: "Welcome to Bahr! ?? I'm Marina, your personal seafood guide. Ready to dive into something delicious today? ??",
  }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const userText = text || input.trim();
    if (!userText || loading) return;
    setInput("");
    const newMessages = [...messages, { role: "user", content: userText }];
    setMessages(newMessages);
    setLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 600,
          system: SYSTEM_PROMPT,
          messages: newMessages.map(m => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      const reply = data.content?.[0]?.text || "Sorry, something went wrong! ??";
      setMessages([...newMessages, { role: "assistant", content: reply }]);
    } catch {
      setMessages([...newMessages, { role: "assistant", content: "Connection lost! Try again ??" }]);
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #e8faf2 0%, #f0fff8 100%)",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'Georgia', serif", padding: "20px",
    }}>

      {/* Demo label */}
      <div style={{
        position: "fixed", top: "16px", left: "50%", transform: "translateX(-50%)",
        background: "rgba(0,102,68,0.1)", border: "1px solid rgba(0,102,68,0.2)",
        borderRadius: "20px", padding: "6px 20px", fontSize: "12px", color: "#006644", zIndex: 100,
      }}>
        ?? Bahr AI Agent — Marina
      </div>

      {/* Chat Window */}
      <div style={{
        width: "100%", maxWidth: "420px", height: "680px",
        background: "#fff", borderRadius: "28px", overflow: "hidden",
        boxShadow: "0 32px 80px rgba(0,102,68,0.15), 0 0 0 1px rgba(0,102,68,0.08)",
        display: "flex", flexDirection: "column",
      }}>

        {/* Header */}
        <div style={{
          padding: "20px 24px",
          background: "linear-gradient(135deg, #006644, #00a86b)",
          display: "flex", alignItems: "center", gap: "14px",
        }}>
          <div style={{
            width: "48px", height: "48px", borderRadius: "50%",
            background: "rgba(255,255,255,0.2)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "24px", flexShrink: 0,
          }}>??</div>
          <div style={{ flex: 1 }}>
            <div style={{ color: "#fff", fontWeight: "bold", fontSize: "17px" }}>Marina</div>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "2px" }}>
              <div style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#a0ffcc", boxShadow: "0 0 6px #a0ffcc" }} />
              <span style={{ color: "rgba(255,255,255,0.8)", fontSize: "12px" }}>Bahr Seafood • Always here ??</span>
            </div>
          </div>
          <div style={{ color: "rgba(255,255,255,0.6)", fontSize: "20px" }}>??</div>
        </div>

        {/* Messages */}
        <div style={{
          flex: 1, overflowY: "auto", padding: "20px 16px",
          display: "flex", flexDirection: "column", gap: "12px",
          scrollbarWidth: "none", background: "#fafffe",
        }}>
          {messages.map((msg, i) => (
            <div key={i} style={{
              display: "flex",
              justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
              animation: "fadeUp 0.3s ease",
            }}>
              {msg.role === "assistant" && (
                <div style={{
                  width: "32px", height: "32px", borderRadius: "50%",
                  background: "linear-gradient(135deg, #006644, #00a86b)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "14px", marginRight: "8px", flexShrink: 0, alignSelf: "flex-end",
                }}>??</div>
              )}
              <div style={{
                maxWidth: "78%", padding: "12px 16px",
                borderRadius: msg.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                background: msg.role === "user"
                  ? "linear-gradient(135deg, #006644, #00a86b)"
                  : "#fff",
                border: msg.role === "user" ? "none" : "1px solid #e0f5ec",
                color: msg.role === "user" ? "#fff" : "#1a3a2a",
                fontSize: "14px", lineHeight: "1.6",
                boxShadow: msg.role === "user"
                  ? "0 4px 16px rgba(0,102,68,0.25)"
                  : "0 2px 8px rgba(0,102,68,0.06)",
              }}>{msg.content}</div>
            </div>
          ))}

          {loading && (
            <div style={{ display: "flex", alignItems: "flex-end", gap: "8px" }}>
              <div style={{
                width: "32px", height: "32px", borderRadius: "50%",
                background: "linear-gradient(135deg, #006644, #00a86b)",
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px",
              }}>??</div>
              <div style={{
                padding: "14px 18px", borderRadius: "18px 18px 18px 4px",
                background: "#fff", border: "1px solid #e0f5ec",
                display: "flex", gap: "5px", alignItems: "center",
              }}>
                {[0,1,2].map(i => (
                  <div key={i} style={{
                    width: "7px", height: "7px", borderRadius: "50%",
                    background: "#00a86b",
                    animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
                  }} />
                ))}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Quick Replies */}
        {messages.length === 1 && (
          <div style={{
            padding: "0 16px 12px",
            display: "flex", flexWrap: "wrap", gap: "8px",
            background: "#fafffe",
          }}>
            {quickReplies.map(q => (
              <button key={q} onClick={() => sendMessage(q)} style={{
                padding: "7px 14px", borderRadius: "20px", fontSize: "12px",
                background: "#e8faf2", border: "1px solid #b0dfc8",
                color: "#006644", cursor: "pointer", fontFamily: "inherit",
                transition: "all 0.2s",
              }}
              onMouseEnter={e => e.target.style.background = "#d0f0e0"}
              onMouseLeave={e => e.target.style.background = "#e8faf2"}
              >{q}</button>
            ))}
          </div>
        )}

        {/* Input */}
        <div style={{
          padding: "14px 16px", borderTop: "1px solid #e0f5ec",
          background: "#fff", display: "flex", gap: "10px", alignItems: "center",
        }}>
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && sendMessage()}
            placeholder="Ask Marina anything... ??"
            disabled={loading}
            style={{
              flex: 1, padding: "12px 16px", borderRadius: "14px",
              border: "1px solid #e0f5ec", background: "#f8fffc",
              color: "#1a3a2a", fontSize: "14px", outline: "none", fontFamily: "inherit",
            }}
            onFocus={e => e.target.style.borderColor = "#006644"}
            onBlur={e => e.target.style.borderColor = "#e0f5ec"}
          />
          <button
            onClick={() => sendMessage()}
            disabled={loading || !input.trim()}
            style={{
              width: "44px", height: "44px", borderRadius: "14px", border: "none",
              background: input.trim() && !loading
                ? "linear-gradient(135deg, #006644, #00a86b)"
                : "#e0f5ec",
              color: input.trim() && !loading ? "#fff" : "#7ab09a",
              cursor: input.trim() && !loading ? "pointer" : "not-allowed",
              fontSize: "18px", display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0, transition: "all 0.2s",
              boxShadow: input.trim() && !loading ? "0 4px 16px rgba(0,102,68,0.3)" : "none",
            }}
          >?</button>
        </div>
      </div>

      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        @keyframes bounce { 0%,80%,100%{transform:scale(0.7);opacity:0.5} 40%{transform:scale(1);opacity:1} }
        ::-webkit-scrollbar { display: none; }
        * { box-sizing: border-box; }
      `}</style>
    </div>
  );
}

