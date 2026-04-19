import { useLocation, Link } from "react-router-dom";

const PAGE_INFO: Record<string, { title: string; icon: string; description: string }> = {
  "/schedule": {
    title: "Schedule",
    icon: "📅",
    description:
      "Schedule your clips to publish automatically across YouTube Shorts, TikTok, and Instagram Reels at the best times for engagement.",
  },
  "/analytics": {
    title: "Analytics",
    icon: "📊",
    description:
      "Track views, engagement, and growth across all platforms. See which clips perform best and optimize your content strategy.",
  },
};

export const ComingSoonPage: React.FC = () => {
  const location = useLocation();
  const info = PAGE_INFO[location.pathname] ?? {
    title: "Coming Soon",
    icon: "🚀",
    description: "This feature is under development.",
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "100%",
        minHeight: 500,
        padding: 40,
        textAlign: "center",
      }}
    >
      <div style={{ fontSize: 64, marginBottom: 24 }}>{info.icon}</div>
      <h1
        style={{
          fontSize: 28,
          fontWeight: 800,
          color: "#FFFFFF",
          margin: "0 0 12px",
          fontFamily: "'Montserrat', system-ui, sans-serif",
        }}
      >
        {info.title}
      </h1>
      <div
        style={{
          display: "inline-block",
          padding: "6px 16px",
          background: "linear-gradient(135deg, #C9A84C, #E8D5A3)",
          borderRadius: 20,
          fontSize: 13,
          fontWeight: 700,
          color: "#0F0F0F",
          marginBottom: 20,
        }}
      >
        Coming Soon
      </div>
      <p
        style={{
          fontSize: 15,
          color: "#888",
          maxWidth: 420,
          lineHeight: 1.6,
          margin: "0 0 32px",
        }}
      >
        {info.description}
      </p>
      <Link
        to="/"
        style={{
          padding: "10px 24px",
          background: "#222",
          color: "#FFFFFF",
          border: "1px solid #333",
          borderRadius: 8,
          textDecoration: "none",
          fontSize: 14,
          fontWeight: 600,
          cursor: "pointer",
          transition: "border-color 0.15s",
        }}
        onMouseEnter={(e) =>
          (e.currentTarget.style.borderColor = "#C9A84C")
        }
        onMouseLeave={(e) =>
          (e.currentTarget.style.borderColor = "#333")
        }
      >
        Back to Home
      </Link>
    </div>
  );
};
