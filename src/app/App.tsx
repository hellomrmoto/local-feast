import { useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "./hooks/useAuth";

const VENDOR_ITEMS = [
  { icon: "📊", label: "Dashboard", path: "/vendor/dashboard" },
  { icon: "📋", label: "Orders", path: "/vendor/orders" },
  { icon: "🍽️", label: "Menu", path: "/vendor/menu" },
  { icon: "💰", label: "Earnings", path: "/vendor/earnings" },
];

const BUYER_ITEMS = [
  { icon: "🏠", label: "Browse", path: "/buyer/home" },
  { icon: "❤️", label: "Favorites", path: "/buyer/favorites" },
  { icon: "📦", label: "Orders", path: "/buyer/orders" },
  { icon: "💳", label: "Wallet", path: "/buyer/wallet" },
];

export const App: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { profile, logout } = useAuth();
  const [showMenu, setShowMenu] = useState(false);

  const isVendor = profile?.role === "vendor";
  const items = isVendor ? VENDOR_ITEMS : BUYER_ITEMS;

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        background: "#0F0F0F",
        fontFamily: "'Inter', system-ui, sans-serif",
        color: "#FFFFFF",
      }}
    >
      {/* Left Sidebar */}
      <aside
        style={{
          width: 56,
          background: "#1A1A1A",
          borderRight: "1px solid #2A2A2A",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          paddingTop: 16,
          gap: 4,
          flexShrink: 0,
        }}
      >
        {/* Logo */}
        <Link
          to={isVendor ? "/vendor/dashboard" : "/buyer/home"}
          style={{
            width: 36,
            height: 36,
            borderRadius: 8,
            background: "linear-gradient(135deg, #667eea, #764ba2)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            textDecoration: "none",
            fontSize: 18,
            fontWeight: 900,
            color: "#FFFFFF",
            fontFamily: "'Montserrat', system-ui, sans-serif",
            marginBottom: 20,
          }}
        >
          🍽️
        </Link>

        {items.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.label}
              to={item.path}
              title={item.label}
              style={{
                width: 40,
                height: 40,
                borderRadius: 8,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                textDecoration: "none",
                fontSize: 18,
                background: isActive ? "#2A2A2A" : "transparent",
                transition: "background 0.15s",
              }}
            >
              {item.icon}
            </Link>
          );
        })}

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* Profile Menu Button */}
        <button
          onClick={() => setShowMenu(!showMenu)}
          style={{
            width: 40,
            height: 40,
            borderRadius: 8,
            background: "#2A2A2A",
            border: "none",
            color: "#FFFFFF",
            fontSize: 18,
            cursor: "pointer",
            position: "relative",
            marginBottom: 8,
          }}
        >
          👤
        </button>

        {/* Profile Dropdown */}
        {showMenu && (
          <div
            style={{
              position: "absolute",
              bottom: "60px",
              left: "8px",
              background: "#1A1A1A",
              border: "1px solid #2A2A2A",
              borderRadius: "8px",
              overflow: "hidden",
              zIndex: 1000,
              minWidth: "180px",
            }}
          >
            <div
              style={{
                padding: "12px 14px",
                borderBottom: "1px solid #2A2A2A",
                fontSize: "12px",
                color: "#888",
              }}
            >
              {profile?.displayName}
            </div>
            <div
              style={{
                padding: "12px 14px",
                fontSize: "12px",
                color: "#888",
                borderBottom: "1px solid #2A2A2A",
              }}
            >
              {profile?.email}
            </div>
            <button
              onClick={() => {
                setShowMenu(false);
                handleLogout();
              }}
              style={{
                width: "100%",
                padding: "10px 14px",
                background: "none",
                border: "none",
                color: "#FF6B6B",
                cursor: "pointer",
                fontSize: "13px",
                fontWeight: 600,
                textAlign: "left",
              }}
            >
              Logout
            </button>
          </div>
        )}
      </aside>

      {/* Main content area */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        {/* Top bar */}
        <header
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "12px 24px",
            borderBottom: "1px solid #2A2A2A",
            gap: 16,
          }}
        >
          <div style={{ fontSize: "16px", fontWeight: 600 }}>
            {isVendor ? "👨‍🍳 Vendor Dashboard" : "🛒 Buyer Dashboard"}
          </div>
          <div style={{ color: "#888", fontSize: "12px" }}>
            {new Date().toLocaleDateString()}
          </div>
        </header>

        {/* Page content */}
        <main style={{ flex: 1, overflow: "auto" }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};
