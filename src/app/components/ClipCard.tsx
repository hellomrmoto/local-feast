import { useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { Player } from "@remotion/player";
import { ClipWithCaptions } from "../../compositions/ClipWithCaptions";
import { db } from "../lib/firebase";
import type { Clip } from "../lib/types";

function formatTime(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${min}:${sec.toString().padStart(2, "0")}`;
}

function clipDuration(clip: Clip): string {
  const sec = Math.round((clip.endMs - clip.startMs) / 1000);
  return `${sec}s`;
}

interface ClipCardProps {
  clip: Clip;
  episodeId: string;
}

export const ClipCard: React.FC<ClipCardProps> = ({ clip, episodeId }) => {
  const [showPreview, setShowPreview] = useState(false);
  const [loading, setLoading] = useState(false);

  const durationSec = (clip.endMs - clip.startMs) / 1000;
  const durationInFrames = Math.ceil(durationSec * 30);

  const handleRenderOrDownload = async () => {
    if (clip.renderStatus === "rendered" && clip.renderedUrl) {
      // Download the real clip
      window.open(clip.renderedUrl, "_blank");
    } else if (clip.renderStatus === "pending") {
      try {
        setLoading(true);
        // Trigger renderClip Cloud Function by updating Firestore
        const clipRef = doc(db, `episodes/${episodeId}/clips/${clip.id}`);
        await updateDoc(clipRef, { renderStatus: "rendering" });
        // UI updates automatically via useEpisode real-time listener
      } catch (err) {
        console.error("Failed to trigger render:", err);
        alert("Failed to start render. Check the console for details.");
      } finally {
        setLoading(false);
      }
    } else if (clip.renderStatus === "error") {
      // Allow retry on error
      try {
        setLoading(true);
        const clipRef = doc(db, `episodes/${episodeId}/clips/${clip.id}`);
        await updateDoc(clipRef, {
          renderStatus: "rendering",
          errorMessage: null,
        });
      } catch (err) {
        console.error("Failed to retry render:", err);
      } finally {
        setLoading(false);
      }
    }
  };

  const renderBtnLabel = () => {
    if (loading) return "Starting...";
    if (clip.renderStatus === "rendered") return "⬇ Download";
    if (clip.renderStatus === "rendering") return "Rendering...";
    if (clip.renderStatus === "error") return "Retry Render";
    return "Render Clip";
  };

  const renderBtnColor = () => {
    if (clip.renderStatus === "rendered") return "#C9A84C";
    if (clip.renderStatus === "error") return "#DC2626";
    return "transparent";
  };

  return (
    <div
      style={{
        background: "#1A1A1A",
        borderRadius: 12,
        border: "1px solid #2A2A2A",
        padding: 20,
        transition: "border-color 0.2s",
      }}
      onMouseEnter={(e) =>
        (e.currentTarget.style.borderColor = "#3A3A3A")
      }
      onMouseLeave={(e) =>
        (e.currentTarget.style.borderColor = "#2A2A2A")
      }
    >
      {/* Header row */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          marginBottom: 12,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {/* Rank badge */}
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              background:
                clip.rank <= 3
                  ? "linear-gradient(135deg, #C9A84C, #E8D5A3)"
                  : "#2A2A2A",
              color: clip.rank <= 3 ? "#0F0F0F" : "#888",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 14,
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            {clip.rank}
          </div>
          <div>
            <div
              style={{
                fontSize: 15,
                fontWeight: 600,
                color: "#FFFFFF",
                fontFamily: "'Montserrat', system-ui, sans-serif",
              }}
            >
              {clip.title}
            </div>
            <div style={{ fontSize: 12, color: "#666", marginTop: 2 }}>
              {formatTime(clip.startMs)} – {formatTime(clip.endMs)} (
              {clipDuration(clip)})
            </div>
          </div>
        </div>

        {/* Tags */}
        {clip.tags && clip.tags.length > 0 && (
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "flex-end" }}>
            {clip.tags.map((tag) => (
              <span
                key={tag}
                style={{
                  padding: "2px 8px",
                  fontSize: 11,
                  fontWeight: 500,
                  borderRadius: 9999,
                  background: "#2A2A2A",
                  color: "#AAA",
                  textTransform: "lowercase",
                  border: "1px solid #333",
                }}
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Transcript excerpt */}
      <p
        style={{
          fontSize: 13,
          lineHeight: 1.6,
          color: "#AAA",
          margin: "0 0 12px 0",
          borderLeft: "3px solid #C9A84C",
          paddingLeft: 12,
        }}
      >
        {clip.transcript.length > 300
          ? clip.transcript.slice(0, 300) + "..."
          : clip.transcript}
      </p>

      {/* AI reasoning */}
      <div
        style={{
          fontSize: 12,
          color: "#666",
          fontStyle: "italic",
          marginBottom: 16,
        }}
      >
        {clip.reason}
      </div>

      {/* Remotion Player preview */}
      {showPreview && (
        <div
          style={{
            marginBottom: 16,
            borderRadius: 12,
            overflow: "hidden",
            maxWidth: 270,
            margin: "0 auto 16px",
          }}
        >
          <Player
            component={ClipWithCaptions}
            inputProps={{
              videoSrc: clip.renderedUrl ?? "",
              words: clip.words.map((w) => ({
                text: w.text,
                startMs: w.startMs - clip.startMs,
                endMs: w.endMs - clip.startMs,
              })),
              speakerName: clip.speakers?.[0],
              clipTitle: clip.title,
              accentColor: "#C9A84C",
            }}
            durationInFrames={durationInFrames}
            compositionWidth={1080}
            compositionHeight={1920}
            fps={30}
            style={{ width: 270, height: 480 }}
            controls
          />
        </div>
      )}

      {/* Actions */}
      <div style={{ display: "flex", gap: 8 }}>
        <button
          onClick={() => setShowPreview(!showPreview)}
          style={{
            padding: "8px 16px",
            fontSize: 13,
            fontWeight: 600,
            background: showPreview ? "#2A2A2A" : "#FFFFFF",
            color: showPreview ? "#FFFFFF" : "#0F0F0F",
            border: "none",
            borderRadius: 8,
            cursor: "pointer",
          }}
        >
          {showPreview ? "Hide Preview" : "Preview"}
        </button>

        <button
          onClick={handleRenderOrDownload}
          disabled={clip.renderStatus === "rendering" || loading}
          style={{
            padding: "8px 16px",
            fontSize: 13,
            fontWeight: 600,
            background: renderBtnColor(),
            color:
              clip.renderStatus === "rendered"
                ? "#0F0F0F"
                : clip.renderStatus === "error"
                  ? "#FFFFFF"
                  : "#FFFFFF",
            border:
              clip.renderStatus === "rendered" || clip.renderStatus === "error"
                ? "none"
                : "1px solid #3A3A3A",
            borderRadius: 8,
            cursor:
              clip.renderStatus === "rendering" || loading
                ? "not-allowed"
                : "pointer",
            opacity: clip.renderStatus === "rendering" || loading ? 0.6 : 1,
            transition: "all 0.15s",
          }}
        >
          {renderBtnLabel()}
        </button>

        {/* Render status indicator */}
        {clip.renderStatus === "rendering" && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontSize: 12,
              color: "#C9A84C",
              padding: "8px 0",
            }}
          >
            <span
              style={{
                display: "inline-block",
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: "#C9A84C",
                animation: "pulse 1.5s infinite",
              }}
            />
            Processing in cloud...
          </div>
        )}
      </div>
    </div>
  );
};
