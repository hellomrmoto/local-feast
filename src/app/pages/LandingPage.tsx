import { useNavigate } from "react-router-dom";

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
        fontFamily: "'Inter', system-ui, sans-serif",
      }}
    >
      {/* Hero Section */}
      <div style={{ textAlign: "center", marginBottom: "60px" }}>
        <h1
          style={{
            fontSize: "56px",
            fontWeight: 700,
            color: "#FFFFFF",
            margin: "0 0 12px 0",
            letterSpacing: "-0.02em",
          }}
        >
          🍽️ LocalFeast
        </h1>
        <p
          style={{
            fontSize: "20px",
            color: "rgba(255, 255, 255, 0.8)",
            margin: 0,
            maxWidth: "500px",
          }}
        >
          Buy and sell local homemade food with secure token-based transactions
        </p>
      </div>

      {/* Role Selection Cards */}
      <div
        style={{
          display: "flex",
          gap: "32px",
          justifyContent: "center",
          flexWrap: "wrap",
          maxWidth: "900px",
        }}
      >
        {/* Vendor Card */}
        <button
          onClick={() => navigate("/login?role=vendor")}
          style={{
            width: "280px",
            padding: "40px 24px",
            background: "#FFFFFF",
            borderRadius: "16px",
            border: "none",
            cursor: "pointer",
            boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
            transition: "transform 0.2s, box-shadow 0.2s",
            textAlign: "center",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.transform =
              "translateY(-4px)";
            (e.currentTarget as HTMLButtonElement).style.boxShadow =
              "0 25px 35px -5px rgba(0, 0, 0, 0.15)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.transform =
              "translateY(0)";
            (e.currentTarget as HTMLButtonElement).style.boxShadow =
              "0 20px 25px -5px rgba(0, 0, 0, 0.1)";
          }}
        >
          <div style={{ fontSize: "48px", marginBottom: "12px" }}>👨‍🍳</div>
          <h2
            style={{
              fontSize: "24px",
              fontWeight: 700,
              color: "#1F2937",
              margin: "0 0 12px 0",
            }}
          >
            I'm a Vendor
          </h2>
          <p
            style={{
              fontSize: "14px",
              color: "#6B7280",
              margin: 0,
              lineHeight: "1.5",
            }}
          >
            Sell your delicious homemade food and earn tokens from your
            community
          </p>
        </button>

        {/* Buyer Card */}
        <button
          onClick={() => navigate("/login?role=buyer")}
          style={{
            width: "280px",
            padding: "40px 24px",
            background: "#FFFFFF",
            borderRadius: "16px",
            border: "none",
            cursor: "pointer",
            boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
            transition: "transform 0.2s, box-shadow 0.2s",
            textAlign: "center",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.transform =
              "translateY(-4px)";
            (e.currentTarget as HTMLButtonElement).style.boxShadow =
              "0 25px 35px -5px rgba(0, 0, 0, 0.15)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.transform =
              "translateY(0)";
            (e.currentTarget as HTMLButtonElement).style.boxShadow =
              "0 20px 25px -5px rgba(0, 0, 0, 0.1)";
          }}
        >
          <div style={{ fontSize: "48px", marginBottom: "12px" }}>🛒</div>
          <h2
            style={{
              fontSize: "24px",
              fontWeight: 700,
              color: "#1F2937",
              margin: "0 0 12px 0",
            }}
          >
            I'm a Buyer
          </h2>
          <p
            style={{
              fontSize: "14px",
              color: "#6B7280",
              margin: 0,
              lineHeight: "1.5",
            }}
          >
            Discover fresh, delicious local food and support community cooks
          </p>
        </button>
      </div>

      {/* Footer */}
      <div
        style={{
          position: "absolute",
          bottom: "24px",
          color: "rgba(255, 255, 255, 0.6)",
          fontSize: "12px",
        }}
      >
        Secure • Scam-proof • Community-powered
      </div>
    </div>
  );
};
