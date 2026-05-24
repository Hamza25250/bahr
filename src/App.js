import { useState, useRef } from "react";

// ⚠️ ضع الـ token هنا
const REPLICATE_TOKEN = "BACKEND_MODE";

const CLOTHES = {
  men: [
    { id: 1, name: "Classic White Shirt", brand: "Zara", price: "$49", emoji: "👔", category: "Shirts", url: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=400" },
    { id: 2, name: "Navy Blazer", brand: "H&M", price: "$89", emoji: "🧥", category: "Jackets", url: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=400" },
    { id: 3, name: "Black Polo", brand: "Ralph Lauren", price: "$79", emoji: "👕", category: "Shirts", url: "https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=400" },
    { id: 4, name: "Slim Jeans", brand: "Levi's", price: "$69", emoji: "👖", category: "Pants", url: "https://images.unsplash.com/photo-1542272454315-4c01d7abdf4a?w=400" },
  ],
  women: [
    { id: 5, name: "Floral Dress", brand: "Zara", price: "$79", emoji: "👗", category: "Dresses", url: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=400" },
    { id: 6, name: "White Blouse", brand: "H&M", price: "$39", emoji: "👚", category: "Tops", url: "https://images.unsplash.com/photo-1564257631407-4deb1f99d992?w=400" },
    { id: 7, name: "Red Evening Dress", brand: "Zara", price: "$119", emoji: "👗", category: "Dresses", url: "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400" },
    { id: 8, name: "Denim Jacket", brand: "Levi's", price: "$89", emoji: "🧥", category: "Jackets", url: "https://images.unsplash.com/photo-1551537482-f2075a1d41f2?w=400" },
  ],
};

const ANALYSIS_PROMPT = `You are a professional fashion AI stylist. Analyze the uploaded photo and selected clothing item.
Provide:
1. How this item suits the person's body type and skin tone
2. Size recommendation (XS/S/M/L/XL)
3. 2 styling tips
4. Confidence score out of 10
Keep it under 120 words. End with: "Fit Score: X/10 ✨"`;

export default function FashionTryOnV2() {
  const [photo, setPhoto] = useState(null);
  const [photoBase64, setPhotoBase64] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [gender, setGender] = useState("all");
  const [result, setResult] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState("");
  const [cart, setCart] = useState([]);
  const [tab, setTab] = useState("tryon");
  const fileRef = useRef(null);

  const allClothes = [...CLOTHES.men, ...CLOTHES.women];
  const filtered = allClothes.filter(item =>
    gender === "all" || (gender === "men" && item.id <= 4) || (gender === "women" && item.id >= 5)
  );

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPhoto(URL.createObjectURL(file));
    const reader = new FileReader();
    reader.onload = (ev) => setPhotoBase64(ev.target.result.split(",")[1]);
    reader.readAsDataURL(file);
    setResult(null);
    setAnalysis(null);
  };

  const tryOn = async () => {
    if (!photo || !selectedItem) return;
    setLoading(true);
    setResult(null);
    setAnalysis(null);

    try {
      // Step 1 — AI Analysis
      setLoadingStage("🧠 Analyzing your style...");
      const analysisRes = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514", max_tokens: 300,
          system: ANALYSIS_PROMPT,
          messages: [{ role: "user", content: photoBase64 ? [
            { type: "image", source: { type: "base64", media_type: "image/jpeg", data: photoBase64 } },
            { type: "text", text: `How would this ${selectedItem.name} by ${selectedItem.brand} (${selectedItem.price}) look on me?` }
          ] : [{ type: "text", text: `How would a ${selectedItem.name} by ${selectedItem.brand} look on someone? Give general advice.` }] }]
        }),
      });
      const analysisData = await analysisRes.json();
      setAnalysis(analysisData.content?.[0]?.text || "Analysis complete!");

      // Step 2 — Virtual Try-On with Replicate
      setLoadingStage("✨ Generating virtual try-on...");
      
      if (REPLICATE_TOKEN === "YOUR_REPLICATE_TOKEN_HERE") {
        // Demo mode — simulate result
        await new Promise(r => setTimeout(r, 2000));
        setResult("DEMO_MODE");
      } else {
        const replicateRes = await fetch("https://api.replicate.com/v1/predictions", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${REPLICATE_TOKEN}` },
          body: JSON.stringify({
            version: "c871bb9b046607b680449ecbae55fd8c6d945e0a1948644bf2361b3d021d3ff4",
            input: {
              human_img: `data:image/jpeg;base64,${photoBase64}`,
              garm_img: selectedItem.url,
              garment_des: selectedItem.name,
              is_checked: true,
              is_checked_crop: false,
              denoise_steps: 30,
              seed: 42,
            }
          }),
        });
        const prediction = await replicateRes.json();

        // Poll for result
        let finalResult = null;
        for (let i = 0; i < 30; i++) {
          await new Promise(r => setTimeout(r, 2000));
          setLoadingStage(`✨ Processing... ${(i+1)*7}%`);
          const pollRes = await fetch(`https://api.replicate.com/v1/predictions/${prediction.id}`, {
            headers: { "Authorization": `Bearer ${REPLICATE_TOKEN}` }
          });
          const pollData = await pollRes.json();
          if (pollData.status === "succeeded") { finalResult = pollData.output; break; }
          if (pollData.status === "failed") break;
        }
        setResult(finalResult);
      }
    } catch (err) {
      setAnalysis("Error occurred. Please try again.");
    }
    setLoading(false);
    setLoadingStage("");
  };

  return (
    <div style={{ fontFamily: "'Georgia', serif", background: "#080808", minHeight: "100vh", color: "#fff" }}>

      {/* HEADER */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, background: "rgba(8,8,8,0.97)", borderBottom: "1px solid rgba(168,85,247,0.15)", padding: "0 28px", display: "flex", alignItems: "center", justifyContent: "space-between", height: "60px", backdropFilter: "blur(20px)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ width: "32px", height: "32px", background: "linear-gradient(135deg,#a855f7,#ec4899)", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px" }}>✨</div>
          <div>
            <div style={{ fontSize: "16px", fontWeight: "900", background: "linear-gradient(135deg,#a855f7,#ec4899)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>STYLIO</div>
            <div style={{ fontSize: "8px", color: "#555", letterSpacing: "2px" }}>AI FASHION TRY-ON v2</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          {[["tryon","✨ Try-On"],["catalog","👗 Catalog"],["cart",`🛒 ${cart.length}`]].map(([v,l]) => (
            <button key={v} onClick={() => setTab(v)} style={{ padding: "6px 14px", borderRadius: "20px", border: "none", cursor: "pointer", background: tab===v?"linear-gradient(135deg,#a855f7,#ec4899)":"rgba(255,255,255,0.06)", color: tab===v?"#fff":"#888", fontSize: "12px", fontFamily: "inherit", fontWeight: tab===v?"bold":"normal" }}>{l}</button>
          ))}
        </div>
      </nav>

      <div style={{ paddingTop: "60px" }}>

        {/* TRY-ON TAB */}
        {tab === "tryon" && (
          <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "40px 20px" }}>
            <div style={{ textAlign: "center", marginBottom: "40px" }}>
              <div style={{ fontSize: "11px", color: "#a855f7", letterSpacing: "4px", textTransform: "uppercase", marginBottom: "12px" }}>Powered by AI + Replicate</div>
              <h1 style={{ fontSize: "clamp(32px,5vw,64px)", fontWeight: "900", background: "linear-gradient(135deg,#fff,#a855f7,#ec4899)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", margin: "0 0 12px" }}>Virtual Try-On</h1>
              <p style={{ color: "#555", fontSize: "14px" }}>Upload your photo + pick an outfit = see how it looks on YOU</p>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "20px" }}>

              {/* STEP 1 — Photo */}
              <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(168,85,247,0.2)", borderRadius: "20px", overflow: "hidden" }}>
                <div style={{ padding: "14px 18px", borderBottom: "1px solid rgba(168,85,247,0.1)", display: "flex", alignItems: "center", gap: "8px" }}>
                  <div style={{ width: "22px", height: "22px", borderRadius: "50%", background: "linear-gradient(135deg,#a855f7,#ec4899)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: "bold" }}>1</div>
                  <span style={{ fontSize: "13px", fontWeight: "bold", color: "#a855f7" }}>Your Photo</span>
                </div>
                <div style={{ padding: "16px" }}>
                  {photo ? (
                    <div style={{ position: "relative" }}>
                      <img src={photo} alt="You" style={{ width: "100%", borderRadius: "14px", objectFit: "cover", maxHeight: "280px" }} />
                      <button onClick={() => { setPhoto(null); setPhotoBase64(null); setResult(null); setAnalysis(null); }} style={{ position: "absolute", top: "8px", right: "8px", background: "rgba(0,0,0,0.7)", border: "none", color: "#fff", width: "26px", height: "26px", borderRadius: "50%", cursor: "pointer", fontSize: "12px" }}>✕</button>
                      <div style={{ position: "absolute", bottom: "8px", left: "8px", background: "rgba(0,0,0,0.7)", borderRadius: "8px", padding: "4px 8px", fontSize: "10px", color: "#a855f7" }}>✅ Photo ready</div>
                    </div>
                  ) : (
                    <div onClick={() => fileRef.current.click()} style={{ border: "2px dashed rgba(168,85,247,0.3)", borderRadius: "14px", padding: "40px 16px", textAlign: "center", cursor: "pointer" }}>
                      <div style={{ fontSize: "40px", marginBottom: "10px" }}>📸</div>
                      <div style={{ fontSize: "13px", fontWeight: "bold", marginBottom: "4px" }}>Upload Photo</div>
                      <div style={{ fontSize: "11px", color: "#555" }}>Full body works best</div>
                    </div>
                  )}
                  <input ref={fileRef} type="file" accept="image/*" onChange={handlePhoto} style={{ display: "none" }} />
                  {!photo && <button onClick={() => fileRef.current.click()} style={{ width: "100%", marginTop: "12px", padding: "10px", borderRadius: "12px", background: "linear-gradient(135deg,#a855f7,#ec4899)", border: "none", color: "#fff", fontWeight: "bold", cursor: "pointer", fontFamily: "inherit", fontSize: "13px" }}>📸 Choose Photo</button>}
                </div>
              </div>

              {/* STEP 2 — Pick Outfit */}
              <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(168,85,247,0.2)", borderRadius: "20px", overflow: "hidden" }}>
                <div style={{ padding: "14px 18px", borderBottom: "1px solid rgba(168,85,247,0.1)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <div style={{ width: "22px", height: "22px", borderRadius: "50%", background: "linear-gradient(135deg,#a855f7,#ec4899)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: "bold" }}>2</div>
                    <span style={{ fontSize: "13px", fontWeight: "bold", color: "#a855f7" }}>Pick Outfit</span>
                  </div>
                  <div style={{ display: "flex", gap: "4px" }}>
                    {[["all","All"],["men","👔"],["women","👗"]].map(([v,l]) => (
                      <button key={v} onClick={() => setGender(v)} style={{ padding: "3px 8px", borderRadius: "12px", border: "none", cursor: "pointer", background: gender===v?"rgba(168,85,247,0.3)":"rgba(255,255,255,0.06)", color: gender===v?"#a855f7":"#666", fontSize: "11px", fontFamily: "inherit" }}>{l}</button>
                    ))}
                  </div>
                </div>
                <div style={{ padding: "12px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", maxHeight: "320px", overflowY: "auto", scrollbarWidth: "none" }}>
                  {filtered.map(item => (
                    <div key={item.id} onClick={() => setSelectedItem(item)} style={{ background: selectedItem?.id===item.id?"rgba(168,85,247,0.15)":"rgba(255,255,255,0.03)", border: `2px solid ${selectedItem?.id===item.id?"#a855f7":"rgba(255,255,255,0.06)"}`, borderRadius: "12px", padding: "10px", cursor: "pointer", transition: "all 0.2s", position: "relative" }}>
                      {selectedItem?.id===item.id && <div style={{ position: "absolute", top: "4px", right: "4px", width: "14px", height: "14px", borderRadius: "50%", background: "linear-gradient(135deg,#a855f7,#ec4899)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "8px" }}>✓</div>}
                      <img src={item.url} alt={item.name} style={{ width: "100%", height: "80px", objectFit: "cover", borderRadius: "8px", marginBottom: "6px" }} onError={e => e.target.style.display="none"} />
                      <div style={{ fontSize: "10px", fontWeight: "bold", color: "#fff", marginBottom: "2px" }}>{item.name}</div>
                      <div style={{ fontSize: "10px", color: "#a855f7", fontWeight: "bold" }}>{item.price}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* STEP 3 — Result */}
              <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(168,85,247,0.2)", borderRadius: "20px", overflow: "hidden" }}>
                <div style={{ padding: "14px 18px", borderBottom: "1px solid rgba(168,85,247,0.1)", display: "flex", alignItems: "center", gap: "8px" }}>
                  <div style={{ width: "22px", height: "22px", borderRadius: "50%", background: "linear-gradient(135deg,#a855f7,#ec4899)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: "bold" }}>3</div>
                  <span style={{ fontSize: "13px", fontWeight: "bold", color: "#a855f7" }}>Your Result</span>
                </div>
                <div style={{ padding: "16px", display: "flex", flexDirection: "column", gap: "12px" }}>
                  {/* Try On Button */}
                  <button onClick={tryOn} disabled={!photo || !selectedItem || loading} style={{ padding: "12px", borderRadius: "14px", background: photo && selectedItem && !loading ? "linear-gradient(135deg,#a855f7,#ec4899)" : "rgba(255,255,255,0.06)", border: "none", color: photo && selectedItem && !loading ? "#fff" : "#444", fontWeight: "bold", cursor: photo && selectedItem && !loading ? "pointer" : "not-allowed", fontFamily: "inherit", fontSize: "14px", transition: "all 0.3s" }}>
                    {loading ? loadingStage : "✨ Try This On Me!"}
                  </button>

                  {/* Loading Animation */}
                  {loading && (
                    <div style={{ textAlign: "center", padding: "20px" }}>
                      <div style={{ fontSize: "40px", animation: "spin 2s linear infinite", display: "inline-block" }}>✨</div>
                      <div style={{ fontSize: "12px", color: "#a855f7", marginTop: "8px" }}>{loadingStage}</div>
                    </div>
                  )}

                  {/* Result Image */}
                  {result && result !== "DEMO_MODE" && (
                    <div style={{ animation: "fadeIn 0.5s ease" }}>
                      <img src={result} alt="Try-On Result" style={{ width: "100%", borderRadius: "14px", objectFit: "cover" }} />
                      <button onClick={() => { if(selectedItem) setCart([...cart.filter(c=>c.id!==selectedItem.id), selectedItem]); }} style={{ width: "100%", marginTop: "8px", padding: "10px", borderRadius: "12px", background: "linear-gradient(135deg,#a855f7,#ec4899)", border: "none", color: "#fff", fontWeight: "bold", cursor: "pointer", fontFamily: "inherit", fontSize: "13px" }}>🛒 Add to Cart</button>
                    </div>
                  )}

                  {/* Demo Mode */}
                  {result === "DEMO_MODE" && (
                    <div style={{ background: "rgba(168,85,247,0.1)", border: "1px solid rgba(168,85,247,0.3)", borderRadius: "14px", padding: "16px", textAlign: "center", animation: "fadeIn 0.5s ease" }}>
                      <div style={{ fontSize: "32px", marginBottom: "8px" }}>🎭</div>
                      <div style={{ fontSize: "13px", fontWeight: "bold", color: "#a855f7", marginBottom: "4px" }}>Demo Mode</div>
                      <div style={{ fontSize: "11px", color: "#666" }}>Add your Replicate token to see real try-on results!</div>
                    </div>
                  )}

                  {/* AI Analysis */}
                  {analysis && (
                    <div style={{ background: "rgba(168,85,247,0.08)", border: "1px solid rgba(168,85,247,0.2)", borderRadius: "14px", padding: "14px", animation: "fadeIn 0.5s ease" }}>
                      <div style={{ fontSize: "12px", fontWeight: "bold", color: "#a855f7", marginBottom: "8px" }}>✨ AI Style Analysis</div>
                      <div style={{ fontSize: "11px", color: "#bbb", lineHeight: "1.7" }}>{analysis}</div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* CATALOG TAB */}
        {tab === "catalog" && (
          <div style={{ maxWidth: "1000px", margin: "0 auto", padding: "40px 20px" }}>
            <h2 style={{ fontSize: "32px", fontWeight: "900", background: "linear-gradient(135deg,#a855f7,#ec4899)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", marginBottom: "24px" }}>Full Catalog 👗</h2>
            <div style={{ display: "flex", gap: "8px", marginBottom: "24px" }}>
              {[["all","All"],["men","Men 👔"],["women","Women 👗"]].map(([v,l]) => (
                <button key={v} onClick={() => setGender(v)} style={{ padding: "7px 16px", borderRadius: "20px", border: "none", cursor: "pointer", background: gender===v?"linear-gradient(135deg,#a855f7,#ec4899)":"rgba(255,255,255,0.06)", color: gender===v?"#fff":"#888", fontSize: "13px", fontFamily: "inherit" }}>{l}</button>
              ))}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: "16px" }}>
              {filtered.map(item => (
                <div key={item.id} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "16px", overflow: "hidden", cursor: "pointer", transition: "all 0.2s" }}
                  onMouseEnter={e => e.currentTarget.style.borderColor="rgba(168,85,247,0.4)"}
                  onMouseLeave={e => e.currentTarget.style.borderColor="rgba(255,255,255,0.08)"}
                  onClick={() => { setSelectedItem(item); setTab("tryon"); }}>
                  <img src={item.url} alt={item.name} style={{ width: "100%", height: "160px", objectFit: "cover" }} onError={e => { e.target.style.display="none"; }} />
                  <div style={{ padding: "12px" }}>
                    <div style={{ fontSize: "13px", fontWeight: "bold", marginBottom: "2px" }}>{item.name}</div>
                    <div style={{ fontSize: "11px", color: "#666", marginBottom: "6px" }}>{item.brand}</div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: "14px", color: "#a855f7", fontWeight: "bold" }}>{item.price}</span>
                      <span style={{ fontSize: "10px", padding: "2px 8px", borderRadius: "10px", background: "rgba(168,85,247,0.15)", color: "#a855f7" }}>{item.category}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CART TAB */}
        {tab === "cart" && (
          <div style={{ maxWidth: "600px", margin: "0 auto", padding: "40px 20px" }}>
            <h2 style={{ fontSize: "32px", fontWeight: "900", background: "linear-gradient(135deg,#a855f7,#ec4899)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", marginBottom: "24px" }}>Your Cart 🛒</h2>
            {cart.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px", color: "#444" }}>
                <div style={{ fontSize: "48px", marginBottom: "12px" }}>🛒</div>
                <div style={{ fontSize: "16px" }}>Your cart is empty</div>
                <button onClick={() => setTab("catalog")} style={{ marginTop: "16px", padding: "10px 24px", borderRadius: "20px", background: "linear-gradient(135deg,#a855f7,#ec4899)", border: "none", color: "#fff", cursor: "pointer", fontFamily: "inherit", fontSize: "13px" }}>Browse Catalog</button>
              </div>
            ) : (
              <>
                {cart.map(item => (
                  <div key={item.id} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "16px", padding: "16px", marginBottom: "12px", display: "flex", alignItems: "center", gap: "14px" }}>
                    <span style={{ fontSize: "32px" }}>{item.emoji}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: "14px", fontWeight: "bold" }}>{item.name}</div>
                      <div style={{ fontSize: "12px", color: "#666" }}>{item.brand} • {item.category}</div>
                    </div>
                    <div style={{ fontSize: "16px", color: "#a855f7", fontWeight: "bold" }}>{item.price}</div>
                    <button onClick={() => setCart(cart.filter(c=>c.id!==item.id))} style={{ background: "none", border: "none", color: "#444", cursor: "pointer", fontSize: "16px" }}>✕</button>
                  </div>
                ))}
                <div style={{ background: "rgba(168,85,247,0.1)", border: "1px solid rgba(168,85,247,0.2)", borderRadius: "16px", padding: "20px", marginTop: "16px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "16px", marginBottom: "16px" }}>
                    <span>Total ({cart.length} items)</span>
                    <span style={{ color: "#a855f7", fontWeight: "bold" }}>${cart.reduce((s,i)=>s+parseInt(i.price.replace("$","")),0)}</span>
                  </div>
                  <button style={{ width: "100%", padding: "14px", borderRadius: "14px", background: "linear-gradient(135deg,#a855f7,#ec4899)", border: "none", color: "#fff", fontWeight: "bold", cursor: "pointer", fontFamily: "inherit", fontSize: "15px" }}>Checkout →</button>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Setup Notice */}
      {REPLICATE_TOKEN === "YOUR_REPLICATE_TOKEN_HERE" && (
        <div style={{ position: "fixed", bottom: "20px", left: "50%", transform: "translateX(-50%)", background: "rgba(168,85,247,0.15)", border: "1px solid rgba(168,85,247,0.3)", borderRadius: "14px", padding: "12px 20px", fontSize: "12px", color: "#a855f7", zIndex: 100, whiteSpace: "nowrap" }}>
          ⚠️ Add your Replicate token in the code to enable real try-on
        </div>
      )}

      <style>{`
        @keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
        @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{display:none}
      `}</style>
    </div>
  );
}

