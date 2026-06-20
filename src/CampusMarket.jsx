import { useState, useEffect, useRef, useCallback } from "react";
import {
  Search, Home, Grid, Plus, MessageCircle, X, ShieldCheck, Stamp, ChevronLeft,
  Image as ImageIcon, Send, LogOut, User, Tag, Clock, CheckCircle2,
  AlertCircle, Banknote, ShoppingBag, Inbox, Star
} from "lucide-react";

/* ----------------------------------------------------------------
   UNITRADE — Campus Marketplace demo prototype
   Persistence: trình duyệt (localStorage), all data namespaced "cm:"
   ---------------------------------------------------------------- */

const STORAGE_KEYS = {
  products: "cm:products",
  orders: "cm:orders",
  threads: "cm:threads",
  session: "cm:session",
};

const ESCROW_ACCOUNT = {
  bank: "Ngân hàng TMCP Quân Đội (MB Bank)",
  number: "0399 8888 6868",
  name: "BQT UNITRADE - VÍ ĐẢM BẢO",
  branch: "PGD Đại học Quốc gia",
};

const ADDRESS_PRESETS = [
  { key: "dorm", label: "Phòng trọ", details: "Phòng 202, Tòa A, KTX Đại học Bách Khoa", note: "Gặp ở cổng sau, gọi trước 15 phút" },
  { key: "gate", label: "Cổng trường", details: "Cổng chính Đại học Bách Khoa", note: "Chờ tại ghế đá, có áo xanh" },
  { key: "lecture", label: "Giảng đường", details: "Giảng đường A1, tầng 2", note: "Gửi lên phòng học nếu vắng" },
  { key: "kitchen", label: "Khu nhà ăn", details: "Nhà ăn KTX, gần cổng H", note: "Nhận ở khu vực mua nước" },
];

const PAYMENT_METHODS = [
  { key: "escrow", label: "Ví Đảm Bảo UniTrade", description: "Tiền được giữ lại và chỉ giải ngân khi bạn xác nhận đã nhận đúng đồ.", badge: "Khuyên dùng" },
  { key: "bank", label: "Chuyển khoản ngân hàng / QR", description: "Tự động tạo mã QR chứa thông tin và số tiền chuyển.", badge: "Nhanh gọn" },
  { key: "cash", label: "Tiền mặt (Giao dịch trực tiếp)", description: "Thích hợp nội khu, kiểm tra đồ rồi thanh toán.", badge: "An toàn nội khu" },
  { key: "ewallet", label: "Ví điện tử (Momo, ZaloPay)", description: "Tiện lợi, phù hợp sinh viên thường xuyên dùng ví điện tử.", badge: "Tiện lợi" },
];

const CATEGORIES = [
  { key: "all", label: "Tất cả", emoji: "🔎", note: "" },
  { key: "books", label: "Sách & Giáo trình", emoji: "📚", note: "Kéo-thả dễ dàng" },
  { key: "electronics", label: "Đồ điện tử", emoji: "💻", note: "Máy tính, điện thoại" },
  { key: "furniture", label: "Nội thất trọ", emoji: "🛋️", note: "Bàn, ghế, tủ" },
  { key: "shipping", label: "Vận chuyển trợ giá", emoji: "🚚", note: "Gọi xe, shipper" },
  { key: "rental", label: "Thuê đồ cồng kềnh", emoji: "📦", note: "Tủ lạnh, máy giặt" },
  { key: "home", label: "Đồ gia dụng", emoji: "🍳", note: "Bếp, nồi, quạt" },
  { key: "safe", label: "Giao dịch an toàn", emoji: "🛡️", note: "Ví đảm bảo" },
  { key: "local", label: "Góc Bách-Kinh-Xây/KTX", emoji: "🏘️", note: "Gần bạn <2km" },
];

const SEED_PRODUCTS = [
  {
    id: "p1",
    title: "Giáo trình Giải tích 1 + 2 (còn mới 90%)",
    price: 85000,
    category: "books",
    desc: "Sách gần như mới, có ghi chú bằng bút chì ở vài trang, dễ tẩy. Phù hợp sinh viên năm nhất khối ngành kỹ thuật.",
    seller: "ngoc.tran@vnu.edu.vn",
    sellerName: "Ngọc Trần",
    img: "📘",
    color: "#2D5A4A",
    status: "available",
    createdAt: Date.now() - 86400000 * 2,
  },
  {
    id: "p2",
    title: "Bàn phím cơ Akko 3068 (đã thay switch đỏ)",
    price: 650000,
    category: "electronics",
    desc: "Dùng 8 tháng, còn bảo hành cửa hàng 4 tháng. Tặng kèm dây cáp type-C dự phòng.",
    seller: "minh.le@hust.edu.vn",
    sellerName: "Minh Lê",
    sellerVerified: true,
    rating: 4.9,
    imageUrl: "https://images.unsplash.com/photo-1527430253228-e93688616381?auto=format&fit=crop&w=800&q=80",
    color: "#D4753E",
    serviceTags: ["Bảo hành 1 tháng"],
    location: "KTX Bách Khoa",
    distanceMeters: 800,
    status: "available",
    createdAt: Date.now() - 86400000 * 5,
  },
  {
    id: "p3",
    title: "Xe đạp mini Nhật, líp 6 tốc độ",
    price: 1200000,
    category: "local",
    desc: "Xe đi học hằng ngày, lốp mới thay tháng trước, có giỏ trước. Hẹn xem trực tiếp tại KTX khu B.",
    seller: "an.pham@ftu.edu.vn",
    sellerName: "An Phạm",
    sellerVerified: true,
    rating: 5.0,
    imageUrl: "https://images.unsplash.com/photo-1518655048521-f130df041f66?auto=format&fit=crop&w=800&q=80",
    color: "#E8B84B",
    serviceTags: ["Có dịch vụ bưng bê tận giường"],
    location: "KTX Bách Khoa",
    distanceMeters: 650,
    status: "escrow",
    createdAt: Date.now() - 86400000 * 1,
  },
  {
    id: "p4",
    title: "Quạt tích điện mini bàn học",
    price: 120000,
    category: "home",
    desc: "Dùng được khoảng 6 tiếng/lần sạc, đủ mát cho góc học tập nhỏ.",
    seller: "ngoc.tran@vnu.edu.vn",
    sellerName: "Ngọc Trần",
    sellerVerified: false,
    rating: 4.7,
    imageUrl: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80",
    color: "#2D5A4A",
    serviceTags: ["Có dịch vụ bưng bê tận giường"],
    location: "KTX Bách Khoa",
    distanceMeters: 1350,
    status: "available",
    createdAt: Date.now() - 86400000 * 3,
  },
];

function formatVND(n) {
  return n.toLocaleString("vi-VN") + " đ";
}

function timeAgo(ts) {
  const diff = Date.now() - ts;
  const days = Math.floor(diff / 86400000);
  if (days <= 0) return "Hôm nay";
  if (days === 1) return "Hôm qua";
  return `${days} ngày trước`;
}

function paymentMethodLabel(key) {
  return PAYMENT_METHODS.find((m) => m.key === key)?.label || "Phương thức thanh toán";
}

function paymentMethodInfo(key) {
  const method = PAYMENT_METHODS.find((m) => m.key === key);
  if (!method) return null;
  return method.description;
}

function toDistanceLabel(meters) {
  if (meters == null) return "";
  return meters < 1000 ? `${meters}m` : `${(meters / 1000).toFixed(1)}km`;
}

function sellerStars(rating) {
  const filled = Math.round(rating || 0);
  return Array.from({ length: 5 }, (_, i) => (
    <Star key={i} size={12} style={{ color: i < filled ? COLORS.butter : COLORS.line }} />
  ));
}

function isEduEmail(email) {
  return /^[^\s@]+@[^\s@]+\.edu(\.[a-z]{2,})?$/i.test(email.trim());
}

