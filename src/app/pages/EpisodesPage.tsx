import { useState, useEffect } from "react";
import { collection, query, orderBy, onSnapshot } from "firebase/firestore";
import { Link } from "react-router-dom";
import { db } from "../lib/firebase";
import { StatusBadge } from "../components/StatusBadge";
import type { Episode } from "../lib/types";

export const EpisodesPage: React.FC = () => {
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, "episodes"),
      orderBy("createdAt", "desc"),
    );
    const unsub = onSnapshot(q, (snap) => {
      setEpisodes(
        snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Episode),
      );
      setLoading(false);
    });
    return unsub;
  }, []);

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: 64, color: "#9CA3AF" }}>
        Loading...
      </div>
    );
  }

  return (
    <div>
      <h1
        style={{
          fontSize: 28,
          fontWeight: 700,
          fontFamily: "'Montserrat', system-ui, sans-serif",
          marginBottom: 32,
        }}
      >
        Episodes
      </h1>

      {episodes.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: 64,
            color: "#9CA3AF",
            fontSize: 14,
          }}
        >
          No episodes yet.{" "}
          <Link to="/" style={{ color: "#C9A84C" }}>
            Upload your first one.
          </Link>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {episodes.map((ep) => (
            <Link
              key={ep.id}
              to={`/episode/${ep.id}`}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                background: "#FFFFFF",
                borderRadius: 12,
                padding: "16px 20px",
                border: "1px solid #E0E0E0",
                textDecoration: "none",
                color: "#111111",
                transition: "box-shadow 0.2s",
              }}
            >
              <div>
                <div style={{ fontSize: 15, fontWeight: 600 }}>
                  {ep.title}
                </div>
                <div style={{ fontSize: 12, color: "#9CA3AF", marginTop: 2 }}>
                  {ep.createdAt?.toDate?.()
                    ? ep.createdAt.toDate().toLocaleDateString()
                    : ""}
                </div>
              </div>
              <StatusBadge status={ep.status} />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
