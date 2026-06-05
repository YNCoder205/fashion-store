import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import "./App.css";
// Giả định các file ảnh này đã tồn tại trong thư mục ./assets/images/
import bgFashion from "./assets/images/bg-fashion.jpg";
import aothun1 from "./assets/images/aothun1.jpg";
import aosomi from "./assets/images/aosomi.jpg";
import vayngan from "./assets/images/vayngan.jpg";
import vaydaimaxi from "./assets/images/vaydaimaxi.jpg";
import aopolo1 from "./assets/images/aopolo1.jpg";
import aokhoatjean from "./assets/images/aokhoatjean.jpg";
import aophongnl from "./assets/images/aophongnl.jpg";
import aotnike1 from "./assets/images/aotnike1.jpg";
import quanadidas from "./assets/images/quanadidas.jpg";
import giaychaybo from "./assets/images/giaychaybo.jpg";
import quanslp1 from "./assets/images/quanslp1.jpg";
import quanshort1 from "./assets/images/quanshort1.jpg";
import quantaycs from "./assets/images/quantaycs.jpg";
import quankaki1 from "./assets/images/quankaki1.jpg";
import logo1 from "./assets/images/logo1.jpg.png";
import { jsPDF } from "jspdf";
import "jspdf/dist/polyfills.es.js"; // polyfill cho môi trường hiện đại
// Giả định file này chứa mã base64 của font cho tiếng Việt
import { notoSansBase64 } from "./fonts/notoBase64"; 

// --- KIỂU DỮ LIỆU (TYPESCRIPT) ---
// Kiểu dữ liệu cho một sản phẩm
type Product = {
  id: number;
  name: string;
  price: number;
  image: string;
  category: string;
  gender: "nam" | "nữ";
};

// Kiểu dữ liệu cho một sản phẩm trong giỏ hàng
type CartItem = Product & {
  quantity: number;
};

// Kiểu dữ liệu người dùng
type User = {
  id: number;
  username: string;
  email: string;
  phone: string;
  fullname: string;
  address: string;
  created_at?: string;
  avatar?: string;
};

// Kiểu dữ liệu Đơn hàng
type OrderStatus = "Pending" | "Processing" | "Shipped" | "Completed" | "Cancelled";

type OrderDetail = {
  product_id: number;
  quantity: number;
  unit_price: number;
};

type Order = {
  id: number; // order_id
  user_id: number;
  order_date: string; // timestamp
  total_amount: number;
  status: OrderStatus;
  details?: OrderDetail[];
};
// --- KẾT THÚC KIỂU DỮ LIỆU ---