function uid(prefix = "id") {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

/* ---------------- storage helpers (graceful fallback) ---------------- */

async function storageGet(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

async function storageSet(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore — in-memory state still works for this session */
  }
}

/* ============================== APP ============================== */

export default function CampusMarket() {
  const [booted, setBooted] = useState(false);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [threads, setThreads] = useState([]);
  const [session, setSession] = useState(null); // { email, name }

  const [view, setView] = useState({ name: "home" }); // home | product | sell | chat | orders | login
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [toast, setToast] = useState(null);

  // ---- boot: load persisted data ----
  useEffect(() => {
    (async () => {
      const [p, o, t, s] = await Promise.all([
        storageGet(STORAGE_KEYS.products, null),
        storageGet(STORAGE_KEYS.orders, []),
        storageGet(STORAGE_KEYS.threads, []),
        storageGet(STORAGE_KEYS.session, null),
      ]);
      setProducts(p && p.length ? p : SEED_PRODUCTS);
      setOrders(o || []);
      setThreads(t || []);
      setSession(s || null);
      setBooted(true);
    })();
  }, []);

  // persist on change (after boot)
  useEffect(() => { if (booted) storageSet(STORAGE_KEYS.products, products); }, [products, booted]);
  useEffect(() => { if (booted) storageSet(STORAGE_KEYS.orders, orders); }, [orders, booted]);
  useEffect(() => { if (booted) storageSet(STORAGE_KEYS.threads, threads); }, [threads, booted]);
  useEffect(() => { if (booted) storageSet(STORAGE_KEYS.session, session); }, [session, booted]);

  const showToast = useCallback((msg, kind = "ok") => {
    setToast({ msg, kind, id: uid("t") });
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const requireAuth = useCallback((cb) => {
    if (!session) {
      showToast("Vui lòng đăng nhập để tiếp tục", "info");
      setView({ name: "login", next: cb });
      return false;
    }
    cb && cb();
    return true;
  }, [session, showToast]);

  function handleLogin(email, name) {
    const s = { email: email.trim().toLowerCase(), name: name.trim() || email.split("@")[0] };
    setSession(s);
    showToast(`Đã xác minh email .edu — chào ${s.name}!`);
    const next = view.next;
    setView({ name: "home" });
    if (next) setTimeout(next, 50);
  }

  function handleLogout() {
    setSession(null);
    setView({ name: "home" });
    showToast("Đã đăng xuất", "info");
  }

  function addProduct(p) {
    const newP = {
      id: uid("p"),
      status: "available",
      createdAt: Date.now(),
      seller: session.email,
      sellerName: session.name,
      ...p,
    };
    setProducts((prev) => [newP, ...prev]);
    showToast("Đã đăng tin bán thành công!");
    setView({ name: "product", id: newP.id });
  }

  function placeOrder(product, details) {
    const order = {
      id: uid("o"),
      productId: product.id,
      productTitle: product.title,
      price: product.price,
      buyer: session.email,
      buyerName: session.name,
      seller: product.seller,
      sellerName: product.sellerName,
      status: "pending_payment", // pending_payment -> escrow -> completed
      paymentMethod: details.paymentMethod,
      shippingAddress: details.address,
      shippingNote: details.note,
      createdAt: Date.now(),
    };
    setOrders((prev) => [order, ...prev]);
    setProducts((prev) => prev.map((p) => (p.id === product.id ? { ...p, status: "escrow" } : p)));
    showToast(`Đã tạo đơn — phương thức ${paymentMethodLabel(details.paymentMethod)} được ghi nhận`);
    return order;
  }

  function markEscrowReceived(orderId) {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: "escrow" } : o)));
    showToast("Ví Đảm Bảo đã ghi nhận tiền giữ hộ");
  }

  function markCompleted(orderId) {
    let prodId = null;
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) { prodId = o.productId; return { ...o, status: "completed" }; }
        return o;
      })
    );
    if (prodId) {
      setProducts((prev) => prev.map((p) => (p.id === prodId ? { ...p, status: "sold" } : p)));
    }
    showToast("Giao dịch hoàn tất — đã giải ngân cho người bán");
  }

  function getOrCreateThread(product) {
    const existing = threads.find(
      (t) => t.productId === product.id && t.participants.includes(session.email)
    );
    if (existing) return existing;
    const t = {
      id: uid("th"),
      productId: product.id,
      productTitle: product.title,
      participants: [session.email, product.seller],
      names: { [session.email]: session.name, [product.seller]: product.sellerName },
      messages: [
        {
          id: uid("m"),
          from: "system",
          text: `Cuộc trò chuyện về "${product.title}" đã bắt đầu. Hãy trao đổi lịch hẹn và xác nhận tình trạng sản phẩm trước khi đặt mua.`,
          at: Date.now(),
        },
      ],
      updatedAt: Date.now(),
    };
    setThreads((prev) => [t, ...prev]);
    return t;
  }

  function sendMessage(threadId, text) {
    if (!text.trim()) return;
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              messages: [...t.messages, { id: uid("m"), from: session.email, text: text.trim(), at: Date.now() }],
              updatedAt: Date.now(),
            }
          : t
      )
    );
  }

  const filtered = products.filter((p) => {
    const matchQ = query.trim() === "" || p.title.toLowerCase().includes(query.trim().toLowerCase());
    const matchC = category === "all" || p.category === category;
    return matchQ && matchC;
  });

  const myThreadsCount = session ? threads.filter((t) => t.participants.includes(session.email)).length : 0;

  if (!booted) {
    return (
      <div style={{ ...styles.app, alignItems: "center", justifyContent: "center", minHeight: 480 }}>
        <div style={{ color: COLORS.ink, fontFamily: FONT.body, opacity: 0.6 }}>Đang tải bảng tin…</div>
      </div>
    );
  }

  return (
    <div style={styles.app}>
      <FontFaces />
      <TopBar
        session={session}
        onHome={() => setView({ name: "home" })}
        onSell={() => requireAuth(() => setView({ name: "sell" }))}
        onOrders={() => requireAuth(() => setView({ name: "orders" }))}
        onInbox={() => requireAuth(() => setView({ name: "inbox" }))}
        onLogin={() => setView({ name: "login" })}
        onLogout={handleLogout}
        inboxCount={myThreadsCount}
      />

      <main style={styles.main}>
        {view.name === "home" && (
          <HomeView
            products={filtered}
            query={query} setQuery={setQuery}
            category={category} setCategory={setCategory}
            onOpen={(id) => setView({ name: "product", id })}
            onAction={(a) => setView(a)}
          />
        )}

        {view.name === "product" && (
          <ProductView
            product={products.find((p) => p.id === view.id)}
            session={session}
            orders={orders}
            onBack={() => setView({ name: "home" })}
            onBuy={(p) => requireAuth(() => setView({ name: "checkout", id: p.id }))}
            onChat={(p) =>
              requireAuth(() => {
                const t = getOrCreateThread(p);
                setView({ name: "chat", id: t.id });
              })
            }
          />
        )}

        {view.name === "checkout" && (
          <CheckoutView
            product={products.find((p) => p.id === view.id)}
            session={session}
            onConfirm={(p, details) => {
              const order = placeOrder(p, details);
              setView({ name: "orderStatus", id: order.id });
            }}
            onBack={() => setView({ name: "product", id: view.id })}
          />
        )}

        {view.name === "orderStatus" && (
          <OrderStatusView
            order={orders.find((o) => o.id === view.id)}
            session={session}
            onMarkEscrow={markEscrowReceived}
            onComplete={markCompleted}
            onBack={() => setView({ name: "home" })}
          />
        )}

        {view.name === "orders" && (
          <OrdersListView
            orders={orders.filter((o) => o.buyer === session.email || o.seller === session.email)}
            session={session}
            onOpen={(id) => setView({ name: "orderStatus", id })}
          />
        )}

        {view.name === "sell" && (
          <SellView onSubmit={addProduct} onCancel={() => setView({ name: "home" })} />
        )}

        {view.name === "chat" && (
          <ChatView
            thread={threads.find((t) => t.id === view.id)}
            session={session}
            onSend={(text) => sendMessage(view.id, text)}
            onBack={() => setView({ name: "inbox" })}
          />
        )}

        {view.name === "inbox" && (
          <InboxView
            threads={threads.filter((t) => t.participants.includes(session.email))}
            session={session}
            onOpen={(id) => setView({ name: "chat", id })}
          />
        )}

        {view.name === "profile" && session && (
          <ProfileView
            session={session}
            orders={orders}
            products={products}
            onBack={() => setView({ name: "home" })}
            onLogout={handleLogout}
          />
        )}

        {view.name === "login" && (
          <LoginView onLogin={handleLogin} onCancel={() => setView({ name: "home" })} />
        )}
      </main>

      <BottomNav
        session={session}
        onHome={() => setView({ name: "home" })}
        onCategory={() => {
          setCategory("all");
          setView({ name: "home" });
        }}
        onSell={() => requireAuth(() => setView({ name: "sell" }))}
        onChat={() => requireAuth(() => setView({ name: "inbox" }))}
        onProfile={() => requireAuth(() => setView({ name: "profile" }))}
        onLogin={() => setView({ name: "login" })}
      />
      {toast && <Toast toast={toast} />}
    </div>
  );
}

/* ============================== STYLE TOKENS ============================== */

const COLORS = {
  paper: "#FAF7F0",
  paperDeep: "#F1ECE0",
  ink: "#1F2A24",
  inkSoft: "#5B6760",
  moss: "#2D5A4A",
  mossDeep: "#214437",
  rust: "#D4753E",
  rustDeep: "#B85F2D",
  butter: "#E8B84B",
  line: "#E4DCC8",
  white: "#FFFEFB",
  danger: "#B5482F",
};

const FONT = {
  display: "'CM Display', Georgia, serif",
  body: "'CM Body', -apple-system, BlinkMacSystemFont, sans-serif",
};

