import { useState, useEffect } from "react";

const TABS = ["pos", "inventory", "customers", "repairs", "reports"];
const TAB_LABELS = { pos: "Point of Sale", inventory: "Inventory", customers: "Customers", repairs: "Repairs", reports: "Reports" };
const TAB_ICONS = {
  pos: "M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z",
  inventory: "M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4",
  customers: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z",
  repairs: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z",
  reports: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
};

const CATEGORIES = ["Smartphones", "Accessories", "Cases", "Chargers", "Screen Protectors", "Cables", "Audio", "Other"];
const SERIALIZED_CATEGORIES = ["Smartphones", "Audio"];
const REPAIR_STATUSES = ["Received", "Diagnosing", "Waiting for Parts", "In Repair", "Testing", "Ready for Pickup", "Completed"];

const currency = (n) => `£${Number(n || 0).toFixed(2)}`;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const today = () => new Date().toISOString().slice(0, 10);

const getStock = (p) => {
  if (p.serialized) return (p.units || []).filter(u => u.status === "in_stock").length;
  return p.stock || 0;
};

const SAMPLE_PRODUCTS = [
  {
    id: uid(), name: "iPhone 15 Pro Max", category: "Smartphones", price: 1199, cost: 950, sku: "IP15PM", serialized: true,
    units: [
      { id: uid(), imei: "353456789012345", color: "Natural Titanium", storage: "256GB", status: "in_stock" },
      { id: uid(), imei: "353456789012346", color: "Natural Titanium", storage: "512GB", status: "in_stock" },
      { id: uid(), imei: "353456789012347", color: "Blue Titanium", storage: "256GB", status: "in_stock" },
      { id: uid(), imei: "353456789012348", color: "Black Titanium", storage: "1TB", status: "in_stock" },
      { id: uid(), imei: "353456789012349", color: "White Titanium", storage: "128GB", status: "in_stock" },
    ]
  },
  {
    id: uid(), name: "Samsung Galaxy S24 Ultra", category: "Smartphones", price: 1299, cost: 1020, sku: "SGS24U", serialized: true,
    units: [
      { id: uid(), imei: "354876543210987", color: "Titanium Black", storage: "256GB", status: "in_stock" },
      { id: uid(), imei: "354876543210988", color: "Titanium Grey", storage: "512GB", status: "in_stock" },
      { id: uid(), imei: "354876543210989", color: "Titanium Violet", storage: "1TB", status: "in_stock" },
    ]
  },
  {
    id: uid(), name: "Google Pixel 8 Pro", category: "Smartphones", price: 999, cost: 780, sku: "GP8P", serialized: true,
    units: [
      { id: uid(), imei: "356712348765432", color: "Obsidian", storage: "128GB", status: "in_stock" },
      { id: uid(), imei: "356712348765433", color: "Porcelain", storage: "256GB", status: "in_stock" },
      { id: uid(), imei: "356712348765434", color: "Bay", storage: "256GB", status: "in_stock" },
      { id: uid(), imei: "356712348765435", color: "Obsidian", storage: "512GB", status: "in_stock" },
    ]
  },
  { id: uid(), name: "USB-C Fast Charger 65W", category: "Chargers", price: 29.99, cost: 12, stock: 25, sku: "USBC65", serialized: false, units: [] },
  { id: uid(), name: "iPhone 15 Clear Case", category: "Cases", price: 19.99, cost: 5, stock: 40, sku: "IP15CC", serialized: false, units: [] },
  { id: uid(), name: "Tempered Glass iPhone 15", category: "Screen Protectors", price: 12.99, cost: 2.5, stock: 50, sku: "TGIP15", serialized: false, units: [] },
  {
    id: uid(), name: "AirPods Pro 2", category: "Audio", price: 249, cost: 180, sku: "APP2", serialized: true,
    units: [
      { id: uid(), imei: "SN-APP2-00101", color: "White", storage: "", status: "in_stock" },
      { id: uid(), imei: "SN-APP2-00102", color: "White", storage: "", status: "in_stock" },
      { id: uid(), imei: "SN-APP2-00103", color: "White", storage: "", status: "in_stock" },
      { id: uid(), imei: "SN-APP2-00104", color: "White", storage: "", status: "in_stock" },
      { id: uid(), imei: "SN-APP2-00105", color: "White", storage: "", status: "in_stock" },
      { id: uid(), imei: "SN-APP2-00106", color: "White", storage: "", status: "in_stock" },
      { id: uid(), imei: "SN-APP2-00107", color: "White", storage: "", status: "in_stock" },
      { id: uid(), imei: "SN-APP2-00108", color: "White", storage: "", status: "in_stock" },
    ]
  },
  { id: uid(), name: "Lightning Cable 2m", category: "Cables", price: 14.99, cost: 3, stock: 30, sku: "LC2M", serialized: false, units: [] },
];

const loadData = async (key, fallback) => {
  try { const r = await window.storage.get(key); return r ? JSON.parse(r.value) : fallback; } catch { return fallback; }
};
const saveData = async (key, data) => {
  try { await window.storage.set(key, JSON.stringify(data)); } catch (e) { console.error("Save error:", e); }
};

// ─── Reusable Components ────────────────────────────────────────────

const Modal = ({ open, onClose, title, children, wide }) => {
  if (!open) return null;
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)" }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ background: "#1a1a2e", border: "1px solid #2a2a4a", borderRadius: 16, padding: 28, width: wide ? 680 : 480, maxWidth: "94vw", maxHeight: "88vh", overflow: "auto", boxShadow: "0 24px 64px rgba(0,0,0,0.5)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h2 style={{ margin: 0, fontSize: 20, color: "#e0e0ff", fontFamily: "'DM Sans', sans-serif" }}>{title}</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#888", fontSize: 22, cursor: "pointer", padding: 4 }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
};

const Btn = ({ children, onClick, variant = "primary", style = {}, disabled }) => {
  const styles = {
    primary: { background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "#fff" },
    success: { background: "linear-gradient(135deg, #10b981, #059669)", color: "#fff" },
    danger: { background: "linear-gradient(135deg, #ef4444, #dc2626)", color: "#fff" },
    ghost: { background: "rgba(255,255,255,0.06)", color: "#c0c0e0", border: "1px solid #333360" },
    warning: { background: "linear-gradient(135deg, #f59e0b, #d97706)", color: "#fff" },
  };
  return (
    <button disabled={disabled} onClick={onClick} style={{ border: "none", borderRadius: 10, padding: "10px 20px", fontSize: 14, fontWeight: 600, cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.5 : 1, fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s", ...styles[variant], ...style }}>{children}</button>
  );
};

const Input = ({ label, ...props }) => (
  <div style={{ marginBottom: 14 }}>
    {label && <label style={{ display: "block", fontSize: 12, color: "#9090b8", marginBottom: 5, fontFamily: "'DM Sans', sans-serif" }}>{label}</label>}
    <input {...props} style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: "1px solid #2a2a4a", background: "#12122a", color: "#e0e0ff", fontSize: 14, fontFamily: "'DM Sans', sans-serif", boxSizing: "border-box", outline: "none", ...props.style }} />
  </div>
);

