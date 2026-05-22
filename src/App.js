import { useState, useRef, useEffect } from "react";

const MENU = [
  { emoji: "🦐", name: "Grilled Shrimp", price: "$18", tag: "Best Seller", desc: "Juicy shrimp grilled to perfection" },
  { emoji: "🦞", name: "Lobster Platter", price: "$45", tag: "Premium", desc: "Fresh Atlantic lobster" },
  { emoji: "🐟", name: "Grilled Sea Bass", price: "$28", tag: "Chef's Choice", desc: "Tender sea bass with herbs" },
  { emoji: "🦑", name: "Calamari Fritti", price: "$16", tag: "Starter", desc: "Crispy fried calamari" },
  { emoji: "🐚", name: "Clam Chowder", price: "$12", tag: "Soup", desc: "Creamy New England style" },
  { emoji: "🦀", name: "Crab Cake", price: "$22", tag: "Popular", desc: "House-made with fresh crab" },
  { emoji: "🍤", name: "Shrimp Basket", price: "$15", tag: "Casual", desc: "Golden fried shrimp & fries" },
  { emoji: "🥗", name: "Ocean Salad", price: "$14", tag: "Fresh", desc: "Mixed seafood on greens" },
];

const OFFERS = [
  { emoji: "🎉", title: "Happy Hour", desc: "50% off starters — Daily 3PM to 6PM", color: "#00875a" },
  { emoji: "👨‍👩‍👧", title: "Family Platter", desc: "4 mains + 2 starters for $89", color: "#006644" },
  { emoji: "🎂", title: "Birthday Special", desc: "Free dessert on your birthday!", color: "#00a86b" },
];

const SYSTEM_PROMPT = `You are "Marina" 🌊, the AI assistant for "Bahr" seafood restaurant in Montreal.
Detect language automatically: French → French, English → English, Arabic → Arabic.
Personality: warm, elegant, passionate about fresh seafood. Use ocean emojis 🌊🦐🐟
Restaurant: Bahr Seafood | 123 Ocean Drive Montreal | Daily 11AM-11PM | +1 514-000-0000
MENU: Grilled Shrimp $18, Lobster Platter $45, Sea Bass $28, Calamari $16, Clam Chowder $12, Crab Cake $22, Shrimp Basket $15, Ocean Salad $14
OFFERS: Happy Hour 3-6PM 50% off starters! Family Platter $89. Free dessert on birthday!
TABLES: 3x(2ppl) 4x(4ppl) 1x VIP(6ppl) ocean view!
For reservations ask: name, date, time, guests, phone. Keep responses to 3-4 sentences max!`;

const quickReplies = ["🦐 Menu?", "💰 Offers?", "🪑 Book table", "⏰ Hours?"];