function FontFaces() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;0,9..144,700;1,9..144,500&family=Inter:wght@400;500;600;700&display=swap');
      .cm-root, .cm-root * { box-sizing: border-box; }
      .cm-root { font-family: ${FONT.body}; }
      .cm-display { font-family: 'Fraunces', ${FONT.display}; }
      .cm-scroll::-webkit-scrollbar { width: 8px; }
      .cm-scroll::-webkit-scrollbar-thumb { background: ${COLORS.line}; border-radius: 4px; }
      .cm-card { transition: transform .18s ease, box-shadow .18s ease; }
      .cm-card:hover { transform: translateY(-3px) rotate(-0.3deg); box-shadow: 0 10px 24px rgba(31,42,36,0.12); }
      .cm-btn { transition: transform .12s ease, box-shadow .12s ease, background .15s ease; }
      .cm-btn:active { transform: scale(0.97); }
      .cm-focus:focus-visible { outline: 2px solid ${COLORS.moss}; outline-offset: 2px; }
      @media (max-width: 720px) { .cm-navlabel { display: none; } }
      @keyframes cm-stamp-in {
        0% { transform: scale(2.2) rotate(-18deg); opacity: 0; }
        60% { transform: scale(0.92) rotate(-8deg); opacity: 1; }
        100% { transform: scale(1) rotate(-8deg); opacity: 1; }
      }
      .cm-stamp { animation: cm-stamp-in .5s cubic-bezier(.2,1.4,.4,1) both; }
      @keyframes cm-toast-in { from { transform: translate(-50%, 12px); opacity: 0; } to { transform: translate(-50%, 0); opacity: 1; } }
      .cm-toast { animation: cm-toast-in .25s ease both; }
      @media (prefers-reduced-motion: reduce) {
        .cm-card:hover { transform: none; }
        .cm-stamp { animation: none; }
        .cm-toast { animation: none; }
      }
    `}</style>
  );
}

const styles = {
  app: {
    fontFamily: FONT.body,
    background: COLORS.paper,
    color: COLORS.ink,
    minHeight: 600,
    display: "flex",
    flexDirection: "column",
    borderRadius: 12,
    overflow: "hidden",
    border: `1px solid ${COLORS.line}`,
    paddingBottom: 110,
    position: "relative",
  },
  main: {
    flex: 1,
    padding: "20px 22px 40px",
    maxWidth: 980,
    width: "100%",
    margin: "0 auto",
  },
};

/* ============================== TOP BAR ============================== */

function TopBar({ session, onHome, onSell, onOrders, onInbox, onLogin, onLogout, inboxCount }) {
  return (
    <div
      className="cm-root"
      style={{
        background: COLORS.moss,
        color: COLORS.white,
        padding: "14px 22px",
        display: "flex",
        alignItems: "center",
        gap: 16,
        flexWrap: "wrap",
      }}
    >
      <button onClick={onHome} className="cm-btn cm-focus" style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 8, padding: 0 }}>
        <span style={{ fontSize: 22 }}>🎓</span>
        <span className="cm-display" style={{ fontSize: 21, fontWeight: 600, letterSpacing: -0.3, color: COLORS.white }}>
          Unitrade <span style={{ fontFamily: FONT.body, fontWeight: 500, fontSize: 13, opacity: 0.82, letterSpacing: 0 }}>- mua bán, trao đổi giữa các sinh viên</span>
        </span>
      </button>

      <div style={{ flex: 1 }} />

      {session ? (
        <>
          <NavIcon label="Đơn hàng" icon={<ShoppingBag size={17} />} onClick={onOrders} />
          <NavIcon label="Tin nhắn" icon={<MessageCircle size={17} />} badge={inboxCount} onClick={onInbox} />
          <button onClick={onSell} className="cm-btn cm-focus" style={pillBtn(COLORS.rust)}>
            <Plus size={16} /> Đăng bán
          </button>
          <div style={{ width: 1, height: 22, background: "rgba(255,255,255,0.25)", margin: "0 2px" }} />
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13.5 }}>
            <span style={{ width: 26, height: 26, borderRadius: "50%", background: COLORS.butter, color: COLORS.ink, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 12 }}>
              {session.name.slice(0, 1).toUpperCase()}
            </span>
            <span style={{ opacity: 0.9 }}>{session.name}</span>
          </div>
          <button onClick={onLogout} title="Đăng xuất" className="cm-btn cm-focus" style={{ background: "none", border: "none", color: COLORS.white, opacity: 0.85, cursor: "pointer", display: "flex" }}>
            <LogOut size={17} />
          </button>
        </>
      ) : (
        <button onClick={onLogin} className="cm-btn cm-focus" style={pillBtn(COLORS.rust)}>
          <User size={16} /> Đăng nhập .edu
        </button>
      )}
    </div>
  );
}

function NavIcon({ label, icon, onClick, badge }) {
  return (
    <button onClick={onClick} className="cm-btn cm-focus" style={{ background: "none", border: "none", color: COLORS.white, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, fontSize: 13.5, opacity: 0.92, position: "relative", padding: "6px 4px" }}>
      {icon}
      <span className="cm-navlabel">{label}</span>
      {!!badge && (
        <span style={{ position: "absolute", top: -2, right: -8, background: COLORS.butter, color: COLORS.ink, fontSize: 10, fontWeight: 700, borderRadius: 10, minWidth: 16, height: 16, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 4px" }}>
          {badge}
        </span>
      )}
    </button>
  );
}

function BottomNav({ session, onHome, onCategory, onSell, onChat, onProfile, onLogin }) {
  return (
    <div style={{ position: "fixed", left: "50%", bottom: 10, transform: "translateX(-50%)", width: "min(100%, 620px)", maxWidth: 620, background: COLORS.white, border: `1px solid ${COLORS.line}`, borderRadius: 24, boxShadow: "0 18px 36px rgba(31,42,36,0.18)", padding: "10px 12px", display: "flex", justifyContent: "space-between", gap: 10, zIndex: 120, pointerEvents: "auto" }}>
      <BottomNavItem label="Trang chủ" icon={<Home size={18} />} onClick={onHome} />
      <BottomNavItem label="Danh mục" icon={<Grid size={18} />} onClick={onCategory} />
      <BottomNavItem label="Đăng bài" icon={<Plus size={18} />} onClick={onSell} />
      <BottomNavItem label="UniChat" icon={<MessageCircle size={18} />} onClick={onChat} />
      <BottomNavItem label="Tôi" icon={<User size={18} />} onClick={session ? onProfile : onLogin} />
    </div>
  );
}

function BottomNavItem({ label, icon, onClick }) {
  return (
    <button type="button" onClick={onClick} className="cm-btn cm-focus" style={{ background: "none", border: "none", color: COLORS.ink, cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 4, fontSize: 11, padding: "6px 4px", minWidth: 58 }}>
      {icon}
      <span style={{ lineHeight: 1.2 }}>{label}</span>
    </button>
  );
}

function pillBtn(bg) {
  return {
    background: bg,
    color: COLORS.white,
    border: "none",
    borderRadius: 999,
    padding: "8px 16px",
    fontSize: 13.5,
    fontWeight: 600,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: 6,
  };
}

function BannerCarousel({ onAction }) {
  const banners = [
    {
      id: 1,
      title: "Deal Sách & Giáo trình - Khởi động học kỳ",
      subtitle: "Ưu đãi cho sinh viên năm 1, 2",
      color: COLORS.paperDeep,
      textColor: COLORS.ink,
      ctaText: "Xem deal",
      ctaColor: COLORS.rust,
    },
    {
      id: 2,
      title: "Dọn trọ chốt đơn - Trợ giá Ship đồ cồng kềnh",
      subtitle: "Gói ship ưu đãi cho sinh viên cuối kỳ",
      color: "#FFF4E6",
      textColor: COLORS.ink,
      ctaText: "Xem gói ship",
      ctaColor: COLORS.butter,
    },
    {
      id: 3,
      title: "Xác thực thẻ sinh viên ngay - Nhận 'Sinh viên chuẩn'",
      subtitle: "Miễn phí 3 đơn hàng đầu tiên, giao dịch an toàn & tin cậy",
      color: COLORS.moss,
      textColor: COLORS.white,
      ctaText: "Xác thực ngay",
      ctaColor: "#FFD700",
    },
  ];

  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [banners.length]);

  const currentBanner = banners[activeIdx];

  return (
    <div style={{ marginBottom: 22, position: "relative" }}>
      <div
        style={{
          background: currentBanner.color,
          color: currentBanner.textColor,
          borderRadius: 14,
          padding: "18px 22px",
          border: `1px solid ${currentBanner.color === COLORS.moss ? "transparent" : COLORS.line}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          minHeight: 120,
        }}
      >
        <div style={{ flex: 1 }}>
          <div className="cm-display" style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>
            {currentBanner.title}
          </div>
          <div style={{ fontSize: 13.5, opacity: currentBanner.textColor === COLORS.white ? 0.9 : 0.8 }}>
            {currentBanner.subtitle}
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
          <button
            onClick={() => onAction && onAction({ name: "verify" })}
            className="cm-btn cm-focus"
            style={pillBtn(currentBanner.ctaColor)}
          >
            {currentBanner.ctaText}
          </button>
        </div>
      </div>

      <div style={{ display: "flex", gap: 6, marginTop: 10, justifyContent: "center" }}>
        {banners.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setActiveIdx(idx)}
            style={{
              width: 8,
              height: 8,
              borderRadius: 4,
              background: idx === activeIdx ? COLORS.moss : COLORS.line,
              border: "none",
              cursor: "pointer",
            }}
          />
        ))}
      </div>
    </div>
  );
}

/* ============================== HOME ============================== */