export default function App() {
  // ---------------- STATE ----------------
  const [page, setPage] = useState<
    "home" | "ao" | "vay" | "quan" | "thethao" | "cart" | "account" | "support"
  >("home");
  const [tab, setTab] = useState<"login" | "register">("login");
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("Tất cả");
  const [selectedGender, setSelectedGender] = useState<"tatca" | "nam" | "nữ">("tatca");
  const [loginCrushing, setLoginCrushing] = useState(false);

  // --- STATE MỚI CHO GIỎ HÀNG ---
  const [cart, setCart] = useState<CartItem[]>([]);

  // --- STATE MỚI CHO LỊCH SỬ ĐƠN HÀNG ---
  const [pastOrders, setPastOrders] = useState<Order[]>([]);

  // Form States
  const [username, setUsername] = useState("");
  const [fullname, setFullname] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  // Avatar upload state
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState("");

  // ---------------- PRODUCT DATA ----------------
  const products: Product[] = [
    { id: 1, name: "Áo thun basic", price: 150000, image: aothun1, category: "Áo thun", gender: "nam" },
    { id: 2, name: "Áo sơ mi trắng", price: 250000, image: aosomi, category: "Áo sơ mi", gender: "nữ" },
    { id: 3, name: "Áo khoác jean", price: 350000, image: aokhoatjean, category: "Áo khoác", gender: "nam" },
    { id: 13, name: "Áo polo cổ bẻ", price: 270000, image: aopolo1, category: "Áo thun", gender: "nam" },
    { id: 14, name: "Áo phông nữ năng động", price: 230000, image: aophongnl, category: "Áo thun", gender: "nữ" },
    { id: 4, name: "Váy ngắn xinh", price: 300000, image: vayngan, category: "Váy ngắn", gender: "nữ" },
    { id: 5, name: "Váy dài maxi", price: 400000, image: vaydaimaxi, category: "Váy dài", gender: "nữ" },
    { id: 6, name: "Quần jeans slim fit", price: 350000, image: quanslp1, category: "Quần jeans", gender: "nam" },
    { id: 7, name: "Quần tây công sở", price: 300000, image: quantaycs, category: "Quần tây", gender: "nữ" },
    { id: 8, name: "Quần short nam", price: 200000, image: quanshort1, category: "Quần short", gender: "nam" },
    { id: 9, name: "Quần kaki nữ", price: 220000, image: quankaki1, category: "Quần kaki", gender: "nữ" },
    { id: 10, name: "Áo thể thao nam Nike", price: 280000, image: aotnike1, category: "Áo thể thao", gender: "nam" },
    { id: 11, name: "Quần thể thao nữ Adidas", price: 320000, image: quanadidas, category: "Quần thể thao", gender: "nữ" },
    { id: 12, name: "Giày chạy bộ", price: 500000, image: giaychaybo, category: "Phụ kiện thể thao", gender: "nam" },
  ];

// ---------------------------------------------
// ## 1. CART HANDLERS (Đã có Tăng/Giảm số lượng)
// ---------------------------------------------

  const handleAddToCart = (product: Product) => {
    setCart((prevCart) => {
      // Kiểm tra sản phẩm đã có trong giỏ hàng chưa
      const existingItem = prevCart.find((item) => item.id === product.id);

      if (existingItem) {
        // Nếu đã có, tăng số lượng lên 1
        return prevCart.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      } else {
        // Nếu chưa có, thêm sản phẩm mới với số lượng là 1
        return [...prevCart, { ...product, quantity: 1 }];
      }
    });
    alert(`Đã thêm ${product.name} vào giỏ hàng!`); 
  };

  const handleRemoveFromCart = (productId: number) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== productId));
  };

  // --- HÀM TĂNG/GIẢM SỐ LƯỢNG SẢN PHẨM TRONG GIỎ HÀNG ---
  const handleUpdateQuantity = (productId: number, delta: 1 | -1) => {
    setCart((prevCart) => {
      return prevCart
        .map((item) => {
          if (item.id === productId) {
            const newQuantity = item.quantity + delta;
            // Đảm bảo số lượng không nhỏ hơn 1
            if (newQuantity < 1) {
              return item; 
            }
            return { ...item, quantity: newQuantity };
          }
          return item;
        });
    });
  };

  const cartTotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);

// ---------------------------------------------
// ## 2. ORDER & CHECKOUT HANDLERS
// ---------------------------------------------

  // Hàm tải lịch sử đơn hàng
  const fetchPastOrders = useCallback(async (userId: number) => {
    try {
        // Giả định gọi API để lấy lịch sử đơn hàng của người dùng
        const res = await axios.get(`http://localhost/myapi/api/orders.php?user_id=${userId}`);
        // Giả định API trả về mảng Order objects trong res.data.orders
        if (res.data.orders) {
            setPastOrders(res.data.orders);
        } else {
            setPastOrders([]);
        }
    } catch (err) {
        console.error("Lỗi khi tải đơn hàng:", err);
        // Giả lập dữ liệu nếu API lỗi
        setPastOrders([
            // Dữ liệu giả lập
            {
                id: 1001,
                user_id: userId,
                order_date: new Date(Date.now() - 86400000 * 2).toISOString(), // 2 ngày trước
                total_amount: 550000,
                status: "Completed",
            },
            {
                id: 1002,
                user_id: userId,
                order_date: new Date().toISOString(),
                total_amount: 750000,
                status: "Pending",
            }
        ]);
    }
  }, []);

  // Effect để tải đơn hàng khi người dùng đăng nhập
  useEffect(() => {
      if (currentUser) {
          fetchPastOrders(currentUser.id);
      } else {
          setPastOrders([]);
      }
  }, [currentUser, fetchPastOrders]);

  // Hàm xử lý thanh toán và tạo đơn hàng
  const handleCheckout = async () => {
      if (!currentUser) {
          alert("Vui lòng đăng nhập để tiến hành thanh toán.");
          setPage("account");
          return;
      }

      if (cart.length === 0) {
          alert("Giỏ hàng của bạn đang trống.");
          return;
      }

      try {
          // Chuẩn bị chi tiết đơn hàng
          const orderDetails = cart.map((item) => ({
              product_id: item.id,
              quantity: item.quantity,
              unit_price: item.price, // Lấy đơn giá tại thời điểm mua
          }));

          const orderPayload = {
              user_id: currentUser.id,
              total_amount: cartTotal,
              order_details: orderDetails,
          };

          // GỌI API để tạo đơn hàng (http://localhost/myapi/api/create_order.php)
          // Cần server PHP/DB để hoạt động
          const res = await axios.post("http://localhost/myapi/api/create_order.php", orderPayload);

          if (res.data.success) {
              alert(`Đặt hàng thành công! Mã đơn hàng: ${res.data.order_id}. Vui lòng kiểm tra mục Lịch sử Đơn hàng.`);
              setCart([]); // Xóa giỏ hàng
              setPage("account"); // Chuyển đến trang Tài khoản
              fetchPastOrders(currentUser.id); // Tải lại danh sách đơn hàng mới
          } else {
              alert(res.data.message || "Lỗi khi tạo đơn hàng.");
          }
      } catch (err: any) {
          console.error("Lỗi Checkout:", err);
          // GIẢ LẬP: Nếu API lỗi, vẫn thông báo thành công cho trải nghiệm demo
          if (err.message.includes('Network Error') || err.message.includes('404')) {
                const newOrderId = Math.floor(Math.random() * 1000) + 2000;
                alert(`(DEMO) Đặt hàng thành công! Mã đơn hàng: ${newOrderId}. Do không kết nối được API, dữ liệu sẽ được thêm giả lập.`);
                setCart([]);
                setPage("account");
                // Thêm đơn hàng giả lập vào lịch sử để hiển thị ngay
                setPastOrders(prev => [
                    ...prev, 
                    {
                        id: newOrderId,
                        user_id: currentUser.id,
                        order_date: new Date().toISOString(),
                        total_amount: cartTotal,
                        status: "Pending",
                    }
                ]);
            } else {
                alert(err.response?.data?.error || "Lỗi kết nối khi thanh toán. (Vui lòng kiểm tra server API)");
            }
      }
  };