export default function BahrComplete() {
  const [tab, setTab] = useState("home");
  const [reserveOpen, setReserveOpen] = useState(false);
  const [form, setForm] = useState({ name: "", date: "", time: "", guests: "2", phone: "" });
  const [submitted, setSubmitted] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState([{ role: "assistant", content: "Welcome to Bahr! 🌊 I'm Marina, your seafood guide. Ready to dive in? 🦐" }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [unread, setUnread] = useState(1);
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);
  useEffect(() => { if (chatOpen) setUnread(0); }, [chatOpen]);

  const handleSubmit = () => {
    if (form.name && form.date && form.time && form.phone) {
      setSubmitted(true);
      setTimeout(() => { setReserveOpen(false); setSubmitted(false); setForm({ name: "", date: "", time: "", guests: "2", phone: "" }); }, 3000);
    }
  };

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
      const reply = data.content?.[0]?.text || "Sorry, try again! 🌊";
      setMessages([...newMessages, { role: "assistant", content: reply }]);
    } catch {
      setMessages([...newMessages, { role: "assistant", content: "Connection lost! Try again 🌊" }]);
    }
    setLoading(false);
  };

  return (
    <div style={{ fontFamily: "'Georgia', serif", background: "#f8fffc", minHeight: "100vh", color: "#1a3a2a" }}>

      {/* NAV */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, background: "rgba(255,255,255,0.97)", borderBottom: "2px solid #e0f5ec", padding: "0 40px", display: "flex", alignItems: "center", justifyContent: "space-between", height: "64px", boxShadow: "0 2px 20px rgba(0,135,90,0.08)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <span style={{ fontSize: "28px" }}>🌊</span>
          <div>
            <span style={{ fontSize: "22px", fontWeight: "900", color: "#006644", letterSpacing: "2px" }}>BAHR</span>
            <span style={{ fontSize: "11px", color: "#5a9a7a", display: "block", letterSpacing: "3px", marginTop: "-4px" }}>SEAFOOD RESTAURANT</span>
          </div>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          {["home", "menu", "offers", "contact"].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{ padding: "8px 16px", borderRadius: "20px", border: "none", cursor: "pointer", background: tab === t ? "#006644" : "transparent", color: tab === t ? "#fff" : "#5a9a7a", fontSize: "13px", textTransform: "capitalize", fontFamily: "inherit", fontWeight: tab === t ? "bold" : "normal", transition: "all 0.2s" }}>{t}</button>
          ))}
          <button onClick={() => setReserveOpen(true)} style={{ padding: "8px 20px", borderRadius: "20px", border: "2px solid #006644", background: "transparent", color: "#006644", fontSize: "13px", fontWeight: "bold", cursor: "pointer", fontFamily: "inherit", marginLeft: "8px" }}>Reserve 🪑</button>
        </div>
      </nav>

      <div style={{ paddingTop: "64px" }}>

        {/* HOME */}
        {tab === "home" && (
          <div>
            <div style={{ minHeight: "92vh", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", textAlign: "center", padding: "60px 20px", background: "linear-gradient(180deg, #e8faf2 0%, #f8fffc 100%)", position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "4px", background: "linear-gradient(90deg, #006644, #00a86b, #006644)" }} />
              <div style={{ fontSize: "80px", marginBottom: "16px", animation: "float 4s ease-in-out infinite" }}>🌊</div>
              <h1 style={{ fontSize: "clamp(56px, 9vw, 110px)", fontWeight: "900", margin: "0 0 8px", color: "#006644", lineHeight: 0.95, letterSpacing: "-2px" }}>BAHR</h1>
              <p style={{ fontSize: "16px", color: "#5a9a7a", letterSpacing: "6px", marginBottom: "24px", textTransform: "uppercase" }}>Fresh · Ocean · Pure</p>
              <p style={{ fontSize: "18px", color: "#3a6a5a", maxWidth: "480px", lineHeight: 1.7, marginBottom: "48px" }}>Where the ocean meets your table. Every dish tells a story of freshness, crafted with passion from the sea.</p>
              <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", justifyContent: "center" }}>
                <button onClick={() => setTab("menu")} style={{ padding: "16px 36px", borderRadius: "50px", background: "linear-gradient(135deg, #006644, #00a86b)", border: "none", color: "#fff", fontSize: "16px", fontWeight: "bold", cursor: "pointer", fontFamily: "inherit", boxShadow: "0 8px 24px rgba(0,102,68,0.3)" }}>Explore Menu 🦐</button>
                <button onClick={() => setReserveOpen(true)} style={{ padding: "16px 36px", borderRadius: "50px", background: "transparent", border: "2px solid #006644", color: "#006644", fontSize: "16px", fontWeight: "bold", cursor: "pointer", fontFamily: "inherit" }}>Book a Table 🪑</button>
              </div>
              <div style={{ display: "flex", gap: "56px", marginTop: "80px", flexWrap: "wrap", justifyContent: "center" }}>
                {[["500+", "Daily Guests"], ["25+", "Fresh Dishes"], ["4.9 ⭐", "Rating"], ["15+", "Years of Ocean"]].map(([n, l]) => (
                  <div key={l} style={{ textAlign: "center" }}>
                    <div style={{ fontSize: "28px", fontWeight: "bold", color: "#006644" }}>{n}</div>
                    <div style={{ fontSize: "12px", color: "#7ab09a", marginTop: "4px", letterSpacing: "1px" }}>{l}</div>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ padding: "80px 40px", background: "#fff" }}>
              <div style={{ maxWidth: "900px", margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "32px" }}>
                {[["🌊", "Daily Fresh", "Every ingredient sourced fresh from the ocean daily"], ["👨‍🍳", "Master Chefs", "20+ years of seafood expertise"], ["🌿", "Sustainable", "Eco-friendly fishing always"], ["🚚", "Fast Delivery", "Fresh seafood to your door"]].map(([e, t, d]) => (
                  <div key={t} style={{ textAlign: "center", padding: "32px 20px", borderRadius: "20px", border: "1px solid #e0f5ec" }}>
                    <div style={{ fontSize: "40px", marginBottom: "16px" }}>{e}</div>
                    <div style={{ fontSize: "16px", fontWeight: "bold", color: "#006644", marginBottom: "8px" }}>{t}</div>
                    <div style={{ fontSize: "13px", color: "#7ab09a", lineHeight: 1.6 }}>{d}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* MENU */}
        {tab === "menu" && (
          <div style={{ maxWidth: "960px", margin: "0 auto", padding: "60px 20px" }}>
            <div style={{ textAlign: "center", marginBottom: "48px" }}>
              <h2 style={{ fontSize: "48px", color: "#006644", margin: "0 0 8px" }}>Our Menu 🦐</h2>
              <p style={{ color: "#7ab09a", fontSize: "16px" }}>Freshly caught, masterfully crafted</p>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "20px" }}>
              {MENU.map(item => (
                <div key={item.name} style={{ background: "#fff", border: "1px solid #e0f5ec", borderRadius: "20px", padding: "28px", transition: "all 0.3s", cursor: "pointer", boxShadow: "0 2px 12px rgba(0,102,68,0.05)" }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = "#006644"; e.currentTarget.style.transform = "translateY(-4px)"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "#e0f5ec"; e.currentTarget.style.transform = "translateY(0)"; }}>
                  <div style={{ fontSize: "48px", marginBottom: "12px" }}>{item.emoji}</div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: "6px" }}>
                    <span style={{ fontSize: "17px", fontWeight: "bold", color: "#1a3a2a" }}>{item.name}</span>
                    <span style={{ fontSize: "20px", color: "#006644", fontWeight: "bold" }}>{item.price}</span>
                  </div>
                  <p style={{ fontSize: "13px", color: "#7ab09a", marginBottom: "12px", lineHeight: 1.5 }}>{item.desc}</p>
                  <span style={{ fontSize: "11px", padding: "3px 10px", borderRadius: "20px", background: "#e8faf2", color: "#006644", fontWeight: "bold" }}>{item.tag}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* OFFERS */}
        {tab === "offers" && (
          <div style={{ maxWidth: "760px", margin: "0 auto", padding: "60px 20px" }}>
            <div style={{ textAlign: "center", marginBottom: "48px" }}>
              <h2 style={{ fontSize: "48px", color: "#006644", margin: "0 0 8px" }}>Special Offers 🎉</h2>
              <p style={{ color: "#7ab09a", fontSize: "16px" }}>Limited time deals!</p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {OFFERS.map(offer => (
                <div key={offer.title} style={{ background: "#fff", borderLeft: `5px solid ${offer.color}`, borderRadius: "16px", padding: "28px 32px", display: "flex", alignItems: "center", gap: "24px", boxShadow: "0 4px 16px rgba(0,102,68,0.08)" }}>
                  <span style={{ fontSize: "44px" }}>{offer.emoji}</span>
                  <div>
                    <div style={{ fontSize: "20px", fontWeight: "bold", color: offer.color, marginBottom: "4px" }}>{offer.title}</div>
                    <div style={{ color: "#5a8a7a", fontSize: "15px" }}>{offer.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CONTACT */}
        {tab === "contact" && (
          <div style={{ maxWidth: "700px", margin: "0 auto", padding: "60px 20px", textAlign: "center" }}>
            <h2 style={{ fontSize: "48px", color: "#006644", margin: "0 0 8px" }}>Find Us 📍</h2>
            <p style={{ color: "#7ab09a", marginBottom: "48px" }}>We'd love to see you</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", textAlign: "left" }}>
              {[["📍", "Location", "123 Ocean Drive, Montreal"], ["⏰", "Hours", "Daily 11:00 AM – 11:00 PM"], ["📞", "Phone", "+1 514-000-0000"], ["🌐", "Website", "bahr-seafood.ca"]].map(([e, t, v]) => (
                <div key={t} style={{ background: "#fff", borderRadius: "16px", padding: "24px", border: "1px solid #e0f5ec" }}>
                  <div style={{ fontSize: "28px", marginBottom: "8px" }}>{e}</div>
                  <div style={{ fontSize: "12px", color: "#7ab09a", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "4px" }}>{t}</div>
                  <div style={{ fontSize: "15px", color: "#1a3a2a", fontWeight: "bold" }}>{v}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* FOOTER */}
      <footer style={{ background: "#006644", color: "#a0d4bc", textAlign: "center", padding: "32px 20px", marginTop: "60px" }}>
        <div style={{ fontSize: "24px", marginBottom: "8px" }}>🌊 BAHR</div>
        <div style={{ fontSize: "13px", letterSpacing: "2px" }}>SEAFOOD RESTAURANT • MONTREAL</div>
        <div style={{ fontSize: "12px", marginTop: "16px", opacity: 0.6 }}>© 2026 Bahr. All rights reserved.</div>
      </footer>

      {/* RESERVATION MODAL */}
      {reserveOpen && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px", backdropFilter: "blur(4px)" }} onClick={e => { if (e.target === e.currentTarget) setReserveOpen(false); }}>
          <div style={{ background: "#fff", borderRadius: "24px", padding: "40px", width: "100%", maxWidth: "440px", boxShadow: "0 32px 80px rgba(0,0,0,0.2)" }}>
            {submitted ? (
              <div style={{ textAlign: "center", padding: "20px 0" }}>
                <div style={{ fontSize: "60px", marginBottom: "16px" }}>✅</div>
                <h3 style={{ color: "#006644", fontSize: "24px", marginBottom: "8px" }}>Reservation Received!</h3>
                <p style={{ color: "#7ab09a" }}>We'll contact you shortly.</p>
              </div>
            ) : (
              <>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px" }}>
                  <h3 style={{ color: "#006644", fontSize: "24px", margin: 0 }}>🪑 Book a Table</h3>
                  <button onClick={() => setReserveOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#7ab09a" }}>✕</button>
                </div>
                {[["Your Name", "text", "name", "John Smith"], ["Date", "date", "date", ""], ["Phone", "tel", "phone", "+1 514..."]].map(([label, type, key, ph]) => (
                  <div key={key} style={{ marginBottom: "16px" }}>
                    <label style={{ fontSize: "12px", color: "#7ab09a", textTransform: "uppercase", letterSpacing: "1px", display: "block", marginBottom: "6px" }}>{label}</label>
                    <input type={type} placeholder={ph} value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} style={{ width: "100%", padding: "12px 16px", borderRadius: "12px", border: "1px solid #e0f5ec", fontSize: "14px", outline: "none", fontFamily: "inherit", boxSizing: "border-box", color: "#1a3a2a" }} />
                  </div>
                ))}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "24px" }}>
                  <div>
                    <label style={{ fontSize: "12px", color: "#7ab09a", textTransform: "uppercase", letterSpacing: "1px", display: "block", marginBottom: "6px" }}>Time</label>
                    <select value={form.time} onChange={e => setForm({ ...form, time: e.target.value })} style={{ width: "100%", padding: "12px 16px", borderRadius: "12px", border: "1px solid #e0f5ec", fontSize: "14px", outline: "none", fontFamily: "inherit", color: "#1a3a2a" }}>
                      <option value="">Select</option>
                      {["12:00", "13:00", "14:00", "18:00", "19:00", "20:00", "21:00"].map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: "12px", color: "#7ab09a", textTransform: "uppercase", letterSpacing: "1px", display: "block", marginBottom: "6px" }}>Guests</label>
                    <select value={form.guests} onChange={e => setForm({ ...form, guests: e.target.value })} style={{ width: "100%", padding: "12px 16px", borderRadius: "12px", border: "1px solid #e0f5ec", fontSize: "14px", outline: "none", fontFamily: "inherit", color: "#1a3a2a" }}>
                      {[1,2,3,4,5,6,7,8].map(n => <option key={n} value={n}>{n} {n === 1 ? "Guest" : "Guests"}</option>)}
                    </select>
                  </div>
                </div>
                <button onClick={handleSubmit} style={{ width: "100%", padding: "14px", borderRadius: "14px", border: "none", background: "linear-gradient(135deg, #006644, #00a86b)", color: "#fff", fontSize: "16px", fontWeight: "bold", cursor: "pointer", fontFamily: "inherit", boxShadow: "0 8px 24px rgba(0,102,68,0.3)" }}>Confirm Reservation ✅</button>
              </>
            )}
          </div>
        </div>
      )}

      {/* CHAT BUBBLE */}
      <button onClick={() => setChatOpen(!chatOpen)} style={{ position: "fixed", bottom: "28px", right: "28px", zIndex: 1000, width: "60px", height: "60px", borderRadius: "50%", background: "linear-gradient(135deg, #006644, #00a86b)", border: "none", cursor: "pointer", fontSize: "26px", boxShadow: "0 8px 32px rgba(0,102,68,0.4)", display: "flex", alignItems: "center", justifyContent: "center", transition: "transform 0.2s" }}
        onMouseEnter={e => e.currentTarget.style.transform = "scale(1.1)"}
        onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}>
        {chatOpen ? "✕" : "💬"}
        {!chatOpen && unread > 0 && (
          <div style={{ position: "absolute", top: "-4px", right: "-4px", width: "20px", height: "20px", borderRadius: "50%", background: "#ff4444", fontSize: "11px", fontWeight: "bold", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}>{unread}</div>
        )}
      </button>

      {/* CHAT WINDOW */}
      {chatOpen && (
        <div style={{ position: "fixed", bottom: "100px", right: "28px", zIndex: 999, width: "360px", height: "500px", background: "#fff", border: "1px solid #e0f5ec", borderRadius: "24px", overflow: "hidden", boxShadow: "0 24px 64px rgba(0,102,68,0.15)", display: "flex", flexDirection: "column", animation: "slideUp 0.3s ease" }}>
          <div style={{ padding: "16px 20px", background: "linear-gradient(135deg, #006644, #00a86b)", display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px" }}>🌊</div>
            <div>
              <div style={{ color: "#fff", fontWeight: "bold", fontSize: "15px" }}>Marina — Bahr AI</div>
              <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#a0ffcc" }} />
                <span style={{ color: "rgba(255,255,255,0.8)", fontSize: "12px" }}>Online 24/7 🦐</span>
              </div>
            </div>
          </div>

          <div style={{ flex: 1, overflowY: "auto", padding: "16px", display: "flex", flexDirection: "column", gap: "12px", scrollbarWidth: "none", background: "#fafffe" }}>
            {messages.map((msg, i) => (
              <div key={i} style={{ display: "flex", justifyContent: msg.role === "user" ? "flex-end" : "flex-start" }}>
                <div style={{ maxWidth: "82%", padding: "10px 14px", borderRadius: msg.role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px", background: msg.role === "user" ? "linear-gradient(135deg, #006644, #00a86b)" : "#fff", border: msg.role === "user" ? "none" : "1px solid #e0f5ec", color: msg.role === "user" ? "#fff" : "#1a3a2a", fontSize: "13px", lineHeight: "1.6", boxShadow: "0 2px 8px rgba(0,102,68,0.08)" }}>{msg.content}</div>
              </div>
            ))}
            {loading && (
              <div style={{ display: "flex" }}>
                <div style={{ padding: "12px 16px", borderRadius: "16px 16px 16px 4px", background: "#fff", border: "1px solid #e0f5ec", display: "flex", gap: "4px" }}>
                  {[0,1,2].map(i => <div key={i} style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#00a86b", animation: `bounce 1s ease ${i*0.2}s infinite` }} />)}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {messages.length === 1 && (
            <div style={{ padding: "0 12px 8px", display: "flex", flexWrap: "wrap", gap: "6px", background: "#fafffe" }}>
              {quickReplies.map(q => (
                <button key={q} onClick={() => sendMessage(q)} style={{ padding: "6px 12px", borderRadius: "20px", fontSize: "11px", background: "#e8faf2", border: "1px solid #b0dfc8", color: "#006644", cursor: "pointer", fontFamily: "inherit" }}>{q}</button>
              ))}
            </div>
          )}

          <div style={{ padding: "12px", borderTop: "1px solid #e0f5ec", background: "#fff", display: "flex", gap: "8px" }}>
            <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && sendMessage()} placeholder="Ask Marina... 🌊" disabled={loading}
              style={{ flex: 1, padding: "10px 14px", borderRadius: "12px", border: "1px solid #e0f5ec", background: "#f8fffc", color: "#1a3a2a", fontSize: "13px", outline: "none", fontFamily: "inherit" }} />
            <button onClick={() => sendMessage()} disabled={loading || !input.trim()} style={{ width: "40px", height: "40px", borderRadius: "12px", border: "none", background: input.trim() && !loading ? "linear-gradient(135deg, #006644, #00a86b)" : "#e0f5ec", color: input.trim() && !loading ? "#fff" : "#7ab09a", cursor: input.trim() && !loading ? "pointer" : "not-allowed", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px" }}>➤</button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-14px)} }
        @keyframes bounce { 0%,80%,100%{transform:scale(0.7);opacity:0.5} 40%{transform:scale(1);opacity:1} }
        @keyframes slideUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { display: none; }
      `}</style>
    </div>
  );
}