function HomeView({ products, query, setQuery, category, setCategory, onOpen, onAction }) {
  return (
    <div>
      <div style={{ marginBottom: 22 }}>
        <h1 className="cm-display" style={{ fontSize: 32, fontWeight: 600, margin: "6px 0 4px", color: COLORS.ink, letterSpacing: -0.4 }}>
          Bảng tin trao đổi đồ trong trường
        </h1>
      </div>

      <BannerCarousel onAction={onAction} />

      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 240px", position: "relative" }}>
          <Search size={16} style={{ position: "absolute", left: 12, top: 11, color: COLORS.inkSoft }} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm sách, xe đạp, đồ điện tử…"
            className="cm-focus"
            style={{
              width: "100%", padding: "9px 12px 9px 36px", borderRadius: 10,
              border: `1px solid ${COLORS.line}`, background: COLORS.white, fontSize: 14, color: COLORS.ink,
            }}
          />
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 10, marginBottom: 22 }}>
        {CATEGORIES.filter(c => c.key !== 'all').map((c) => (
          <button
            key={c.key}
            onClick={() => setCategory(c.key)}
            className="cm-btn cm-focus"
            style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: 12, borderRadius: 12, cursor: 'pointer',
              border: `1px solid ${category === c.key ? COLORS.moss : COLORS.line}`,
              background: category === c.key ? COLORS.moss : COLORS.white,
              color: category === c.key ? COLORS.white : COLORS.ink,
              textAlign: 'center'
            }}
          >
            <div style={{ fontSize: 22 }}>{c.emoji}</div>
            <div style={{ fontSize: 14, fontWeight: 700 }}>{c.label}</div>
            {c.note && <div style={{ fontSize: 12, color: COLORS.inkSoft }}>{c.note}</div>}
          </button>
        ))}
      </div>

      {products.length === 0 ? (
        <EmptyState
          icon={<Tag size={28} />}
          title="Chưa có món nào khớp"
          desc="Thử từ khóa khác hoặc chọn danh mục khác — hoặc là người đầu tiên đăng bán món này!"
        />
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 16 }}>
          {products.map((p) => (
            <ProductCard key={p.id} product={p} onOpen={() => onOpen(p.id)} />
          ))}
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }) {
  const map = {
    available: { label: "Còn hàng", bg: "#E9F2EC", fg: COLORS.mossDeep },
    escrow: { label: "Đang ký quỹ", bg: "#FDF1DA", fg: "#8A640F" },
    sold: { label: "Đã bán", bg: "#F0ECE3", fg: COLORS.inkSoft },
  };
  const s = map[status] || map.available;
  return (
    <span style={{ fontSize: 11, fontWeight: 700, background: s.bg, color: s.fg, padding: "3px 9px", borderRadius: 999, letterSpacing: 0.2 }}>
      {s.label}
    </span>
  );
}