// ---------------------------------------------
// ## 3. API & LOGIC HANDLERS
// ---------------------------------------------

  const handleRegister = async () => {
    if (!username || !email || !password || !fullname || !phone || !address) {
      alert("Vui lòng nhập đầy đủ thông tin");
      return;
    }
    if (password !== confirmPassword) {
      alert("Mật khẩu xác nhận không trùng khớp");
      return;
    }
    try {
      const formData = new FormData();
      formData.append("username", username);
      formData.append("password", password);
      formData.append("email", email);
      formData.append("phone", phone);
      formData.append("fullname", fullname);
      formData.append("address", address);
      if (avatarFile) {
        formData.append("avatar", avatarFile);
      }

      const res = await axios.post("http://localhost/myapi/api/register.php", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      alert(res.data.message);
      setTab("login");
      setPage("account");
      setUsername("");
      setFullname("");
      setEmail("");
      setPhone("");
      setAddress("");
      setPassword("");
      setConfirmPassword("");
      setAvatarFile(null);
      setAvatarPreview("");
    } catch (err: any) {
      alert(err.response?.data?.error || "Lỗi đăng ký");
    }
  };

  const handleLogin = async () => {
    if (loginCrushing) return;
    try {
      const res = await axios.post("http://localhost/myapi/api/login.php", {
        username,
        password,
      });

      if (res.data.user) {
        setLoginCrushing(true);

        window.setTimeout(() => {
          setCurrentUser(res.data.user);
          setUsername("");
          setPassword("");
          setMenuOpen(false);
          setPage("home");
          setLoginCrushing(false);
        }, 3000);
      } else {
        alert(res.data.message || "Sai tài khoản hoặc mật khẩu");
      }
    } catch (err: any) {
      setLoginCrushing(false);
      alert(err.response?.data?.error || "Lỗi đăng nhập");
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setPage("home");
  };

  // ---------------- CATEGORY FILTERS ----------------
  const aoCategories = ["Tất cả", "Áo thun", "Áo sơ mi", "Áo khoác"];
  const quanCategories = ["Tất cả", "Quần jeans", "Quần tây", "Quần short", "Quần kaki"];
  const vayCategories = ["Tất cả", "Váy ngắn", "Váy dài"];
  const theThaoCategories = ["Tất cả", "Áo thể thao", "Quần thể thao", "Phụ kiện thể thao"];

  // ---------------- PRODUCT FILTER ----------------
  const filteredProducts = products
    .filter((p) => {
      if (page === "ao") return aoCategories.includes(p.category);
      if (page === "vay") return vayCategories.includes(p.category);
      if (page === "quan") return quanCategories.includes(p.category);
      if (page === "thethao") return theThaoCategories.includes(p.category);
      return true;
    })
    .filter((p) => selectedCategory === "Tất cả" || p.category === selectedCategory)
    .filter((p) => selectedGender === "tatca" || p.gender === selectedGender);

  // ---------------- PDF EXPORT ----------------

  // Helper to convert a URL or data URL to a data URL string (works for remote or local images)
  const toDataUrl = async (url: string): Promise<string> => {
    if (!url) throw new Error('No image URL');
    if (url.startsWith('data:')) return url;
    // Note: For a local React setup, this fetch might require the image to be served via a proxy 
    // or loaded directly if it's a relative path in the build output.
    // For demo simplicity, assuming local assets or public/images.
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch image');
    const blob = await res.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  // Export current user info (including avatar if present) to PDF
  const exportUserPdf = async (user: User) => {
    const doc = new jsPDF();

    // --- Đăng ký font Noto Sans từ Base64 ---
    // Giả định notoSansBase64 là một string base64 hợp lệ của font hỗ trợ tiếng Việt
    if (notoSansBase64 && notoSansBase64.length > 50) {
      try {
        (doc as any).addFileToVFS("NotoSans.ttf", notoSansBase64);
        (doc as any).addFont("NotoSans.ttf", "NotoSans", "normal");
        doc.setFont("NotoSans", "normal");
      } catch (e) {
        console.warn("Lỗi đăng ký font", e);
        doc.setFont("helvetica"); // fallback
      }
    } else {
      doc.setFont("helvetica"); // fallback nếu không load font
    }

    doc.setFontSize(18);
    doc.text("THÔNG TIN TÀI KHOẢN", 60, 20);

    let y = 40;

    // --- Avatar ---
    if (user.avatar) {
      try {
        const avatarDataUrl = await toDataUrl(user.avatar);
        const format = avatarDataUrl.includes("png") ? "PNG" : "JPEG";
        doc.addImage(avatarDataUrl, format as any, 20, 30, 40, 40);
        y = 30 + 40 + 10;
      } catch (e) {
        console.warn("Không thể load avatar", e);
      }
    }

    // --- Thông tin người dùng ---
    doc.setFont("NotoSans", "normal"); // chắc chắn áp dụng font
    doc.setFontSize(12);
    doc.text(`👤 Họ và tên: ${user.fullname}`, 20, y);
    y += 10;
    doc.text(`🆔 Tên đăng nhập: ${user.username}`, 20, y);
    y += 10;
    doc.text(`📧 Email: ${user.email}`, 20, y);
    y += 10;
    doc.text(`📞 Số điện thoại: ${user.phone}`, 20, y);
    y += 10;
    doc.text(`🏠 Địa chỉ: ${user.address}`, 20, y);
    y += 10;
    doc.text(`📅 Ngày tạo: ${user.created_at || ''}`, 20, y);
    y += 20;

    // --- Thời gian tồn tại ---
    if (user.created_at) {
      const createdDate = new Date(user.created_at);
      const now = new Date();
      const diffMs = now.getTime() - createdDate.getTime();
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      const diffHours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
      doc.text(`⏱ Thời gian đã tồn tại: ${diffDays} ngày ${diffHours} giờ ${diffMinutes} phút`, 20, y);
      y += 20;
    }

    const currentDate = new Date().toLocaleString("vi-VN");
    doc.text(`🕓 Ngày xuất: ${currentDate}`, 20, y);

    doc.save(`ThongTin_${user.username}.pdf`);
  };


   const handleDeleteOrder = (orderId: number): void => {
  const ok = window.confirm("Bạn có chắc muốn hủy đơn hàng này?");
  if (!ok) return;

  // ❗ CÁCH 1: XÓA ĐƠN KHỎI DANH SÁCH (DEMO)
  setPastOrders((prevOrders) =>
    prevOrders.filter((order) => order.id !== orderId)
  );
};

const categoryHeroMap = {
    ao: {
      title: "Bộ sưu tập Áo",
      subtitle: "Áo thun, áo sơ mi và áo khoác với phong cách trẻ trung, dễ phối đồ.",
      image: aokhoatjean,
      className: "ao",
    },
    vay: {
      title: "Bộ sưu tập Váy",
      subtitle: "Nhẹ nhàng, nữ tính và nổi bật cho những ngày xuống phố.",
      image: vaydaimaxi,
      className: "vay",
    },
    quan: {
      title: "Bộ sưu tập Quần",
      subtitle: "Thoải mái, cá tính và phù hợp cho cả đi học, đi làm, đi chơi.",
      image: quanslp1,
      className: "quan",
    },
    thethao: {
      title: "Thời trang Thể thao",
      subtitle: "Năng động, khỏe khoắn và đầy cảm hứng vận động mỗi ngày.",
      image: giaychaybo,
      className: "thethao",
    },
  } as const;

  const currentCategoryHero =
    page === "ao" || page === "vay" || page === "quan" || page === "thethao"
      ? categoryHeroMap[page as keyof typeof categoryHeroMap]
      : null;

// ---------------------------------------------
// ## 4. RENDER UI
// ---------------------------------------------
  return (
    <div className="App">
      <header className="header">
        <div className="logo" onClick={() => { setPage("home"); }}>
          Fashion_Store
        </div>
        <div className="water-drop" onClick={() => setMenuOpen(!menuOpen)}></div>
      </header>

      {menuOpen && (
        <nav className={`menu-horizontal ${menuOpen ? "menu-open" : "menu-close"}`}>
          <a onClick={() => { setPage("home");  }}>Trang chủ</a>
          <a onClick={() => { setPage("ao"); setSelectedCategory("Tất cả");  }}>Áo</a>
          <a onClick={() => { setPage("vay"); setSelectedCategory("Tất cả");  }}>Váy</a>
          <a onClick={() => { setPage("quan"); setSelectedCategory("Tất cả");  }}>Quần</a>
          <a onClick={() => { setPage("thethao"); setSelectedCategory("Tất cả");  }}>Thể thao</a>
          <a onClick={() => { setPage("cart");  }}>Giỏ hàng ({cart.length})</a>
          <a onClick={() => { setPage("account");  }}>Tài khoản</a>
          <a onClick={() => { setPage("support");  }}>Hỗ trợ</a>
        </nav>
      )}

      {(page === "ao" || page === "vay" || page === "quan" || page === "thethao") && (
        <div className="gender-filter">
          <button className={selectedGender === "tatca" ? "active" : ""} onClick={() => setSelectedGender("tatca")}>Tất cả</button>
          <button className={selectedGender === "nam" ? "active" : ""} onClick={() => setSelectedGender("nam")}>Nam</button>
          <button className={selectedGender === "nữ" ? "active" : ""} onClick={() => setSelectedGender("nữ")}>Nữ</button>
        </div>
      )}

      {/* Trang chủ - GIAO DIỆN NÂNG CẤP */}
      {page === "home" && (
        <div
          className="home-page fashion-home-v2"
          style={{
            backgroundImage: `linear-gradient(120deg, rgba(10,10,20,.82), rgba(30,13,45,.58), rgba(255,111,145,.20)), url(${bgFashion})`,
          }}
        >
          <div className="fashion-bg-orb orb-one"></div>
          <div className="fashion-bg-orb orb-two"></div>
          <div className="fashion-bg-orb orb-three"></div>

          <section className="fashion-hero">
            <div className="hero-content reveal-up">
              <span className="hero-badge">✨ New Collection 2026</span>
              <h1>
                Thời trang hiện đại cho
                <span> phong cách riêng</span>
              </h1>
              <p>
                Khám phá những thiết kế trẻ trung, thanh lịch và năng động dành cho
                mọi cá tính thời trang.
              </p>

              <div className="hero-actions">
                <button className="primary-cta" onClick={() => setPage("ao")}>
                  Mua sắm ngay
                </button>
                <button className="glass-cta" onClick={() => setPage("thethao")}>
                  Xem bộ sưu tập
                </button>
              </div>

              <div className="hero-stats">
                <div>
                  <strong>14+</strong>
                  <span>Sản phẩm</span>
                </div>
                <div>
                  <strong>4</strong>
                  <span>Danh mục</span>
                </div>
                <div>
                  <strong>24h</strong>
                  <span>Hỗ trợ</span>
                </div>
              </div>
            </div>

            <div className="hero-showcase reveal-right">
              <div className="floating-card card-main">
                <img src={aokhoatjean} alt="Áo khoác jean" />
                <div>
                  <b>Street Style</b>
                  <span>Áo khoác jean cá tính</span>
                </div>
              </div>

              <div className="floating-card card-small card-top">
                <img src={vayngan} alt="Váy ngắn xinh" />
                <span>Feminine</span>
              </div>

              <div className="floating-card card-small card-bottom">
                <img src={giaychaybo} alt="Giày chạy bộ" />
                <span>Sport</span>
              </div>
            </div>
          </section>

          <section className="category-shortcuts reveal-up delay-1">
            <button onClick={() => setPage("ao")}>👕 Áo hiện đại</button>
            <button onClick={() => setPage("vay")}>👗 Váy nữ tính</button>
            <button onClick={() => setPage("quan")}>👖 Quần phong cách</button>
            <button onClick={() => setPage("thethao")}>🏃 Thể thao</button>
          </section>

          <section className="promo-strip reveal-up delay-2">
            <div>
              <span>SALE</span>
              <h2>Ưu đãi mùa mới</h2>
              <p>Phong cách nổi bật, giá cực tốt cho bộ sưu tập đang hot.</p>
            </div>
            <button onClick={() => setPage("cart")}>Xem giỏ hàng</button>
          </section>

          <section className="featured-section reveal-up delay-3">
            <div className="section-heading">
              <span>Best Seller</span>
              <h2>Sản phẩm nổi bật</h2>
              <p>Những item được yêu thích nhất tại Fashion_Store.</p>
            </div>

            <div className="products-container featured-grid-v2">
              {products.slice(0, 8).map((p, index) => (
                <div
                  key={p.id}
                  className="product-card product-card-v2"
                  style={{ animationDelay: `${index * 0.08}s` }}
                >
                  <div className="product-img-wrap">
                    <img src={p.image} alt={p.name} />
                    <span className="product-tag">{p.gender === "nam" ? "Nam" : "Nữ"}</span>
                  </div>
                  <h3>{p.name}</h3>
                  <p className="product-category">{p.category}</p>
                  <p className="price">{p.price.toLocaleString()}₫</p>
                  <button className="add-to-cart-btn" onClick={() => handleAddToCart(p)}>
                    Thêm vào giỏ
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Trang danh mục */}
      {(page === "ao" || page === "vay" || page === "quan" || page === "thethao") && currentCategoryHero && (
        <div className={`category-page category-page-v2 category-${currentCategoryHero.className}`}>
          <section
            className="category-hero-banner"
            style={{
              backgroundImage: `linear-gradient(120deg, rgba(5, 8, 20, 0.72), rgba(28, 18, 55, 0.45)), url(${currentCategoryHero.image})`,
            }}
          >
            <div className="category-hero-text">
              <span>Fashion_Store Collection</span>
              <h2>{currentCategoryHero.title}</h2>
              <p>{currentCategoryHero.subtitle}</p>
            </div>
          </section>

          <div className="subcategories">
            {(page === "ao"
              ? aoCategories
              : page === "vay"
              ? vayCategories
              : page === "quan"
              ? quanCategories
              : theThaoCategories
            ).map((cat) => (
              <button
                key={cat}
                className={selectedCategory === cat ? "active" : ""}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="products-container">
            {filteredProducts.length ? (
              filteredProducts.map((p) => (
                <div key={p.id} className="product-card">
                  <img src={p.image} alt={p.name} />
                  <h3>{p.name}</h3>
                  <p className="price">{p.price.toLocaleString()}₫</p>
                  <button className="add-to-cart-btn" onClick={() => handleAddToCart(p)}>
                    Thêm vào giỏ
                  </button>
                </div>
              ))
            ) : (
              <p>Không có sản phẩm phù hợp.</p>
            )}
          </div>
        </div>
      )}

      {/* Trang Giỏ hàng (Đã CẬP NHẬT) */}
      {page === "cart" && (
        <div className="page-content cart-page">
          <h2>🛒 Giỏ hàng của bạn</h2>
          {cart.length === 0 ? (
            <p>Giỏ hàng trống.</p>
          ) : (
            <>
              <table className="cart-table">
                <thead>
                  <tr>
                    <th>Sản phẩm</th>
                    <th>Đơn giá</th>
                    <th>Số lượng</th>
                    <th>Thành tiền</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {cart.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <img src={item.image} alt={item.name} className="cart-item-image" />
                        {item.name}
                      </td>
                      <td>{item.price.toLocaleString()}₫</td>
                      <td>
                        <div className="quantity-control">
                          <button 
                            onClick={() => handleUpdateQuantity(item.id, -1)}
                            disabled={item.quantity <= 1} 
                          >
                            -
                          </button>
                          <span className="quantity-display">{item.quantity}</span>
                          <button 
                            onClick={() => handleUpdateQuantity(item.id, 1)}
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td>{(item.price * item.quantity).toLocaleString()}₫</td>
                      <td>
                        <button className="remove-btn" onClick={() => handleRemoveFromCart(item.id)}>
                          Xóa
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="cart-summary">
                <h3>Tổng cộng: <span className="cart-total-price">{cartTotal.toLocaleString()}₫</span></h3>
                <button 
                  className="checkout-btn" 
                  onClick={handleCheckout} 
                >
                  Tiến hành Thanh toán
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* TRUNG TÂM HỖ TRỢ */}
      {page === "support" && (
        <div className="page-content account-container" style={{ maxWidth: "600px" }}>
          <h2 style={{ marginBottom: "15px" }}>📞 Trung tâm Hỗ trợ Khách hàng</h2>
          <div style={{ textAlign: "left", padding: "20px", background: "white", borderRadius: "10px", boxShadow: "0 4px 15px rgba(0, 180, 255, 0.1)" }}>
            <p style={{ marginBottom: "10px", fontSize: "1.1rem", fontWeight: "600", color: "#0077ff" }}>
              Chúng tôi luôn sẵn sàng lắng nghe và hỗ trợ bạn.
            </p>
            <p style={{ marginBottom: "8px" }}>
              <span role="img" aria-label="phone">📞</span> **Hotline/Zalo:** <strong style={{ color: "#e53e3e" }}>0867367717</strong>
            </p>
            <p style={{ marginBottom: "8px" }}>
              <span role="img" aria-label="email">📧</span> **Email Hỗ trợ:** <strong style={{ color: "#38a169" }}>support@fashion_store.vn</strong> 
            </p>
            <p style={{ marginBottom: "8px" }}>
              <span role="img" aria-label="location">📍</span> **Địa điểm Văn phòng:** Khu vực trung tâm, **Đà Nẵng**
            </p>
            <p style={{ fontStyle: "italic", marginTop: "15px", borderTop: "1px solid #eee", paddingTop: "10px" }}>
              Thời gian làm việc: 8:00 - 17:00 (Thứ Hai - Thứ Sáu).
            </p>
          </div>
        </div>
      )}


      {/* ACCOUNT */}
      {page === "account" && (
        <div className={`account-container login-hand-scene ${loginCrushing ? "hand-crush-active" : ""}`}>
          {!currentUser ? (
            <div className="login-hand-stage">
              <div className="hand-ambient-light galaxy-ambient-light"></div>

              <div className="galaxy-login-orbit" aria-hidden="true">
                <div className="galaxy-core"></div>
                <div className="galaxy-ring galaxy-ring-1"></div>
                <div className="galaxy-ring galaxy-ring-2"></div>
                <div className="galaxy-ring galaxy-ring-3"></div>
                <div className="planet planet-1"></div>
                <div className="planet planet-2"></div>
                <div className="planet planet-3"></div>
                <div className="star-field star-field-1"></div>
                <div className="star-field star-field-2"></div>
              </div>

              <div className="login-glass-card galaxy-login-card">
                <div className="glass-shards" aria-hidden="true">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <span key={i} className={`glass-shard shard-${i + 1}`}></span>
                  ))}
                </div>
                <div className="account-logo">
                  <img src={logo1} alt="Logo1" className="account-logo-image" />
                </div>
                <h2>Tài khoản</h2>
                <p className="login-subtitle">Đăng nhập để mở thế giới thời trang của bạn</p>

                <div className="tab-buttons">
                  <button className={tab === "login" ? "active" : ""} onClick={() => setTab("login")}>Đăng nhập</button>
                  <button className={tab === "register" ? "active" : ""} onClick={() => setTab("register")}>Đăng ký</button>
                </div>

              {/* FORM ĐĂNG NHẬP */}
              {tab === "login" && (
                <form className="account-form" onSubmit={(e) => { e.preventDefault(); handleLogin(); }}>
                  <label>Tên đăng nhập</label>
                  <input value={username} onChange={(e) => setUsername(e.target.value)} />
                  <label>Mật khẩu</label>
                  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
                  <button type="submit" disabled={loginCrushing}>
                    {loginCrushing ? "Đang đăng nhập..." : "Đăng nhập"}
                  </button>
                </form>
              )}

              {/* FORM ĐĂNG KÝ */}
              {tab === "register" && (
                <form className="account-form" onSubmit={(e) => { e.preventDefault(); handleRegister(); }}>
                  <label>Ảnh đại diện</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e: any) => {
                      const file = e.target.files?.[0] || null;
                      if (file) {
                        setAvatarFile(file);
                        setAvatarPreview(URL.createObjectURL(file));
                      } else {
                        setAvatarFile(null);
                        setAvatarPreview("");
                      }
                    }}
                  />
                  {avatarPreview && (
                    <img src={avatarPreview} alt="preview" style={{ width: 100, height: 100, objectFit: "cover", borderRadius: 8, marginTop: 8 }} />
                  )}
                  <label>Họ và tên</label>
                  <input value={fullname} onChange={(e) => setFullname(e.target.value)} />
                  <label>Email</label>
                  <input value={email} onChange={(e) => setEmail(e.target.value)} />
                  <label>Số điện thoại</label>
                  <input value={phone} onChange={(e) => setPhone(e.target.value)} />
                  <label>Địa chỉ</label>
                  <input value={address} onChange={(e) => setAddress(e.target.value)} />
                  <label>Tên đăng nhập</label>
                  <input value={username} onChange={(e) => setUsername(e.target.value)} />
                  <label>Mật khẩu</label>
                  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
                  <label>Xác nhận mật khẩu</label>
                  <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
                  <button type="submit">Đăng ký</button>
                </form>
              )}
              </div>

              {loginCrushing && (
                <div className="crush-transition galaxy-transition">
                  <span></span>
                  <span></span>
                  <span></span>
                  <div className="earth-transition" aria-hidden="true">
                    <div className="earth-clouds"></div>
                    <div className="earth-orbit-line"></div>
                  </div>
                  <p>Địa cầu đang mở trang chủ...</p>
                </div>
              )}
            </div>
          ) : (
            <>
              <h2>Xin chào, {currentUser.fullname}</h2>
              {currentUser.avatar || aothun1 ? (
                <img
                  src={currentUser.avatar || aothun1}
                  alt="avatar"
                  style={{ width: 100, height: 100, objectFit: "cover", borderRadius: 8, display: "block", marginBottom: 8 }}
                />
              ) : null}
              <p>Email: {currentUser.email}</p>
              <p>SĐT: {currentUser.phone}</p>
              <p>Địa chỉ: {currentUser.address}</p>
              <p>Ngày tạo: {currentUser.created_at}</p>
              <button onClick={handleLogout}>Đăng xuất</button>
              <button
                onClick={() => {
                  if (!currentUser) {
                    alert("Không có thông tin người dùng đang đăng nhập!");
                    return;
                  }
                  // call async export handler
                  (async () => {
                    try {
                      await exportUserPdf(currentUser);
                    } catch (err) {
                      console.error(err);
                      alert('Lỗi khi xuất PDF');
                    }
                  })();
                }}
                style={{
                  backgroundColor: "var(--color-primary, #4CAF50)",
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  padding: "8px 14px",
                  fontSize: "14px",
                  fontWeight: "bold",
                  cursor: "pointer",
                  marginTop: "10px",
                }}
              >
                🧾 Xuất thông tin PDf
              </button>
              
             {/* ===== LỊCH SỬ ĐƠN HÀNG (TSX SAFE) ===== */}
            <div
                style={{
                marginTop: 30,
                paddingTop: 20,
                borderTop: "1px solid #eee",
  }}
>
  <h3>📦 Lịch sử Đơn hàng ({pastOrders.length})</h3>

  {pastOrders.length === 0 ? (
    <p style={{ fontStyle: "italic", color: "#666" }}>
      Bạn chưa có đơn hàng nào.
    </p>
  ) : (
    <div style={{ maxHeight: 320, overflowY: "auto" }}>
      {pastOrders.map((order: Order) => (
        <div
          key={order.id}
          style={{
            padding: 14,
            margin: "12px 0",
            borderRadius: 12,
            backgroundColor: "#ffffff",
            boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
            textAlign: "left",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 6,
            }}
          >
            <strong>#DH{order.id}</strong>

            <span
              style={{
                padding: "4px 10px",
                borderRadius: 20,
                fontSize: 13,
                fontWeight: "bold",
                color: "#fff",
                backgroundColor:
                  order.status === "Completed"
                    ? "#28a745"
                    : order.status === "Cancelled"
                    ? "#dc3545"
                    : "#f0ad4e",
              }}
            >
              {order.status}
            </span>
          </div>

          <p>
            🗓 <b>Ngày đặt:</b>{" "}
            {new Date(order.order_date).toLocaleString("vi-VN")}
          </p>

          <p>
            💰 <b>Tổng tiền:</b>{" "}
            {order.total_amount.toLocaleString()}₫
          </p>

          {order.status === "Pending" && (
            <div style={{ textAlign: "right", marginTop: 8 }}>
              <button
                type="button"
                onClick={() => handleDeleteOrder(order.id)}
                style={{
                  backgroundColor: "#dc3545",
                  color: "#fff",
                  border: "none",
                  padding: "6px 12px",
                  borderRadius: 6,
                  cursor: "pointer",
                }}
              >
                ❌ Hủy đơn
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  )}
</div>


            </>
          )}
        </div>
      )}

      <footer className="footer">
        <p>© 2025 Fashion_STORE. Tất cả quyền được bảo lưu.</p>
      </footer>
    </div>
  );


}