const Select = ({ label, options, ...props }) => (
  <div style={{ marginBottom: 14 }}>
    {label && <label style={{ display: "block", fontSize: 12, color: "#9090b8", marginBottom: 5, fontFamily: "'DM Sans', sans-serif" }}>{label}</label>}
    <select {...props} style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: "1px solid #2a2a4a", background: "#12122a", color: "#e0e0ff", fontSize: 14, fontFamily: "'DM Sans', sans-serif", boxSizing: "border-box", outline: "none", ...props.style }}>
      {options.map(o => <option key={typeof o === "string" ? o : o.value} value={typeof o === "string" ? o : o.value}>{typeof o === "string" ? o : o.label}</option>)}
    </select>
  </div>
);

const Badge = ({ children, color = "#6366f1" }) => (
  <span style={{ display: "inline-block", padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: `${color}22`, color, fontFamily: "'DM Sans', sans-serif" }}>{children}</span>
);

const Card = ({ children, style = {} }) => (
  <div style={{ background: "linear-gradient(145deg, #1a1a2e, #16162a)", border: "1px solid #2a2a4a", borderRadius: 16, padding: 20, ...style }}>{children}</div>
);

const StatCard = ({ label, value, sub, color = "#6366f1" }) => (
  <Card style={{ flex: 1, minWidth: 140 }}>
    <div style={{ fontSize: 12, color: "#7070a0", marginBottom: 6, fontFamily: "'DM Sans', sans-serif" }}>{label}</div>
    <div style={{ fontSize: 26, fontWeight: 800, color, fontFamily: "'DM Sans', sans-serif" }}>{value}</div>
    {sub && <div style={{ fontSize: 12, color: "#606080", marginTop: 4, fontFamily: "'DM Sans', sans-serif" }}>{sub}</div>}
  </Card>
);

// ─── POS / Checkout ─────────────────────────────────────────────────