function ProductCard({ product, onOpen }) {
  return (
    <div
      onClick={onOpen}
      className="cm-card"
      style={{
        background: COLORS.white, border: `1px solid ${COLORS.line}`, borderRadius: 14,
        overflow: "hidden", cursor: "pointer", display: "flex", flexDirection: "column",
      }}
    >
      <div style={{ height: 150, position: "relative", overflow: "hidden", background: COLORS.paperDeep }}>
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 44, background: `${product.color}1A` }}>
            {product.img}
          </div>
        )}
        {product.status === "escrow" && (
          <div style={{ position: "absolute", top: 10, right: 10 }}>
            <MiniStamp />
          </div>
        )}
      </div>
      <div style={{ padding: "12px 13px 14px", display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center" }}>
          <StatusBadge status={product.status} />
          {product.sellerVerified && (
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 8px", borderRadius: 999, background: COLORS.paperDeep, color: COLORS.mossDeep, fontSize: 12, fontWeight: 700 }}>
              <ShieldCheck size={14} /> Sinh viên chuẩn
            </div>
          )}
        </div>

        <div className="cm-display" style={{ fontSize: 15, fontWeight: 600, lineHeight: 1.3, color: COLORS.ink }}>
          {product.title}
        </div>

        {product.rating != null && (
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: COLORS.inkSoft }}>
            <div style={{ display: "flex", gap: 2 }}>{sellerStars(product.rating)}</div>
            <span>{product.rating.toFixed(1)}</span>
          </div>
        )}

        <div style={{ fontSize: 16.5, fontWeight: 700, color: COLORS.rust }}>
          {formatVND(product.price)}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {(product.distanceMeters != null || product.location) && (
            <div style={{ fontSize: 12.5, color: COLORS.inkSoft, display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontWeight: 700, color: COLORS.ink }}>Cách bạn {toDistanceLabel(product.distanceMeters)}</span>
              <span>– {product.location || "Vị trí nội bộ"}</span>
            </div>
          )}
          <div style={{ fontSize: 12, color: COLORS.inkSoft, display: "flex", alignItems: "center", gap: 4 }}>
            <Clock size={11} /> {timeAgo(product.createdAt)}
          </div>
        </div>

        {product.serviceTags?.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }}>
            {product.serviceTags.map((tag) => (
              <span key={tag} style={{ fontSize: 11, padding: "5px 8px", borderRadius: 999, background: COLORS.paperDeep, color: COLORS.inkSoft, display: "inline-flex", alignItems: "center", gap: 4 }}>
                {tag.includes("bưng bê") ? "🚚" : tag.includes("bảo hành") ? "🛡️" : "✔️"} {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function MiniStamp() {
  return (
    <div style={{
      width: 30, height: 30, borderRadius: "50%", border: `2px solid ${COLORS.butter}`,
      background: "rgba(255,255,255,0.9)", display: "flex", alignItems: "center", justifyContent: "center",
      color: "#8A640F", transform: "rotate(-10deg)",
    }}>
      <Stamp size={14} />
    </div>
  );
}

function EmptyState({ icon, title, desc, action }) {
  return (
    <div style={{ textAlign: "center", padding: "56px 20px", color: COLORS.inkSoft }}>
      <div style={{ width: 52, height: 52, borderRadius: "50%", background: COLORS.paperDeep, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px", color: COLORS.moss }}>
        {icon}
      </div>
      <div className="cm-display" style={{ fontSize: 18, fontWeight: 600, color: COLORS.ink, marginBottom: 6 }}>{title}</div>
      <div style={{ fontSize: 13.5, maxWidth: 360, margin: "0 auto" }}>{desc}</div>
      {action}
    </div>
  );
}

/* ============================== PRODUCT DETAIL ============================== */

function ProductView({ product, session, orders, onBack, onBuy, onChat }) {
  if (!product) return <EmptyState icon={<Tag size={28} />} title="Không tìm thấy sản phẩm" desc="Có thể tin đăng đã bị gỡ." />;

  const isOwner = session && session.email === product.seller;
  const canBuy = product.status === "available" && !isOwner;

  return (
    <div>
      <BackLink onClick={onBack} label="Quay lại bảng tin" />
      <div style={{ display: "grid", gridTemplateColumns: "minmax(220px, 360px) 1fr", gap: 28, marginTop: 14 }}>
        <div style={{ background: `${product.color}1A`, borderRadius: 16, height: 280, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 96, position: "relative" }}>
          {product.img}
          {product.status === "escrow" && (
            <div style={{ position: "absolute", top: 16, right: 16 }}>
              <BigStamp label="ĐANG KÝ QUỸ" />
            </div>
          )}
          {product.status === "sold" && (
            <div style={{ position: "absolute", top: 16, right: 16 }}>
              <BigStamp label="ĐÃ BÁN" color={COLORS.inkSoft} />
            </div>
          )}
        </div>

        <div>
          <StatusBadge status={product.status} />
          <h1 className="cm-display" style={{ fontSize: 26, fontWeight: 600, margin: "10px 0 6px", color: COLORS.ink }}>
            {product.title}
          </h1>
          <div style={{ fontSize: 24, fontWeight: 700, color: COLORS.rust, marginBottom: 14 }}>
            {formatVND(product.price)}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 18, fontSize: 13.5, color: COLORS.inkSoft }}>
            <span style={{ width: 28, height: 28, borderRadius: "50%", background: COLORS.paperDeep, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, color: COLORS.moss, fontSize: 12 }}>
              {product.sellerName.slice(0, 1).toUpperCase()}
            </span>
            Người bán: <strong style={{ color: COLORS.ink }}>{product.sellerName}</strong>
            <span title="Email .edu đã xác minh" style={{ display: "flex", alignItems: "center", color: COLORS.moss, gap: 3 }}>
              <ShieldCheck size={14} /> .edu
            </span>
          </div>

          <p style={{ fontSize: 14.5, lineHeight: 1.65, color: COLORS.ink, marginBottom: 22 }}>{product.desc}</p>

          {isOwner ? (
            <div style={infoBox(COLORS.paperDeep, COLORS.inkSoft)}>
              <AlertCircle size={15} /> Đây là tin đăng của bạn.
            </div>
          ) : (
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button
                onClick={() => canBuy && onBuy(product)}
                disabled={!canBuy}
                className="cm-btn cm-focus"
                style={{
                  ...primaryBtn,
                  opacity: canBuy ? 1 : 0.5,
                  cursor: canBuy ? "pointer" : "not-allowed",
                }}
              >
                <Banknote size={16} /> {product.status === "available" ? "Đặt mua" : product.status === "escrow" ? "Đang được giữ hộ" : "Đã bán"}
              </button>
              <button onClick={() => onChat(product)} className="cm-btn cm-focus" style={secondaryBtn}>
                <MessageCircle size={16} /> Nhắn tin người bán
              </button>
            </div>
          )}

          <div style={{ marginTop: 22, fontSize: 12.5, color: COLORS.inkSoft, display: "flex", alignItems: "center", gap: 6 }}>
            <ShieldCheck size={14} color={COLORS.moss} />
            Giao dịch được Ban quản trị giữ tiền hộ qua <strong>Ví Đảm Bảo</strong> đến khi bạn xác nhận đã nhận hàng.
          </div>
        </div>
      </div>
    </div>
  );
}

function BackLink({ onClick, label }) {
  return (
    <button onClick={onClick} className="cm-btn cm-focus" style={{ background: "none", border: "none", color: COLORS.inkSoft, fontSize: 13.5, display: "flex", alignItems: "center", gap: 4, cursor: "pointer", padding: 0 }}>
      <ChevronLeft size={16} /> {label}
    </button>
  );
}

function BigStamp({ label, color = COLORS.butter }) {
  return (
    <div className="cm-stamp" style={{
      width: 100, height: 100, borderRadius: "50%", border: `3px solid ${color}`,
      background: "rgba(255,254,251,0.92)", display: "flex", alignItems: "center", justifyContent: "center",
      flexDirection: "column", transform: "rotate(-8deg)", color: color === COLORS.inkSoft ? COLORS.inkSoft : "#8A640F",
      textAlign: "center", boxShadow: "0 4px 14px rgba(0,0,0,0.12)",
    }}>
      <Stamp size={22} />
      <span style={{ fontSize: 9.5, fontWeight: 800, letterSpacing: 0.5, marginTop: 3, lineHeight: 1.2, padding: "0 8px" }}>{label}</span>
    </div>
  );
}

const primaryBtn = {
  background: COLORS.rust, color: COLORS.white, border: "none", borderRadius: 10,
  padding: "11px 20px", fontSize: 14, fontWeight: 700, display: "flex", alignItems: "center", gap: 7,
};
const secondaryBtn = {
  background: COLORS.white, color: COLORS.ink, border: `1px solid ${COLORS.line}`, borderRadius: 10,
  padding: "11px 20px", fontSize: 14, fontWeight: 600, display: "flex", alignItems: "center", gap: 7, cursor: "pointer",
};

function infoBox(bg, fg) {
  return {
    background: bg, color: fg, padding: "10px 14px", borderRadius: 10, fontSize: 13,
    display: "flex", alignItems: "center", gap: 8,
  };
}

/* ============================== CHECKOUT ============================== */

function CheckoutView({ product, session, onConfirm, onBack }) {
  const [selectedAddress, setSelectedAddress] = useState(ADDRESS_PRESETS[0]);
  const [customAddress, setCustomAddress] = useState("");
  const [customNote, setCustomNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("escrow");
  const [copied, setCopied] = useState(false);
  if (!product) return null;

  const address = customAddress.trim() || selectedAddress.details;
  const note = customNote.trim() || selectedAddress.note;
  const method = PAYMENT_METHODS.find((m) => m.key === paymentMethod) || PAYMENT_METHODS[0];
  const content = `${ESCROW_ACCOUNT.number}`;

  function copy() {
    try { navigator.clipboard.writeText(content); } catch {}
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  const qrText = `MB Bank | ${ESCROW_ACCOUNT.number} | ${ESCROW_ACCOUNT.name} | ${product.price} đ | ${product.id}`;

  return (
    <div style={{ maxWidth: 600 }}>
      <BackLink onClick={onBack} label="Quay lại sản phẩm" />
      <h1 className="cm-display" style={{ fontSize: 24, fontWeight: 600, margin: "14px 0 4px" }}>Thanh toán & Đặt hàng</h1>
      <p style={{ fontSize: 13.5, color: COLORS.inkSoft, marginBottom: 22 }}>
        Hoàn tất đơn nhanh chóng với địa chỉ nhận thuận tiện và phương thức thanh toán phù hợp cho sinh viên.
      </p>

      <div style={{ background: COLORS.white, border: `1px solid ${COLORS.line}`, borderRadius: 14, padding: 18, marginBottom: 20 }}>
        <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>1. Chọn địa chỉ nhận hàng</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 10, marginBottom: 14 }}>
          {ADDRESS_PRESETS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setSelectedAddress(item);
                setCustomAddress("");
                setCustomNote("");
              }}
              className="cm-btn cm-focus"
              style={{
                borderRadius: 12,
                border: `1px solid ${selectedAddress.key === item.key ? COLORS.moss : COLORS.line}`,
                background: selectedAddress.key === item.key ? COLORS.moss : COLORS.white,
                color: selectedAddress.key === item.key ? COLORS.white : COLORS.ink,
                padding: 14,
                textAlign: "left",
                cursor: "pointer",
              }}
            >
              <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 6 }}>{item.label}</div>
              <div style={{ fontSize: 12, opacity: 0.88 }}>{item.details}</div>
              <div style={{ fontSize: 11, opacity: 0.75, marginTop: 8 }}>{item.note}</div>
            </button>
          ))}
        </div>

        <div style={{ display: "grid", gap: 12 }}>
          <label style={{ fontSize: 13.5, fontWeight: 700, color: COLORS.ink }}>Địa chỉ cụ thể</label>
          <input
            value={customAddress}
            onChange={(e) => setCustomAddress(e.target.value)}
            placeholder="Ví dụ: Tầng 2, phòng 203, KTX khu C"
            className="cm-focus"
            style={{ width: "100%", padding: "11px 14px", borderRadius: 12, border: `1px solid ${COLORS.line}`, fontSize: 14, color: COLORS.ink }}
          />
          <input
            value={customNote}
            onChange={(e) => setCustomNote(e.target.value)}
            placeholder="Ghi chú cho shipper (gọi trước, chờ cổng, cổng phụ...)"
            className="cm-focus"
            style={{ width: "100%", padding: "11px 14px", borderRadius: 12, border: `1px solid ${COLORS.line}`, fontSize: 14, color: COLORS.ink }}
          />
        </div>
      </div>

      <div style={{ background: COLORS.white, border: `1px solid ${COLORS.line}`, borderRadius: 14, padding: 18, marginBottom: 20 }}>
        <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>2. Chọn phương thức thanh toán</div>
        <div style={{ display: "grid", gap: 10, marginBottom: 16 }}>
          {PAYMENT_METHODS.map((method) => (
            <button
              key={method.key}
              type="button"
              onClick={() => setPaymentMethod(method.key)}
              className="cm-btn cm-focus"
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                padding: 14,
                borderRadius: 14,
                border: `1px solid ${paymentMethod === method.key ? COLORS.moss : COLORS.line}`,
                background: paymentMethod === method.key ? COLORS.moss : COLORS.white,
                color: paymentMethod === method.key ? COLORS.white : COLORS.ink,
                textAlign: "left",
                cursor: "pointer",
              }}
            >
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 6 }}>{method.label}</div>
                <div style={{ fontSize: 12, opacity: paymentMethod === method.key ? 0.9 : 0.75 }}>{method.description}</div>
              </div>
              <span style={{ fontSize: 11, fontWeight: 700, padding: "5px 10px", borderRadius: 999, background: paymentMethod === method.key ? COLORS.white : COLORS.paperDeep, color: paymentMethod === method.key ? COLORS.moss : COLORS.inkSoft, minWidth: 74, textAlign: "center" }}>
                {method.badge}
              </span>
            </button>
          ))}
        </div>

        <div style={{ background: COLORS.paperDeep, borderRadius: 14, padding: 16, color: COLORS.inkSoft }}>
          <div style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 10 }}>{paymentMethodLabel(paymentMethod)}</div>
          <div style={{ fontSize: 13, lineHeight: 1.6, marginBottom: 12 }}>{paymentMethodInfo(paymentMethod)}</div>
          {paymentMethod === "bank" && (
            <div style={{ display: "grid", gap: 10 }}>
              <div style={{ background: COLORS.white, borderRadius: 12, padding: 12, color: COLORS.ink, fontSize: 13, border: `1px solid ${COLORS.line}` }}>
                <div style={{ fontWeight: 700, marginBottom: 6 }}>Số tài khoản:</div>
                <div>{ESCROW_ACCOUNT.number}</div>
                <div style={{ marginTop: 6, fontSize: 12, color: COLORS.inkSoft }}>{ESCROW_ACCOUNT.name}</div>
              </div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <button type="button" onClick={copy} className="cm-btn cm-focus" style={{ ...secondaryBtn, flex: 1, justifyContent: "center" }}>
                  {copied ? "Đã chép" : "Chép số tài khoản"}
                </button>
                <button type="button" className="cm-btn cm-focus" style={{ ...secondaryBtn, flex: 1, justifyContent: "center" }}>
                  Tạo mã QR
                </button>
              </div>
            </div>
          )}
          {paymentMethod === "ewallet" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ background: COLORS.white, borderRadius: 12, padding: 12, color: COLORS.ink, fontSize: 13, border: `1px solid ${COLORS.line}` }}>
                Chuyển nhanh bằng Momo / ZaloPay theo số tài khoản trên hoặc quét mã QR.
              </div>
            </div>
          )}
          {paymentMethod === "cash" && (
            <div style={{ background: COLORS.white, borderRadius: 12, padding: 12, color: COLORS.ink, fontSize: 13, border: `1px solid ${COLORS.line}` }}>
              Thanh toán tiền mặt khi nhận tại địa điểm đã chọn. Đảm bảo kiểm tra đồ ngay trước khi giao dịch.
            </div>
          )}
          {paymentMethod === "escrow" && (
            <div style={{ background: COLORS.white, borderRadius: 12, padding: 12, color: COLORS.ink, fontSize: 13, border: `1px solid ${COLORS.line}` }}>
              UniTrade sẽ giữ tiền giúp bạn và chỉ giải ngân khi bạn xác nhận đã nhận hàng đầy đủ.
            </div>
          )}
        </div>
      </div>

      <div style={{ marginBottom: 18, fontSize: 13, color: COLORS.inkSoft, background: COLORS.paper, border: `1px solid ${COLORS.line}`, borderRadius: 14, padding: 14 }}>
        <div style={{ fontWeight: 700, marginBottom: 8 }}>Địa chỉ nhận sẽ gửi tới:</div>
        <div>{address}</div>
        {note && <div style={{ marginTop: 6, color: COLORS.inkSoft }}>Ghi chú: {note}</div>}
      </div>

      <button
        onClick={() => onConfirm(product, { paymentMethod, address, note })}
        className="cm-btn cm-focus"
        style={{ ...primaryBtn, width: "100%", justifyContent: "center", padding: "13px 20px" }}
      >
        <CheckCircle2 size={17} /> Xác nhận đặt hàng
      </button>
    </div>
  );
}

function Row({ label, value, action, mono }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13, padding: "5px 0", gap: 10 }}>
      <span style={{ color: "#8A640F", opacity: 0.85, flexShrink: 0 }}>{label}</span>
      <span style={{ fontWeight: 700, textAlign: "right", color: "#5A4006", fontFamily: mono ? "monospace" : "inherit", display: "flex", alignItems: "center", gap: 8 }}>
        {value} {action}
      </span>
    </div>
  );
}

/* ============================== ORDER STATUS ============================== */

const STEPS = [
  { key: "pending_payment", label: "Chờ chuyển khoản" },
  { key: "escrow", label: "Ví Đảm Bảo giữ hộ" },
  { key: "completed", label: "Hoàn tất giao dịch" },
];

function OrderStatusView({ order, session, onMarkEscrow, onComplete, onBack }) {
  if (!order) return <EmptyState icon={<Inbox size={26} />} title="Không tìm thấy đơn hàng" desc="" />;
  const isBuyer = session.email === order.buyer;
  const isAdmin = false; // demo: in real life, admin role would be checked here
  const stepIdx = STEPS.findIndex((s) => s.key === order.status);

  return (
    <div style={{ maxWidth: 560 }}>
      <BackLink onClick={onBack} label="Quay lại bảng tin" />
      <h1 className="cm-display" style={{ fontSize: 24, fontWeight: 600, margin: "14px 0 18px" }}>Trạng thái đơn hàng</h1>

      <div style={{ background: COLORS.white, border: `1px solid ${COLORS.line}`, borderRadius: 14, padding: 20, marginBottom: 18 }}>
        <div style={{ fontSize: 13, color: COLORS.inkSoft, marginBottom: 4 }}>Mã đơn: {order.id}</div>
        <div className="cm-display" style={{ fontSize: 17, fontWeight: 600, marginBottom: 8 }}>{order.productTitle}</div>
        <div style={{ fontSize: 18, fontWeight: 700, color: COLORS.rust, marginBottom: 16 }}>{formatVND(order.price)}</div>

        <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
          {STEPS.map((s, i) => (
            <div key={s.key} style={{ display: "flex", gap: 12 }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div style={{
                  width: 24, height: 24, borderRadius: "50%", flexShrink: 0,
                  background: i <= stepIdx ? COLORS.moss : COLORS.paperDeep,
                  color: i <= stepIdx ? COLORS.white : COLORS.inkSoft,
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700,
                }}>
                  {i < stepIdx ? <CheckCircle2 size={14} /> : i + 1}
                </div>
                {i < STEPS.length - 1 && <div style={{ width: 2, flex: 1, minHeight: 28, background: i < stepIdx ? COLORS.moss : COLORS.line }} />}
              </div>
              <div style={{ paddingBottom: 22, paddingTop: 2 }}>
                <div style={{ fontSize: 14, fontWeight: i === stepIdx ? 700 : 500, color: i <= stepIdx ? COLORS.ink : COLORS.inkSoft }}>{s.label}</div>
                {i === stepIdx && i === 0 && <div style={{ fontSize: 12, color: COLORS.inkSoft, marginTop: 2 }}>Ban quản trị đang chờ đối soát giao dịch chuyển khoản của bạn.</div>}
                {i === stepIdx && i === 1 && <div style={{ fontSize: 12, color: COLORS.inkSoft, marginTop: 2 }}>Tiền đang được giữ hộ an toàn. Hẹn người bán để nhận hàng.</div>}
                {i === stepIdx && i === 2 && <div style={{ fontSize: 12, color: COLORS.inkSoft, marginTop: 2 }}>Giao dịch đã hoàn tất, tiền đã giải ngân cho người bán.</div>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Demo controls standing in for manual admin / buyer actions */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {order.status === "pending_payment" && (
          <button onClick={() => onMarkEscrow(order.id)} className="cm-btn cm-focus" style={{ ...secondaryBtn, justifyContent: "center", cursor: "pointer" }}>
            <ShieldCheck size={16} /> (Demo) Mô phỏng admin xác nhận đã nhận tiền
          </button>
        )}
        {order.status === "escrow" && isBuyer && (
          <button onClick={() => onComplete(order.id)} className="cm-btn cm-focus" style={{ ...primaryBtn, justifyContent: "center" }}>
            <CheckCircle2 size={16} /> Tôi đã nhận hàng — Giải ngân cho người bán
          </button>
        )}
        {order.status === "completed" && (
          <div style={infoBox("#E9F2EC", COLORS.mossDeep)}>
            <CheckCircle2 size={15} /> Giao dịch đã hoàn tất thành công.
          </div>
        )}
      </div>
    </div>
  );
}

function OrdersListView({ orders, session, onOpen }) {
  return (
    <div>
      <h1 className="cm-display" style={{ fontSize: 24, fontWeight: 600, margin: "6px 0 18px" }}>Đơn hàng của tôi</h1>
      {orders.length === 0 ? (
        <EmptyState icon={<ShoppingBag size={26} />} title="Chưa có đơn hàng nào" desc="Khi bạn đặt mua hoặc bán được món gì đó, đơn hàng sẽ hiện ở đây." />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {orders.map((o) => {
            const role = o.buyer === session.email ? "Mua" : "Bán";
            const statusLabel = { pending_payment: "Chờ chuyển khoản", escrow: "Đang ký quỹ", completed: "Hoàn tất" }[o.status];
            const statusColor = { pending_payment: "#8A640F", escrow: "#8A640F", completed: COLORS.mossDeep }[o.status];
            return (
              <div key={o.id} onClick={() => onOpen(o.id)} className="cm-card" style={{ cursor: "pointer", background: COLORS.white, border: `1px solid ${COLORS.line}`, borderRadius: 12, padding: 14, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: role === "Mua" ? COLORS.rust : COLORS.moss, marginBottom: 3 }}>{role === "Mua" ? "BẠN MUA" : "BẠN BÁN"}</div>
                  <div className="cm-display" style={{ fontWeight: 600, fontSize: 14.5 }}>{o.productTitle}</div>
                  <div style={{ fontSize: 12, color: COLORS.inkSoft }}>{role === "Mua" ? `Người bán: ${o.sellerName}` : `Người mua: ${o.buyerName}`}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontWeight: 700, color: COLORS.rust, marginBottom: 4 }}>{formatVND(o.price)}</div>
                  <span style={{ fontSize: 11, fontWeight: 700, color: statusColor }}>{statusLabel}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ============================== SELL ============================== */

const EMOJI_OPTIONS = ["📘", "⌨️", "🚲", "🌀", "👕", "🎧", "💻", "🛋️", "📐", "🎒", "🧥", "📷"];

function SellView({ onSubmit, onCancel }) {
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("books");
  const [desc, setDesc] = useState("");
  const [img, setImg] = useState(EMOJI_OPTIONS[0]);
  const [color, setColor] = useState(COLORS.moss);
  const [imageUrl, setImageUrl] = useState("");
  const [error, setError] = useState("");

  function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImageUrl(reader.result || "");
    };
    reader.readAsDataURL(file);
  }

  function submit() {
    if (!title.trim()) return setError("Vui lòng nhập tên sản phẩm.");
    const p = Number(price);
    if (!p || p <= 0) return setError("Vui lòng nhập giá hợp lệ.");
    if (!desc.trim()) return setError("Vui lòng mô tả ngắn về sản phẩm.");
    setError("");
    onSubmit({ title: title.trim(), price: p, category, desc: desc.trim(), img, color, imageUrl });
  }

  return (
    <div style={{ maxWidth: 540 }}>
      <BackLink onClick={onCancel} label="Hủy đăng bán" />
      <h1 className="cm-display" style={{ fontSize: 24, fontWeight: 600, margin: "14px 0 4px" }}>Đăng tin bán đồ</h1>
      <p style={{ fontSize: 13.5, color: COLORS.inkSoft, marginBottom: 20 }}>Mô tả rõ tình trạng sản phẩm để người mua yên tâm hơn.</p>

      <Field label="Ảnh minh họa (chọn biểu tượng hoặc tải ảnh lên)">
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
          {EMOJI_OPTIONS.map((e) => (
            <button key={e} type="button" onClick={() => { setImg(e); setImageUrl(""); }} className="cm-btn cm-focus" style={{
              width: 42, height: 42, borderRadius: 10, fontSize: 20, cursor: "pointer",
              border: `2px solid ${img === e && !imageUrl ? COLORS.moss : COLORS.line}`, background: COLORS.white,
            }}>{e}</button>
          ))}
        </div>
        <input type="file" accept="image/*" onChange={handleImageUpload} className="cm-focus" style={{ width: "100%", padding: "10px 12px", borderRadius: 9, border: `1px solid ${COLORS.line}`, background: COLORS.white, color: COLORS.ink, fontSize: 14, fontFamily: FONT.body }} />
        {imageUrl && (
          <div style={{ marginTop: 12, borderRadius: 14, overflow: "hidden", border: `1px solid ${COLORS.line}` }}>
            <img src={imageUrl} alt="Preview" style={{ width: "100%", display: "block", objectFit: "cover", maxHeight: 220 }} />
          </div>
        )}
      </Field>

      <Field label="Tên sản phẩm">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="VD: Giáo trình Vật lý đại cương" style={inputStyle} className="cm-focus" />
      </Field>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Field label="Giá bán (đ)">
          <input value={price} onChange={(e) => setPrice(e.target.value.replace(/[^0-9]/g, ""))} placeholder="VD: 150000" style={inputStyle} className="cm-focus" inputMode="numeric" />
        </Field>
        <Field label="Danh mục">
          <select value={category} onChange={(e) => setCategory(e.target.value)} style={inputStyle} className="cm-focus">
            {CATEGORIES.filter((c) => c.key !== "all").map((c) => (
              <option key={c.key} value={c.key}>{c.label}</option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Mô tả tình trạng">
        <textarea value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Tình trạng, lý do bán, ưu đãi kèm theo…" rows={4} style={{ ...inputStyle, resize: "vertical", fontFamily: FONT.body }} className="cm-focus" />
      </Field>

      {error && <div style={{ color: COLORS.danger, fontSize: 13, marginBottom: 12, display: "flex", alignItems: "center", gap: 6 }}><AlertCircle size={14} /> {error}</div>}

      <button onClick={submit} className="cm-btn cm-focus" style={{ ...primaryBtn, width: "100%", justifyContent: "center", marginTop: 6 }}>
        <ImageIcon size={16} /> Đăng tin
      </button>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: "block", fontSize: 12.5, fontWeight: 600, color: COLORS.inkSoft, marginBottom: 6 }}>{label}</label>
      {children}
    </div>
  );
}

const inputStyle = {
  width: "100%", padding: "10px 12px", borderRadius: 9, border: `1px solid ${COLORS.line}`,
  background: COLORS.white, fontSize: 14, color: COLORS.ink, fontFamily: FONT.body,
};

/* ============================== CHAT ============================== */

function InboxView({ threads, session, onOpen }) {
  const sorted = [...threads].sort((a, b) => b.updatedAt - a.updatedAt);
  return (
    <div style={{ maxWidth: 560 }}>
      <h1 className="cm-display" style={{ fontSize: 24, fontWeight: 600, margin: "6px 0 18px" }}>Tin nhắn</h1>
      {sorted.length === 0 ? (
        <EmptyState icon={<MessageCircle size={26} />} title="Chưa có cuộc trò chuyện nào" desc="Nhắn tin với người bán ngay từ trang chi tiết sản phẩm để bắt đầu." />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {sorted.map((t) => {
            const other = t.participants.find((p) => p !== session.email);
            const last = t.messages[t.messages.length - 1];
            return (
              <div key={t.id} onClick={() => onOpen(t.id)} className="cm-card" style={{ cursor: "pointer", background: COLORS.white, border: `1px solid ${COLORS.line}`, borderRadius: 12, padding: 13, display: "flex", gap: 12, alignItems: "center" }}>
                <div style={{ width: 38, height: 38, borderRadius: "50%", background: COLORS.paperDeep, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, color: COLORS.moss, flexShrink: 0 }}>
                  {(t.names[other] || other).slice(0, 1).toUpperCase()}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                    <span style={{ fontWeight: 700, fontSize: 13.5 }}>{t.names[other] || other}</span>
                    <span style={{ fontSize: 11, color: COLORS.inkSoft, flexShrink: 0 }}>{timeAgo(t.updatedAt)}</span>
                  </div>
                  <div style={{ fontSize: 12, color: COLORS.inkSoft, marginBottom: 2 }}>{t.productTitle}</div>
                  <div style={{ fontSize: 12.5, color: COLORS.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {last.from === session.email ? "Bạn: " : ""}{last.text}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ChatView({ thread, session, onSend, onBack }) {
  const [text, setText] = useState("");
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [thread?.messages?.length]);

  if (!thread) return <EmptyState icon={<MessageCircle size={26} />} title="Không tìm thấy cuộc trò chuyện" desc="" />;

  const other = thread.participants.find((p) => p !== session.email);

  function submit(e) {
    e?.preventDefault();
    if (!text.trim()) return;
    onSend(text);
    setText("");
  }

  return (
    <div style={{ maxWidth: 560, display: "flex", flexDirection: "column", height: 520 }}>
      <BackLink onClick={onBack} label="Quay lại tin nhắn" />
      <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "12px 0 14px", paddingBottom: 12, borderBottom: `1px solid ${COLORS.line}` }}>
        <div style={{ width: 36, height: 36, borderRadius: "50%", background: COLORS.paperDeep, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, color: COLORS.moss }}>
          {(thread.names[other] || other).slice(0, 1).toUpperCase()}
        </div>
        <div>
          <div className="cm-display" style={{ fontWeight: 700, fontSize: 14.5 }}>{thread.names[other] || other}</div>
          <div style={{ fontSize: 11.5, color: COLORS.inkSoft }}>{thread.productTitle}</div>
        </div>
      </div>

      <div ref={scrollRef} className="cm-scroll" style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 8, paddingRight: 4 }}>
        {thread.messages.map((m) => {
          if (m.from === "system") {
            return (
              <div key={m.id} style={{ textAlign: "center", fontSize: 11.5, color: COLORS.inkSoft, background: COLORS.paperDeep, borderRadius: 8, padding: "8px 12px", margin: "4px auto", maxWidth: "90%" }}>
                {m.text}
              </div>
            );
          }
          const mine = m.from === session.email;
          return (
            <div key={m.id} style={{ display: "flex", justifyContent: mine ? "flex-end" : "flex-start" }}>
              <div style={{
                maxWidth: "75%", padding: "9px 13px", borderRadius: mine ? "14px 14px 4px 14px" : "14px 14px 14px 4px",
                background: mine ? COLORS.moss : COLORS.white, color: mine ? COLORS.white : COLORS.ink,
                border: mine ? "none" : `1px solid ${COLORS.line}`, fontSize: 13.5, lineHeight: 1.45,
              }}>
                {m.text}
              </div>
            </div>
          );
        })}
      </div>

      <form onSubmit={submit} style={{ display: "flex", gap: 8, marginTop: 12, paddingTop: 12, borderTop: `1px solid ${COLORS.line}` }}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Nhắn tin…"
          className="cm-focus"
          style={{ flex: 1, padding: "10px 14px", borderRadius: 999, border: `1px solid ${COLORS.line}`, fontSize: 13.5, background: COLORS.white }}
        />
        <button type="submit" className="cm-btn cm-focus" style={{ width: 42, height: 42, borderRadius: "50%", background: COLORS.rust, color: COLORS.white, border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}>
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}

/* ============================== PROFILE ============================== */

function ProfileView({ session, orders, products, onBack, onLogout }) {
  const userOrders = orders.filter((o) => o.buyer === session.email || o.seller === session.email);
  const buyOrders = orders.filter((o) => o.buyer === session.email);
  const sellOrders = orders.filter((o) => o.seller === session.email);
  const myProducts = products.filter((p) => p.seller === session.email);
  const avgRating = userOrders.length > 0 ? 4.8 : null;
  const initials = session.name.split(" ").map((n) => n[0]).join("").toUpperCase();

  return (
    <div style={{ maxWidth: 600 }}>
      <BackLink onClick={onBack} label="Quay lại trang chủ" />

      {/* ===== 1. Hồ sơ & Tín nhiệm ===== */}
      <div style={{ background: COLORS.white, border: `1px solid ${COLORS.line}`, borderRadius: 14, padding: 20, marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 16, marginBottom: 20 }}>
          <div style={{ width: 64, height: 64, borderRadius: "50%", background: COLORS.butter, color: COLORS.ink, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 24, flexShrink: 0 }}>
            {initials}
          </div>
          <div style={{ flex: 1 }}>
            <div className="cm-display" style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>{session.name}</div>
            <div style={{ fontSize: 12, color: COLORS.inkSoft, marginBottom: 8 }}>{session.email}</div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "5px 12px", borderRadius: 999, background: COLORS.moss, color: COLORS.white, fontSize: 11, fontWeight: 700 }}>
              <ShieldCheck size={12} /> Sinh viên chuẩn
            </div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div style={{ background: COLORS.paperDeep, borderRadius: 12, padding: 12, textAlign: "center" }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: COLORS.moss, marginBottom: 4 }}>{avgRating || "—"}</div>
            <div style={{ fontSize: 11, color: COLORS.inkSoft }}>Xếp hạng trung bình</div>
          </div>
          <div style={{ background: COLORS.paperDeep, borderRadius: 12, padding: 12, textAlign: "center" }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: COLORS.moss, marginBottom: 4 }}>{userOrders.length}</div>
            <div style={{ fontSize: 11, color: COLORS.inkSoft }}>Giao dịch</div>
          </div>
        </div>
        <div style={{ fontSize: 12, color: COLORS.inkSoft, marginTop: 12 }}>
          Sinh viên ĐH Bách Khoa • KTX Bách Khoa
        </div>
      </div>

      {/* ===== 2. Quản lý Đơn hàng (Mua) ===== */}
      <div style={{ background: COLORS.white, border: `1px solid ${COLORS.line}`, borderRadius: 14, padding: 18, marginBottom: 20 }}>
        <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>📦 Đơn mua của tôi</div>
        {buyOrders.length === 0 ? (
          <div style={{ fontSize: 13, color: COLORS.inkSoft, textAlign: "center", padding: 20 }}>Chưa có đơn mua nào</div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(100px, 1fr))", gap: 10 }}>
            {[
              { icon: "⏳", label: "Chờ TT", count: buyOrders.filter((o) => o.status === "pending_payment").length },
              { icon: "🏃", label: "Chờ lấy", count: buyOrders.filter((o) => o.status === "escrow").length },
              { icon: "⭐", label: "Đánh giá", count: buyOrders.filter((o) => o.status === "completed").length },
            ].map((item, i) => (
              <div key={i} style={{ background: COLORS.paperDeep, borderRadius: 12, padding: 12, textAlign: "center" }}>
                <div style={{ fontSize: 20, marginBottom: 4 }}>{item.icon}</div>
                <div style={{ fontSize: 12, color: COLORS.inkSoft, marginBottom: 4 }}>{item.label}</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: COLORS.moss }}>{item.count}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ===== 3. Quản lý Bán hàng ===== */}
      <div style={{ background: COLORS.white, border: `1px solid ${COLORS.line}`, borderRadius: 14, padding: 18, marginBottom: 20 }}>
        <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>🏪 Bài đăng của tôi</div>
        {myProducts.length === 0 ? (
          <div style={{ fontSize: 13, color: COLORS.inkSoft, textAlign: "center", padding: 20 }}>Chưa đăng bán gì</div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(100px, 1fr))", gap: 10 }}>
            {[
              { icon: "✅", label: "Đang bán", count: myProducts.filter((p) => p.status === "available").length },
              { icon: "🔄", label: "Đang ký quỹ", count: myProducts.filter((p) => p.status === "escrow").length },
              { icon: "✓", label: "Đã bán", count: myProducts.filter((p) => p.status === "sold").length },
            ].map((item, i) => (
              <div key={i} style={{ background: COLORS.paperDeep, borderRadius: 12, padding: 12, textAlign: "center" }}>
                <div style={{ fontSize: 20, marginBottom: 4 }}>{item.icon}</div>
                <div style={{ fontSize: 12, color: COLORS.inkSoft, marginBottom: 4 }}>{item.label}</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: COLORS.moss }}>{item.count}</div>
              </div>
            ))}
          </div>
        )}
        <button type="button" style={{ ...secondaryBtn, width: "100%", justifyContent: "center", marginTop: 12 }}>
          Quản lý bài đăng
        </button>
      </div>

      {/* ===== 4. Tài chính & Thanh toán ===== */}
      <div style={{ background: COLORS.white, border: `1px solid ${COLORS.line}`, borderRadius: 14, padding: 18, marginBottom: 20 }}>
        <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>💳 Tài chính</div>
        <div style={{ background: COLORS.paperDeep, borderRadius: 12, padding: 14, marginBottom: 12 }}>
          <div style={{ fontSize: 12, color: COLORS.inkSoft, marginBottom: 4 }}>Ví Đảm Bảo UniTrade</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: COLORS.moss, marginBottom: 12 }}>0 đ</div>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" style={{ ...primaryBtn, flex: 1, justifyContent: "center", padding: "8px 12px", fontSize: 13 }}>Nạp tiền</button>
            <button type="button" style={{ ...secondaryBtn, flex: 1, justifyContent: "center", padding: "8px 12px", fontSize: 13 }}>Rút tiền</button>
          </div>
        </div>
        <div style={{ background: COLORS.paperDeep, borderRadius: 12, padding: 12, marginBottom: 12 }}>
          <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 8 }}>Tài khoản ngân hàng liên kết</div>
          <div style={{ fontSize: 12, color: COLORS.inkSoft }}>Chưa liên kết • Nhấn để thêm</div>
        </div>
      </div>

      {/* ===== 5. Tiện ích cá nhân ===== */}
      <div style={{ background: COLORS.white, border: `1px solid ${COLORS.line}`, borderRadius: 14, padding: 18, marginBottom: 20 }}>
        <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>⭐ Tiện ích</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {[
            { icon: "🎟️", label: "Kho Voucher", desc: "Miễn phí 3 đơn, trợ giá ship..." },
            { icon: "❤️", label: "Đã thích / Đã lưu", desc: "12 mục" },
            { icon: "👁️", label: "Lịch sử xem", desc: "Các món đã xem gần đây" },
          ].map((item, i) => (
            <button key={i} type="button" style={{ background: "none", border: "none", padding: 10, textAlign: "left", cursor: "pointer", borderRadius: 12, borderBottom: `1px solid ${COLORS.line}`, display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: 18 }}>{item.icon}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13.5, fontWeight: 600, color: COLORS.ink }}>{item.label}</div>
                <div style={{ fontSize: 11, color: COLORS.inkSoft }}>{item.desc}</div>
              </div>
              <span style={{ fontSize: 18, color: COLORS.inkSoft }}>›</span>
            </button>
          ))}
        </div>
      </div>

      {/* ===== 6. Cài đặt & Hỗ trợ ===== */}
      <div style={{ background: COLORS.white, border: `1px solid ${COLORS.line}`, borderRadius: 14, padding: 18, marginBottom: 20 }}>
        <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>⚙️ Cài đặt</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {[
            { icon: "❓", label: "Trung tâm hỗ trợ", desc: "Hướng dẫn & Quy định an toàn" },
            { icon: "🔔", label: "Thông báo", desc: "Bật/tắt tin nhắn & đơn hàng" },
          ].map((item, i) => (
            <button key={i} type="button" style={{ background: "none", border: "none", padding: 10, textAlign: "left", cursor: "pointer", borderRadius: 12, borderBottom: `1px solid ${COLORS.line}`, display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: 18 }}>{item.icon}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13.5, fontWeight: 600, color: COLORS.ink }}>{item.label}</div>
                <div style={{ fontSize: 11, color: COLORS.inkSoft }}>{item.desc}</div>
              </div>
              <span style={{ fontSize: 18, color: COLORS.inkSoft }}>›</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onLogout}
          style={{ ...primaryBtn, width: "100%", justifyContent: "center", marginTop: 12, background: COLORS.danger }}
        >
          <LogOut size={16} /> Đăng xuất
        </button>
      </div>
    </div>
  );
}

/* ============================== LOGIN ============================== */

function LoginView({ onLogin, onCancel }) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  function submit(e) {
    e.preventDefault();
    if (!isEduEmail(email)) {
      setError("Vui lòng dùng email đuôi .edu (VD: ban@truong.edu.vn) để xác minh là sinh viên.");
      return;
    }
    if (!name.trim()) {
      setError("Vui lòng nhập tên hiển thị.");
      return;
    }
    setError("");
    onLogin(email, name);
  }

  return (
    <div style={{ maxWidth: 420, margin: "20px auto" }}>
      <div style={{ textAlign: "center", marginBottom: 22 }}>
        <div style={{ fontSize: 36, marginBottom: 8 }}>🎓</div>
        <h1 className="cm-display" style={{ fontSize: 23, fontWeight: 600, margin: "0 0 6px" }}>Đăng nhập bằng email trường</h1>
        <p style={{ fontSize: 13, color: COLORS.inkSoft, margin: 0 }}>Chỉ sinh viên có email .edu mới được mua bán trên chợ.</p>
      </div>

      <form onSubmit={submit} style={{ background: COLORS.white, border: `1px solid ${COLORS.line}`, borderRadius: 14, padding: 22 }}>
        <Field label="Email trường (.edu)">
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ban@truong.edu.vn" className="cm-focus" style={inputStyle} type="email" />
        </Field>
        <Field label="Tên hiển thị">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="VD: Lan Anh" className="cm-focus" style={inputStyle} />
        </Field>
        {error && <div style={{ color: COLORS.danger, fontSize: 12.5, marginBottom: 12, display: "flex", gap: 6, alignItems: "flex-start" }}><AlertCircle size={14} style={{ flexShrink: 0, marginTop: 1 }} /> {error}</div>}
        <button type="submit" className="cm-btn cm-focus" style={{ ...primaryBtn, width: "100%", justifyContent: "center" }}>
          <ShieldCheck size={16} /> Xác minh & Đăng nhập
        </button>
        <button type="button" onClick={onCancel} className="cm-btn cm-focus" style={{ width: "100%", background: "none", border: "none", color: COLORS.inkSoft, fontSize: 12.5, marginTop: 10, cursor: "pointer" }}>
          Quay lại
        </button>
      </form>
      <p style={{ fontSize: 11, color: COLORS.inkSoft, textAlign: "center", marginTop: 14 }}>
        Bản demo: chỉ kiểm tra định dạng đuôi email .edu, không gửi email xác minh thật.
      </p>
    </div>
  );
}

/* ============================== TOAST ============================== */

function Toast({ toast }) {
  return (
    <div className="cm-toast" style={{
      position: "fixed", left: "50%", bottom: 22, transform: "translateX(-50%)",
      background: COLORS.ink, color: COLORS.white, padding: "10px 18px", borderRadius: 999,
      fontSize: 13, fontWeight: 500, boxShadow: "0 8px 24px rgba(0,0,0,0.2)", zIndex: 50,
      display: "flex", alignItems: "center", gap: 8, maxWidth: "90%",
    }}>
      <CheckCircle2 size={15} color={COLORS.butter} />
      {toast.msg}
    </div>
  );
}