const POSTab = ({ products, setProducts, sales, setSales, customers }) => {
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");
  const [selCustomer, setSelCustomer] = useState("");
  const [showReceipt, setShowReceipt] = useState(null);
  const [discount, setDiscount] = useState(0);
  const [imeiPicker, setImeiPicker] = useState(null);

  const filtered = products.filter(p => {
    const s = search.toLowerCase();
    if (getStock(p) <= 0) return false;
    if (p.name.toLowerCase().includes(s) || p.sku.toLowerCase().includes(s)) return true;
    if (p.serialized && (p.units || []).some(u => u.status === "in_stock" && u.imei.toLowerCase().includes(s))) return true;
    return false;
  });

  const cartUnitIds = new Set(cart.filter(c => c.unitId).map(c => c.unitId));

  const handleProductClick = (p) => {
    if (p.serialized) {
      const available = (p.units || []).filter(u => u.status === "in_stock" && !cartUnitIds.has(u.id));
      if (available.length === 0) return;
      if (available.length === 1) {
        addSerializedToCart(p, available[0]);
      } else {
        setImeiPicker(p);
      }
    } else {
      addNonSerializedToCart(p);
    }
  };

  const addSerializedToCart = (p, unit) => {
    setCart(prev => [...prev, { cartItemId: uid(), productId: p.id, name: p.name, price: p.price, qty: 1, imei: unit.imei, unitId: unit.id, color: unit.color || "", storage: unit.storage || "" }]);
    setImeiPicker(null);
  };

  const addNonSerializedToCart = (p) => {
    setCart(prev => {
      const exists = prev.find(c => c.productId === p.id && !c.unitId);
      if (exists) {
        if (exists.qty >= getStock(p)) return prev;
        return prev.map(c => c.cartItemId === exists.cartItemId ? { ...c, qty: c.qty + 1 } : c);
      }
      return [...prev, { cartItemId: uid(), productId: p.id, name: p.name, price: p.price, qty: 1, imei: null, unitId: null }];
    });
  };

  const updateQty = (cartItemId, qty) => {
    if (qty < 1) return removeFromCart(cartItemId);
    setCart(prev => prev.map(c => {
      if (c.cartItemId !== cartItemId) return c;
      if (c.unitId) return c;
      const p = products.find(x => x.id === c.productId);
      if (qty > getStock(p)) return c;
      return { ...c, qty };
    }));
  };

  const removeFromCart = (cartItemId) => setCart(prev => prev.filter(c => c.cartItemId !== cartItemId));

  const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const discountAmt = subtotal * (discount / 100);
  const total = subtotal - discountAmt;

  const checkout = () => {
    if (cart.length === 0) return;
    const sale = {
      id: uid(),
      items: cart.map(c => ({ productId: c.productId, name: c.name, qty: c.qty, price: c.price, imei: c.imei || "", unitId: c.unitId || "", color: c.color || "", storage: c.storage || "" })),
      subtotal, discount, discountAmt, total,
      customer: selCustomer || null,
      date: new Date().toISOString()
    };
    setSales(prev => [...prev, sale]);
    setProducts(prev => prev.map(p => {
      const soldUnits = cart.filter(c => c.productId === p.id && c.unitId);
      if (soldUnits.length > 0) {
        const soldIds = new Set(soldUnits.map(c => c.unitId));
        return { ...p, units: p.units.map(u => soldIds.has(u.id) ? { ...u, status: "sold" } : u) };
      }
      const nonSerialized = cart.find(c => c.productId === p.id && !c.unitId);
      if (nonSerialized) return { ...p, stock: p.stock - nonSerialized.qty };
      return p;
    }));
    setShowReceipt(sale);
    setCart([]);
    setDiscount(0);
    setSelCustomer("");
  };

  const pickerUnits = imeiPicker ? (imeiPicker.units || []).filter(u => u.status === "in_stock" && !cartUnitIds.has(u.id)) : [];

  return (
    <div style={{ display: "flex", gap: 20, height: "100%" }}>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <Input placeholder="Search by name, SKU, or IMEI/Serial…" value={search} onChange={e => setSearch(e.target.value)} style={{ marginBottom: 0 }} />
        <div style={{ flex: 1, overflowY: "auto", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))", gap: 10, marginTop: 14, alignContent: "start" }}>
          {filtered.map(p => {
            const stock = getStock(p);
            const inCart = p.serialized ? cart.filter(c => c.productId === p.id).length : (cart.find(c => c.productId === p.id && !c.unitId)?.qty || 0);
            const remaining = stock - inCart;
            return (
              <div key={p.id} onClick={() => remaining > 0 && handleProductClick(p)} style={{ background: "linear-gradient(145deg, #1e1e38, #1a1a30)", border: "1px solid #2a2a4a", borderRadius: 14, padding: 14, cursor: remaining > 0 ? "pointer" : "not-allowed", transition: "all 0.2s", display: "flex", flexDirection: "column", gap: 6, opacity: remaining <= 0 ? 0.4 : 1 }}
                onMouseEnter={e => { if (remaining > 0) { e.currentTarget.style.borderColor = "#6366f1"; e.currentTarget.style.transform = "translateY(-2px)"; }}}
                onMouseLeave={e => { e.currentTarget.style.borderColor = "#2a2a4a"; e.currentTarget.style.transform = "none"; }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#e0e0ff", lineHeight: 1.3 }}>{p.name}</div>
                <div style={{ fontSize: 11, color: "#7070a0" }}>{p.sku} · {p.category}</div>
                {p.serialized && <div style={{ fontSize: 10, color: "#f59e0b" }}>📋 Each unit has unique IMEI</div>}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "auto" }}>
                  <span style={{ fontSize: 16, fontWeight: 800, color: "#8b5cf6" }}>{currency(p.price)}</span>
                  <Badge color={stock < 5 ? "#ef4444" : "#10b981"}>{stock} in stock</Badge>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && <div style={{ gridColumn: "1/-1", textAlign: "center", color: "#606080", padding: 40 }}>No products found</div>}
        </div>
      </div>

      <div style={{ width: 340, flexShrink: 0, display: "flex", flexDirection: "column", background: "linear-gradient(180deg, #1a1a2e, #14142a)", border: "1px solid #2a2a4a", borderRadius: 16, padding: 18 }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: "#e0e0ff", marginBottom: 12, fontFamily: "'DM Sans', sans-serif" }}>🛒 Cart ({cart.reduce((s, c) => s + c.qty, 0)})</div>
        <Select label="Customer (optional)" options={[{ value: "", label: "Walk-in Customer" }, ...customers.map(c => ({ value: c.id, label: c.name }))]} value={selCustomer} onChange={e => setSelCustomer(e.target.value)} />
        <div style={{ flex: 1, overflowY: "auto", marginBottom: 12 }}>
          {cart.map(c => (
            <div key={c.cartItemId} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 0", borderBottom: "1px solid #222244" }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#d0d0f0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.name}</div>
                {(c.color || c.storage) && <div style={{ fontSize: 11, color: "#a78bfa", marginTop: 1 }}>{[c.color, c.storage].filter(Boolean).join(" · ")}</div>}
                {c.imei && <div style={{ fontSize: 10, color: "#f59e0b", fontFamily: "monospace", marginTop: 1 }}>IMEI/SN: {c.imei}</div>}
                <div style={{ fontSize: 12, color: "#8b5cf6" }}>{currency(c.price)}</div>
              </div>
              {c.unitId ? (
                <button onClick={() => removeFromCart(c.cartItemId)} style={{ background: "none", border: "1px solid #333360", borderRadius: 8, color: "#ef4444", cursor: "pointer", fontSize: 12, padding: "4px 10px" }}>✕</button>
              ) : (
                <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <button onClick={() => updateQty(c.cartItemId, c.qty - 1)} style={{ width: 26, height: 26, borderRadius: 8, border: "1px solid #333360", background: "none", color: "#c0c0e0", cursor: "pointer", fontSize: 14 }}>−</button>
                  <span style={{ width: 24, textAlign: "center", fontSize: 14, color: "#e0e0ff", fontWeight: 700 }}>{c.qty}</span>
                  <button onClick={() => updateQty(c.cartItemId, c.qty + 1)} style={{ width: 26, height: 26, borderRadius: 8, border: "1px solid #333360", background: "none", color: "#c0c0e0", cursor: "pointer", fontSize: 14 }}>+</button>
                </div>
              )}
              <div style={{ fontSize: 13, fontWeight: 700, color: "#e0e0ff", width: 64, textAlign: "right" }}>{currency(c.price * c.qty)}</div>
            </div>
          ))}
          {cart.length === 0 && <div style={{ textAlign: "center", color: "#505070", padding: 30, fontSize: 13 }}>Tap a product to add it</div>}
        </div>
        <Input label="Discount %" type="number" min={0} max={100} value={discount} onChange={e => setDiscount(Math.min(100, Math.max(0, +e.target.value)))} />
        <div style={{ borderTop: "1px solid #2a2a4a", paddingTop: 12, marginBottom: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#9090b8", marginBottom: 4 }}><span>Subtotal</span><span>{currency(subtotal)}</span></div>
          {discount > 0 && <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#ef4444", marginBottom: 4 }}><span>Discount ({discount}%)</span><span>-{currency(discountAmt)}</span></div>}
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20, fontWeight: 800, color: "#e0e0ff", marginTop: 6 }}><span>Total</span><span>{currency(total)}</span></div>
        </div>
        <Btn onClick={checkout} disabled={cart.length === 0} variant="success" style={{ width: "100%", padding: "14px 0", fontSize: 16 }}>Complete Sale</Btn>
      </div>

      {/* IMEI Picker */}
      <Modal open={!!imeiPicker} onClose={() => setImeiPicker(null)} title={imeiPicker ? `Select Unit — ${imeiPicker.name}` : ""} wide>
        {imeiPicker && (
          <div>
            <div style={{ fontSize: 13, color: "#9090b8", marginBottom: 14 }}>Each unit has a unique IMEI/Serial. Pick the one you're selling:</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 350, overflowY: "auto" }}>
              {pickerUnits.map(unit => (
                <div key={unit.id} onClick={() => addSerializedToCart(imeiPicker, unit)}
                  style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", background: "#12122a", border: "1px solid #2a2a4a", borderRadius: 12, cursor: "pointer", transition: "all 0.2s" }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = "#6366f1"; e.currentTarget.style.background = "#1a1a3a"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "#2a2a4a"; e.currentTarget.style.background = "#12122a"; }}>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 700, color: "#f59e0b", fontFamily: "monospace" }}>{unit.imei}</div>
                    <div style={{ fontSize: 12, color: "#a78bfa", marginTop: 3 }}>{[unit.color, unit.storage].filter(Boolean).join(" · ") || "No variant info"}</div>
                  </div>
                  <Btn variant="primary" style={{ padding: "6px 16px", fontSize: 13 }}>Select</Btn>
                </div>
              ))}
              {pickerUnits.length === 0 && <div style={{ textAlign: "center", color: "#606080", padding: 20 }}>All units are already in cart or sold</div>}
            </div>
          </div>
        )}
      </Modal>

      {/* Receipt */}
      <Modal open={!!showReceipt} onClose={() => setShowReceipt(null)} title="Receipt">
        {showReceipt && (
          <div style={{ fontFamily: "'Courier New', monospace", color: "#c0c0e0", fontSize: 13 }}>
            <div style={{ textAlign: "center", marginBottom: 14 }}>
              <div style={{ fontSize: 18, fontWeight: 700, color: "#e0e0ff" }}>📱 PHONE SHOP</div>
              <div style={{ color: "#7070a0", fontSize: 11 }}>{new Date(showReceipt.date).toLocaleString()}</div>
              <div style={{ color: "#7070a0", fontSize: 11 }}>Receipt #{showReceipt.id.toUpperCase()}</div>
            </div>
            <div style={{ borderTop: "1px dashed #333360", borderBottom: "1px dashed #333360", padding: "10px 0", margin: "10px 0" }}>
              {showReceipt.items.map((item, i) => (
                <div key={i} style={{ marginBottom: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span>{item.qty}x {item.name}</span>
                    <span>{currency(item.price * item.qty)}</span>
                  </div>
                  {item.imei && <div style={{ fontSize: 11, color: "#f59e0b", marginTop: 2, paddingLeft: 12 }}>┗ IMEI/SN: {item.imei}</div>}
                  {(item.color || item.storage) && <div style={{ fontSize: 11, color: "#a78bfa", paddingLeft: 12 }}>┗ {[item.color, item.storage].filter(Boolean).join(" · ")}</div>}
                </div>
              ))}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}><span>Subtotal:</span><span>{currency(showReceipt.subtotal)}</span></div>
            {showReceipt.discount > 0 && <div style={{ display: "flex", justifyContent: "space-between", color: "#ef4444" }}><span>Discount ({showReceipt.discount}%):</span><span>-{currency(showReceipt.discountAmt)}</span></div>}
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, fontWeight: 700, color: "#10b981", marginTop: 8 }}><span>TOTAL:</span><span>{currency(showReceipt.total)}</span></div>
            {showReceipt.customer && <div style={{ marginTop: 10, color: "#7070a0", fontSize: 11 }}>Customer: {customers.find(c => c.id === showReceipt.customer)?.name || "N/A"}</div>}
            <div style={{ textAlign: "center", marginTop: 16, color: "#505070", fontSize: 11 }}>Thank you for your purchase!</div>
          </div>
        )}
      </Modal>
    </div>
  );
};

// ─── Inventory ──────────────────────────────────────────────────────

const InventoryTab = ({ products, setProducts }) => {
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [unitsModal, setUnitsModal] = useState(null);
  const [newImei, setNewImei] = useState("");
  const [newColor, setNewColor] = useState("");
  const [newStorage, setNewStorage] = useState("");
  const blank = { name: "", category: "Smartphones", price: "", cost: "", stock: "", sku: "", serialized: true, units: [] };
  const [form, setForm] = useState(blank);

  const openAdd = () => { setForm(blank); setEditing(null); setShowModal(true); };
  const openEdit = (p) => {
    setForm({ ...p, price: String(p.price), cost: String(p.cost), stock: String(p.stock || 0) });
    setEditing(p.id);
    setShowModal(true);
  };
  const save = () => {
    const isSerialized = SERIALIZED_CATEGORIES.includes(form.category) || form.serialized;
    const item = { ...form, price: +form.price, cost: +form.cost, stock: isSerialized ? 0 : (+form.stock || 0), serialized: isSerialized, units: form.units || [] };
    if (!item.name || !item.price) return;
    if (editing) { setProducts(prev => prev.map(p => p.id === editing ? { ...p, ...item } : p)); }
    else { setProducts(prev => [...prev, { ...item, id: uid() }]); }
    setShowModal(false);
  };
  const del = (id) => setProducts(prev => prev.filter(p => p.id !== id));

  const addUnit = (productId) => {
    if (!newImei.trim()) return;
    const isDuplicate = products.some(p => (p.units || []).some(u => u.imei === newImei.trim()));
    if (isDuplicate) { alert("This IMEI/Serial already exists in inventory!"); return; }
    setProducts(prev => prev.map(p => p.id === productId ? { ...p, units: [...(p.units || []), { id: uid(), imei: newImei.trim(), color: newColor.trim(), storage: newStorage.trim(), status: "in_stock" }] } : p));
    setNewImei("");
    setNewColor("");
    setNewStorage("");
  };
  const removeUnit = (productId, unitId) => {
    setProducts(prev => prev.map(p => p.id === productId ? { ...p, units: (p.units || []).filter(u => u.id !== unitId) } : p));
  };

  const filtered = products.filter(p =>
    (catFilter === "All" || p.category === catFilter) &&
    (p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase()) || (p.units || []).some(u => u.imei.toLowerCase().includes(search.toLowerCase())))
  );

  const totalValue = products.reduce((s, p) => s + p.price * getStock(p), 0);
  const lowStock = products.filter(p => { const s = getStock(p); return s > 0 && s < 5; }).length;
  const outOfStock = products.filter(p => getStock(p) === 0).length;
  const currentUnitsProduct = unitsModal ? products.find(p => p.id === unitsModal.id) : null;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 16 }}>
        <StatCard label="Total Products" value={products.length} color="#6366f1" />
        <StatCard label="Total Stock Value" value={currency(totalValue)} color="#10b981" />
        <StatCard label="Low Stock" value={lowStock} color="#f59e0b" sub="Below 5 units" />
        <StatCard label="Out of Stock" value={outOfStock} color="#ef4444" />
      </div>
      <div style={{ display: "flex", gap: 10, marginBottom: 14, alignItems: "flex-end" }}>
        <div style={{ flex: 1 }}><Input placeholder="Search by name, SKU, or IMEI…" value={search} onChange={e => setSearch(e.target.value)} style={{ marginBottom: 0 }} /></div>
        <Select options={["All", ...CATEGORIES]} value={catFilter} onChange={e => setCatFilter(e.target.value)} style={{ width: 160, marginBottom: 0 }} />
        <Btn onClick={openAdd}>+ Add Product</Btn>
      </div>
      <div style={{ flex: 1, overflowY: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, fontFamily: "'DM Sans', sans-serif" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #2a2a4a", color: "#7070a0", textAlign: "left" }}>
              <th style={{ padding: "10px 8px" }}>SKU</th><th style={{ padding: "10px 8px" }}>Product</th><th style={{ padding: "10px 8px" }}>Type</th><th style={{ padding: "10px 8px" }}>Category</th>
              <th style={{ padding: "10px 8px", textAlign: "right" }}>Cost</th><th style={{ padding: "10px 8px", textAlign: "right" }}>Price</th>
              <th style={{ padding: "10px 8px", textAlign: "right" }}>Stock</th><th style={{ padding: "10px 8px", textAlign: "center" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(p => {
              const stock = getStock(p);
              return (
                <tr key={p.id} style={{ borderBottom: "1px solid #1e1e38", color: "#c0c0e0" }}>
                  <td style={{ padding: "10px 8px", fontFamily: "monospace", color: "#8b5cf6" }}>{p.sku}</td>
                  <td style={{ padding: "10px 8px", fontWeight: 600, color: "#e0e0ff" }}>{p.name}</td>
                  <td style={{ padding: "10px 8px" }}>
                    {p.serialized ? <Badge color="#f59e0b">Serialized</Badge> : <Badge color="#6b7280">Generic</Badge>}
                  </td>
                  <td style={{ padding: "10px 8px" }}><Badge>{p.category}</Badge></td>
                  <td style={{ padding: "10px 8px", textAlign: "right" }}>{currency(p.cost)}</td>
                  <td style={{ padding: "10px 8px", textAlign: "right", fontWeight: 700 }}>{currency(p.price)}</td>
                  <td style={{ padding: "10px 8px", textAlign: "right" }}>
                    <Badge color={stock === 0 ? "#ef4444" : stock < 5 ? "#f59e0b" : "#10b981"}>{stock}</Badge>
                  </td>
                  <td style={{ padding: "10px 8px", textAlign: "center", whiteSpace: "nowrap" }}>
                    {p.serialized && <button onClick={() => { setUnitsModal(p); setNewImei(""); setNewColor(""); setNewStorage(""); }} style={{ background: "none", border: "none", color: "#f59e0b", cursor: "pointer", marginRight: 6, fontSize: 13, fontWeight: 600 }}>Units</button>}
                    <button onClick={() => openEdit(p)} style={{ background: "none", border: "none", color: "#6366f1", cursor: "pointer", marginRight: 6, fontSize: 13 }}>Edit</button>
                    <button onClick={() => del(p.id)} style={{ background: "none", border: "none", color: "#ef4444", cursor: "pointer", fontSize: 13 }}>Del</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editing ? "Edit Product" : "Add Product"}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 14px" }}>
          <div style={{ gridColumn: "1/-1" }}><Input label="Product Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
          <Input label="SKU" value={form.sku} onChange={e => setForm({ ...form, sku: e.target.value })} />
          <Select label="Category" options={CATEGORIES} value={form.category} onChange={e => {
            const cat = e.target.value;
            setForm({ ...form, category: cat, serialized: SERIALIZED_CATEGORIES.includes(cat) });
          }} />
          <Input label="Cost Price (£)" type="number" min={0} value={form.cost} onChange={e => setForm({ ...form, cost: e.target.value })} />
          <Input label="Selling Price (£)" type="number" min={0} value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
          {!(SERIALIZED_CATEGORIES.includes(form.category) || form.serialized) && (
            <Input label="Stock Quantity" type="number" min={0} value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} />
          )}
        </div>
        {(SERIALIZED_CATEGORIES.includes(form.category) || form.serialized) && (
          <div style={{ background: "#12122a", borderRadius: 10, padding: 14, marginTop: 4, border: "1px solid #2a2a4a" }}>
            <div style={{ fontSize: 12, color: "#f59e0b", marginBottom: 0 }}>⚠️ Serialized product — stock is managed per unit. {editing ? 'Use the "Units" button in the table to add/remove individual IMEIs.' : 'After creating, use the "Units" button to add each device with its IMEI.'}</div>
          </div>
        )}
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 14 }}>
          <Btn variant="ghost" onClick={() => setShowModal(false)}>Cancel</Btn>
          <Btn onClick={save}>{editing ? "Save Changes" : "Add Product"}</Btn>
        </div>
      </Modal>

      <Modal wide open={!!unitsModal} onClose={() => setUnitsModal(null)} title={currentUnitsProduct ? `Manage Units — ${currentUnitsProduct.name}` : ""}>
        {currentUnitsProduct && (
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr auto", gap: 10, marginBottom: 6, alignItems: "flex-end" }}>
              <Input label="IMEI / Serial Number" placeholder="e.g. 353456789012350" value={newImei} onChange={e => setNewImei(e.target.value)} style={{ marginBottom: 0 }}
                onKeyDown={e => { if (e.key === "Enter") addUnit(currentUnitsProduct.id); }} />
              <Input label="Colour" placeholder="e.g. Black Titanium" value={newColor} onChange={e => setNewColor(e.target.value)} style={{ marginBottom: 0 }} />
              <Input label="Storage" placeholder="e.g. 256GB" value={newStorage} onChange={e => setNewStorage(e.target.value)} style={{ marginBottom: 0 }} />
              <Btn onClick={() => addUnit(currentUnitsProduct.id)} variant="success" style={{ marginBottom: 14 }}>+ Add</Btn>
            </div>
            <div style={{ fontSize: 12, color: "#7070a0", marginBottom: 10 }}>
              <Badge color="#10b981">{currentUnitsProduct.units.filter(u => u.status === "in_stock").length} in stock</Badge>
              <span style={{ marginLeft: 8 }}><Badge color="#6b7280">{currentUnitsProduct.units.filter(u => u.status === "sold").length} sold</Badge></span>
              <span style={{ marginLeft: 8, color: "#505070" }}>{currentUnitsProduct.units.length} total units</span>
            </div>
            <div style={{ maxHeight: 360, overflowY: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ borderBottom: "2px solid #2a2a4a", color: "#7070a0", textAlign: "left" }}>
                    <th style={{ padding: "8px" }}>#</th>
                    <th style={{ padding: "8px" }}>IMEI / Serial</th>
                    <th style={{ padding: "8px" }}>Colour</th>
                    <th style={{ padding: "8px" }}>Storage</th>
                    <th style={{ padding: "8px" }}>Status</th>
                    <th style={{ padding: "8px", textAlign: "center" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {currentUnitsProduct.units.map((u, i) => (
                    <tr key={u.id} style={{ borderBottom: "1px solid #1e1e38" }}>
                      <td style={{ padding: "8px", color: "#606080" }}>{i + 1}</td>
                      <td style={{ padding: "8px", fontFamily: "monospace", color: "#f59e0b", fontWeight: 700, fontSize: 14 }}>{u.imei}</td>
                      <td style={{ padding: "8px", color: "#a78bfa" }}>{u.color || "—"}</td>
                      <td style={{ padding: "8px", color: "#c0c0e0", fontWeight: 600 }}>{u.storage || "—"}</td>
                      <td style={{ padding: "8px" }}>
                        {u.status === "in_stock" ? <Badge color="#10b981">In Stock</Badge> : <Badge color="#6b7280">Sold</Badge>}
                      </td>
                      <td style={{ padding: "8px", textAlign: "center" }}>
                        {u.status === "in_stock" ? (
                          <button onClick={() => removeUnit(currentUnitsProduct.id, u.id)} style={{ background: "none", border: "none", color: "#ef4444", cursor: "pointer", fontSize: 12 }}>Remove</button>
                        ) : <span style={{ color: "#505070", fontSize: 11 }}>—</span>}
                      </td>
                    </tr>
                  ))}
                  {currentUnitsProduct.units.length === 0 && (
                    <tr><td colSpan={6} style={{ padding: 20, textAlign: "center", color: "#606080" }}>No units yet. Add IMEI/Serial numbers above.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

// ─── Customers ──────────────────────────────────────────────────────

const CustomersTab = ({ customers, setCustomers, sales }) => {
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState("");
  const blank = { name: "", phone: "", email: "", notes: "" };
  const [form, setForm] = useState(blank);

  const openAdd = () => { setForm(blank); setEditing(null); setShowModal(true); };
  const openEdit = (c) => { setForm(c); setEditing(c.id); setShowModal(true); };
  const save = () => {
    if (!form.name) return;
    if (editing) setCustomers(prev => prev.map(c => c.id === editing ? { ...c, ...form } : c));
    else setCustomers(prev => [...prev, { ...form, id: uid(), joined: today() }]);
    setShowModal(false);
  };
  const del = (id) => setCustomers(prev => prev.filter(c => c.id !== id));
  const filtered = customers.filter(c => c.name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search));
  const getSpent = (cid) => sales.filter(s => s.customer === cid).reduce((t, s) => t + s.total, 0);
  const getVisits = (cid) => sales.filter(s => s.customer === cid).length;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div style={{ display: "flex", gap: 10, marginBottom: 14, alignItems: "flex-end" }}>
        <div style={{ flex: 1 }}><Input placeholder="Search customers…" value={search} onChange={e => setSearch(e.target.value)} style={{ marginBottom: 0 }} /></div>
        <Btn onClick={openAdd}>+ Add Customer</Btn>
      </div>
      <div style={{ flex: 1, overflowY: "auto", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12, alignContent: "start" }}>
        {filtered.map(c => (
          <Card key={c.id} style={{ cursor: "pointer" }} onClick={() => openEdit(c)}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700, color: "#e0e0ff" }}>{c.name}</div>
                <div style={{ fontSize: 12, color: "#7070a0", marginTop: 3 }}>📱 {c.phone || "—"} · ✉️ {c.email || "—"}</div>
              </div>
              <button onClick={e => { e.stopPropagation(); del(c.id); }} style={{ background: "none", border: "none", color: "#ef4444", cursor: "pointer", fontSize: 12 }}>✕</button>
            </div>
            <div style={{ display: "flex", gap: 16, marginTop: 12 }}>
              <div><div style={{ fontSize: 11, color: "#7070a0" }}>Spent</div><div style={{ fontSize: 15, fontWeight: 700, color: "#10b981" }}>{currency(getSpent(c.id))}</div></div>
              <div><div style={{ fontSize: 11, color: "#7070a0" }}>Visits</div><div style={{ fontSize: 15, fontWeight: 700, color: "#6366f1" }}>{getVisits(c.id)}</div></div>
              <div><div style={{ fontSize: 11, color: "#7070a0" }}>Since</div><div style={{ fontSize: 15, fontWeight: 700, color: "#9090b8" }}>{c.joined || "—"}</div></div>
            </div>
            {c.notes && <div style={{ fontSize: 12, color: "#606080", marginTop: 8, fontStyle: "italic" }}>📝 {c.notes}</div>}
          </Card>
        ))}
        {filtered.length === 0 && <div style={{ gridColumn: "1/-1", textAlign: "center", color: "#606080", padding: 40 }}>No customers yet</div>}
      </div>
      <Modal open={showModal} onClose={() => setShowModal(false)} title={editing ? "Edit Customer" : "Add Customer"}>
        <Input label="Full Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
        <Input label="Phone Number" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
        <Input label="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
        <Input label="Notes" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
          <Btn variant="ghost" onClick={() => setShowModal(false)}>Cancel</Btn>
          <Btn onClick={save}>{editing ? "Save Changes" : "Add Customer"}</Btn>
        </div>
      </Modal>
    </div>
  );
};

// ─── Repairs ────────────────────────────────────────────────────────

const RepairsTab = ({ repairs, setRepairs, customers }) => {
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [statusFilter, setStatusFilter] = useState("All");
  const blank = { customer: "", device: "", imei: "", issue: "", status: "Received", cost: "", notes: "" };
  const [form, setForm] = useState(blank);

  const openAdd = () => { setForm(blank); setEditing(null); setShowModal(true); };
  const openEdit = (r) => { setForm({ ...r, cost: String(r.cost || "") }); setEditing(r.id); setShowModal(true); };
  const save = () => {
    if (!form.device || !form.issue) return;
    const item = { ...form, cost: +form.cost || 0 };
    if (editing) setRepairs(prev => prev.map(r => r.id === editing ? { ...r, ...item } : r));
    else setRepairs(prev => [...prev, { ...item, id: uid(), dateIn: today() }]);
    setShowModal(false);
  };
  const updateStatus = (id, status) => setRepairs(prev => prev.map(r => r.id === id ? { ...r, status } : r));
  const filtered = repairs.filter(r => statusFilter === "All" || r.status === statusFilter);
  const statusColors = { "Received": "#6366f1", "Diagnosing": "#a855f7", "Waiting for Parts": "#f59e0b", "In Repair": "#3b82f6", "Testing": "#06b6d4", "Ready for Pickup": "#10b981", "Completed": "#6b7280" };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 16 }}>
        <StatCard label="Active Repairs" value={repairs.filter(r => r.status !== "Completed").length} color="#f59e0b" />
        <StatCard label="Ready for Pickup" value={repairs.filter(r => r.status === "Ready for Pickup").length} color="#10b981" />
        <StatCard label="Completed" value={repairs.filter(r => r.status === "Completed").length} color="#6b7280" />
      </div>
      <div style={{ display: "flex", gap: 10, marginBottom: 14, alignItems: "flex-end" }}>
        <Select options={["All", ...REPAIR_STATUSES]} value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={{ width: 200, marginBottom: 0 }} />
        <div style={{ flex: 1 }} />
        <Btn onClick={openAdd}>+ New Repair</Btn>
      </div>
      <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 10 }}>
        {filtered.map(r => {
          const cust = customers.find(c => c.id === r.customer);
          return (
            <Card key={r.id} style={{ cursor: "pointer" }} onClick={() => openEdit(r)}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: 12, flexWrap: "wrap" }}>
                <div style={{ flex: 1, minWidth: 200 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                    <span style={{ fontSize: 15, fontWeight: 700, color: "#e0e0ff" }}>{r.device}</span>
                    <Badge color={statusColors[r.status] || "#6366f1"}>{r.status}</Badge>
                  </div>
                  {r.imei && <div style={{ fontSize: 12, color: "#f59e0b", fontFamily: "monospace", marginBottom: 3 }}>IMEI/SN: {r.imei}</div>}
                  <div style={{ fontSize: 13, color: "#9090b8" }}>Issue: {r.issue}</div>
                  {cust && <div style={{ fontSize: 12, color: "#7070a0", marginTop: 3 }}>Customer: {cust.name} · {cust.phone}</div>}
                  {r.notes && <div style={{ fontSize: 12, color: "#606080", marginTop: 3 }}>📝 {r.notes}</div>}
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 11, color: "#7070a0" }}>Date In</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#c0c0e0" }}>{r.dateIn}</div>
                  {r.cost > 0 && <div style={{ fontSize: 15, fontWeight: 700, color: "#10b981", marginTop: 4 }}>{currency(r.cost)}</div>}
                </div>
              </div>
              <div style={{ display: "flex", gap: 6, marginTop: 10, flexWrap: "wrap" }}>
                {REPAIR_STATUSES.map(s => (
                  <button key={s} onClick={e => { e.stopPropagation(); updateStatus(r.id, s); }}
                    style={{ fontSize: 10, padding: "3px 8px", borderRadius: 6, border: `1px solid ${r.status === s ? statusColors[s] : "#2a2a4a"}`, background: r.status === s ? `${statusColors[s]}22` : "transparent", color: r.status === s ? statusColors[s] : "#505070", cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}>
                    {s}
                  </button>
                ))}
              </div>
            </Card>
          );
        })}
        {filtered.length === 0 && <div style={{ textAlign: "center", color: "#606080", padding: 40 }}>No repairs found</div>}
      </div>
      <Modal open={showModal} onClose={() => setShowModal(false)} title={editing ? "Edit Repair" : "New Repair"}>
        <Select label="Customer" options={[{ value: "", label: "Select customer…" }, ...customers.map(c => ({ value: c.id, label: c.name }))]} value={form.customer} onChange={e => setForm({ ...form, customer: e.target.value })} />
        <Input label="Device" placeholder="e.g. iPhone 15 Pro" value={form.device} onChange={e => setForm({ ...form, device: e.target.value })} />
        <Input label="IMEI / Serial Number" placeholder="e.g. 353456789012345" value={form.imei} onChange={e => setForm({ ...form, imei: e.target.value })} />
        <Input label="Issue Description" placeholder="e.g. Cracked screen, not charging" value={form.issue} onChange={e => setForm({ ...form, issue: e.target.value })} />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 14px" }}>
          <Select label="Status" options={REPAIR_STATUSES} value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} />
          <Input label="Repair Cost (£)" type="number" min={0} value={form.cost} onChange={e => setForm({ ...form, cost: e.target.value })} />
        </div>
        <Input label="Notes" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
          <Btn variant="ghost" onClick={() => setShowModal(false)}>Cancel</Btn>
          <Btn onClick={save}>{editing ? "Save Changes" : "Create Repair"}</Btn>
        </div>
      </Modal>
    </div>
  );
};

// ─── Reports ────────────────────────────────────────────────────────

const ReportsTab = ({ sales, products, repairs }) => {
  const [range, setRange] = useState("all");
  const now = new Date();
  const filterDate = (d) => {
    if (range === "all") return true;
    const diff = (now - new Date(d)) / 86400000;
    if (range === "today") return diff < 1;
    if (range === "week") return diff < 7;
    if (range === "month") return diff < 30;
    return true;
  };
  const filtered = sales.filter(s => filterDate(s.date));
  const revenue = filtered.reduce((t, s) => t + s.total, 0);
  const itemsSold = filtered.reduce((t, s) => t + s.items.reduce((a, i) => a + i.qty, 0), 0);
  const avgSale = filtered.length ? revenue / filtered.length : 0;
  const prodMap = {};
  filtered.forEach(s => s.items.forEach(i => { prodMap[i.name] = (prodMap[i.name] || 0) + i.qty; }));
  const topProducts = Object.entries(prodMap).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const dailyRev = {};
  for (let i = 6; i >= 0; i--) { const d = new Date(now); d.setDate(d.getDate() - i); dailyRev[d.toISOString().slice(0, 10)] = 0; }
  sales.forEach(s => { const key = s.date.slice(0, 10); if (dailyRev[key] !== undefined) dailyRev[key] += s.total; });
  const maxDailyRev = Math.max(...Object.values(dailyRev), 1);
  const repairRev = repairs.filter(r => r.status === "Completed").reduce((t, r) => t + (r.cost || 0), 0);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", overflowY: "auto" }}>
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        {[["all", "All Time"], ["today", "Today"], ["week", "This Week"], ["month", "This Month"]].map(([v, l]) => (
          <button key={v} onClick={() => setRange(v)} style={{ padding: "8px 16px", borderRadius: 10, border: `1px solid ${range === v ? "#6366f1" : "#2a2a4a"}`, background: range === v ? "#6366f122" : "transparent", color: range === v ? "#8b5cf6" : "#7070a0", cursor: "pointer", fontSize: 13, fontWeight: 600, fontFamily: "'DM Sans', sans-serif" }}>{l}</button>
        ))}
      </div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 20 }}>
        <StatCard label="Total Revenue" value={currency(revenue)} color="#10b981" sub={`${filtered.length} transactions`} />
        <StatCard label="Items Sold" value={itemsSold} color="#6366f1" />
        <StatCard label="Average Sale" value={currency(avgSale)} color="#8b5cf6" />
        <StatCard label="Repair Revenue" value={currency(repairRev)} color="#f59e0b" />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Card>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#e0e0ff", marginBottom: 14 }}>Revenue (Last 7 Days)</div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 140 }}>
            {Object.entries(dailyRev).map(([day, val]) => (
              <div key={day} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                <div style={{ fontSize: 10, color: "#8b5cf6", fontWeight: 700 }}>{val > 0 ? `£${Math.round(val)}` : ""}</div>
                <div style={{ width: "100%", borderRadius: "6px 6px 0 0", background: "linear-gradient(180deg, #6366f1, #8b5cf6)", height: `${Math.max((val / maxDailyRev) * 120, 4)}px`, transition: "height 0.3s" }} />
                <div style={{ fontSize: 10, color: "#606080" }}>{day.slice(5)}</div>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#e0e0ff", marginBottom: 14 }}>Top Selling Products</div>
          {topProducts.length === 0 && <div style={{ color: "#606080", fontSize: 13 }}>No sales data yet</div>}
          {topProducts.map(([name, qty], i) => (
            <div key={name} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <span style={{ width: 22, height: 22, borderRadius: 6, background: `${["#6366f1", "#8b5cf6", "#a855f7", "#c084fc", "#d8b4fe"][i]}33`, color: ["#6366f1", "#8b5cf6", "#a855f7", "#c084fc", "#d8b4fe"][i], display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700 }}>{i + 1}</span>
              <span style={{ flex: 1, fontSize: 13, color: "#c0c0e0" }}>{name}</span>
              <Badge color="#8b5cf6">{qty} sold</Badge>
            </div>
          ))}
        </Card>
        <Card style={{ gridColumn: "1/-1" }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#e0e0ff", marginBottom: 14 }}>Recent Sales</div>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, fontFamily: "'DM Sans', sans-serif" }}>
            <thead>
              <tr style={{ borderBottom: "2px solid #2a2a4a", color: "#7070a0", textAlign: "left" }}>
                <th style={{ padding: "8px" }}>Date</th><th style={{ padding: "8px" }}>Items</th><th style={{ padding: "8px" }}>Variant / IMEI</th><th style={{ padding: "8px", textAlign: "right" }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {filtered.slice(-10).reverse().map(s => (
                <tr key={s.id} style={{ borderBottom: "1px solid #1e1e38", color: "#c0c0e0" }}>
                  <td style={{ padding: "8px" }}>{new Date(s.date).toLocaleString()}</td>
                  <td style={{ padding: "8px" }}>{s.items.map(i => `${i.qty}x ${i.name}`).join(", ")}</td>
                  <td style={{ padding: "8px", fontSize: 11 }}>
                    {s.items.filter(i => i.imei).map((i, idx) => (
                      <div key={idx} style={{ marginBottom: 2 }}>
                        {(i.color || i.storage) && <span style={{ color: "#a78bfa" }}>{[i.color, i.storage].filter(Boolean).join(" · ")} </span>}
                        <span style={{ fontFamily: "monospace", color: "#f59e0b" }}>{i.imei}</span>
                      </div>
                    ))}
                    {!s.items.some(i => i.imei) && <span style={{ color: "#505070" }}>—</span>}
                  </td>
                  <td style={{ padding: "8px", textAlign: "right", fontWeight: 700, color: "#10b981" }}>{currency(s.total)}</td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={4} style={{ padding: 20, textAlign: "center", color: "#606080" }}>No sales recorded yet</td></tr>}
            </tbody>
          </table>
        </Card>
      </div>
    </div>
  );
};

// ─── Main App ───────────────────────────────────────────────────────

export default function PhoneShopPOS() {
  const [tab, setTab] = useState("pos");
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [repairs, setRepairs] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    (async () => {
      const [p, s, c, r] = await Promise.all([
        loadData("pos-products-v3", SAMPLE_PRODUCTS),
        loadData("pos-sales-v3", []),
        loadData("pos-customers-v3", []),
        loadData("pos-repairs-v3", []),
      ]);
      setProducts(p); setSales(s); setCustomers(c); setRepairs(r);
      setLoaded(true);
    })();
  }, []);

  useEffect(() => { if (loaded) saveData("pos-products-v3", products); }, [products, loaded]);
  useEffect(() => { if (loaded) saveData("pos-sales-v3", sales); }, [sales, loaded]);
  useEffect(() => { if (loaded) saveData("pos-customers-v3", customers); }, [customers, loaded]);
  useEffect(() => { if (loaded) saveData("pos-repairs-v3", repairs); }, [repairs, loaded]);

  const resetAll = async () => {
    if (!confirm("Reset ALL data? This cannot be undone.")) return;
    setProducts(SAMPLE_PRODUCTS); setSales([]); setCustomers([]); setRepairs([]);
  };

  if (!loaded) return (
    <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#0e0e1a", color: "#8b5cf6", fontFamily: "'DM Sans', sans-serif", fontSize: 18 }}>
      <div style={{ textAlign: "center" }}><div style={{ fontSize: 48, marginBottom: 12 }}>📱</div>Loading Phone Shop POS…</div>
    </div>
  );

  return (
    <div style={{ height: "100vh", display: "flex", fontFamily: "'DM Sans', sans-serif", background: "#0e0e1a", color: "#c0c0e0", overflow: "hidden" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      <div style={{ width: sidebarOpen ? 220 : 64, flexShrink: 0, background: "linear-gradient(180deg, #12122a, #0e0e1a)", borderRight: "1px solid #1e1e38", display: "flex", flexDirection: "column", transition: "width 0.3s", overflow: "hidden" }}>
        <div style={{ padding: sidebarOpen ? "20px 18px" : "20px 12px", borderBottom: "1px solid #1e1e38", display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }} onClick={() => setSidebarOpen(!sidebarOpen)}>
          <span style={{ fontSize: 28 }}>📱</span>
          {sidebarOpen && <div><div style={{ fontSize: 16, fontWeight: 800, color: "#e0e0ff", whiteSpace: "nowrap" }}>Phone Shop</div><div style={{ fontSize: 11, color: "#6366f1", fontWeight: 600 }}>POS SYSTEM</div></div>}
        </div>
        <nav style={{ flex: 1, padding: "12px 8px" }}>
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)} style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", padding: "11px 14px", marginBottom: 4, borderRadius: 12, border: "none", background: tab === t ? "linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.1))" : "transparent", color: tab === t ? "#a78bfa" : "#6060a0", cursor: "pointer", fontSize: 14, fontWeight: tab === t ? 700 : 500, fontFamily: "'DM Sans', sans-serif", textAlign: "left", transition: "all 0.2s", borderLeft: tab === t ? "3px solid #8b5cf6" : "3px solid transparent" }}>
              <svg width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d={TAB_ICONS[t]} /></svg>
              {sidebarOpen && <span style={{ whiteSpace: "nowrap" }}>{TAB_LABELS[t]}</span>}
            </button>
          ))}
        </nav>
        {sidebarOpen && <div style={{ padding: "12px 14px", borderTop: "1px solid #1e1e38" }}><button onClick={resetAll} style={{ fontSize: 11, color: "#505070", background: "none", border: "none", cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}>🔄 Reset All Data</button></div>}
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <header style={{ padding: "16px 24px", borderBottom: "1px solid #1e1e38", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "#e0e0ff" }}>{TAB_LABELS[tab]}</h1>
          <div style={{ fontSize: 13, color: "#606080" }}>{new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</div>
        </header>
        <main style={{ flex: 1, padding: 20, overflow: "hidden", display: "flex", flexDirection: "column" }}>
          {tab === "pos" && <POSTab products={products} setProducts={setProducts} sales={sales} setSales={setSales} customers={customers} />}
          {tab === "inventory" && <InventoryTab products={products} setProducts={setProducts} />}
          {tab === "customers" && <CustomersTab customers={customers} setCustomers={setCustomers} sales={sales} />}
          {tab === "repairs" && <RepairsTab repairs={repairs} setRepairs={setRepairs} customers={customers} />}
          {tab === "reports" && <ReportsTab sales={sales} products={products} repairs={repairs} />}
        </main>
      </div>
    </div>
  );
}
