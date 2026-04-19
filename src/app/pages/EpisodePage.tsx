import { useParams, Link } from "react-router-dom";
import { useEpisode } from "../hooks/useEpisode";
import { ClipCard } from "../components/ClipCard";
import { StatusBadge } from "../components/StatusBadge";

function formatTime(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${min}:${sec.toString().padStart(2, "0")}`;
}

const PIPELINE_STEPS = [
  { key: "uploaded", label: "Uploaded" },
  { key: "transcribing", label: "Transcribing" },
  { key: "analyzing", label: "Analyzing" },
  { key: "done", label: "Done" },
] as const;

export const EpisodePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { episode, clips, transcript, loading } = useEpisode(id);

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: 400,
          color: "#666",
          fontSize: 14,
        }}
      >
        Loading episode...
      </div>
    );
  }

  if (!episode) {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          height: 400,
          gap: 16,
        }}
      >
        <div style={{ fontSize: 48 }}>🎙️</div>
        <div style={{ color: "#DC2626", fontSize: 16, fontWeight: 600 }}>
          Episode not found
        </div>
        <Link
          to="/episodes"
          style={{
            color: "#C9A84C",
            fontSize: 14,
            textDecoration: "none",
          }}
        >
          ← Back to episodes
        </Link>
      </div>
    );
  }

  const currentStepIdx = PIPELINE_STEPS.findIndex(
    (s) => s.key === episode.status
  );

  return (
    <div style={{ padding: "32px 32px 64px" }}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          marginBottom: 32,
        }}
      >
        <div>
          <Link
            to="/episodes"
            style={{
              fontSize: 13,
              color: "#666",
              textDecoration: "none",
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              marginBottom: 8,
            }}
          >
            ← All episodes
          </Link>
          <h1
            style={{
              fontSize: 24,
              fontWeight: 700,
              fontFamily: "'Montserrat', system-ui, sans-serif",
              color: "#FFFFFF",
              margin: 0,
            }}
          >
            {episode.title}
          </h1>
          {episode.durationMs && (
            <span style={{ fontSize: 13, color: "#666", marginTop: 4, display: "block" }}>
              {formatTime(episode.durationMs)} total
            </span>
          )}
        </div>
        <StatusBadge status={episode.status} />
      </div>

      {/* Processing pipeline */}
      {episode.status !== "done" && episode.status !== "error" && (
        <div
          style={{
            background: "#1A1A1A",
            borderRadius: 12,
            padding: "20px 24px",
            marginBottom: 32,
            border: "1px solid #2A2A2A",
          }}
        >
          <div
            style={{
              fontSize: 13,
              fontWeight: 600,
              color: "#888",
              marginBottom: 16,
              textTransform: "uppercase",
              letterSpacing: "0.06em",
            }}
          >
            Processing Pipeline
          </div>

          {/* Step dots */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 0,
              marginBottom: 12,
            }}
          >
            {PIPELINE_STEPS.map((step, i) => {
              const isComplete = i < currentStepIdx;
              const isCurrent = i === currentStepIdx;
              const isLast = i === PIPELINE_STEPS.length - 1;
              return (
                <div
                  key={step.key}
                  style={{ display: "flex", alignItems: "center", flex: isLast ? 0 : 1 }}
                >
                  <div
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: "50%",
                      background: isComplete
                        ? "#C9A84C"
                        : isCurrent
                          ? "#E8D5A3"
                          : "#2A2A2A",
                      border: isCurrent ? "2px solid #C9A84C" : "2px solid transparent",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 12,
                      color: isComplete ? "#0F0F0F" : isCurrent ? "#0F0F0F" : "#555",
                      flexShrink: 0,
                      transition: "all 0.3s",
                    }}
                  >
                    {isComplete ? "✓" : i + 1}
                  </div>
                  {!isLast && (
                    <div
                      style={{
                        flex: 1,
                        height: 2,
                        background: isComplete ? "#C9A84C" : "#2A2A2A",
                        transition: "background 0.3s",
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* Step labels */}
          <div style={{ display: "flex" }}>
            {PIPELINE_STEPS.map((step, i) => {
              const isComplete = i < currentStepIdx;
              const isCurrent = i === currentStepIdx;
              const isLast = i === PIPELINE_STEPS.length - 1;
              return (
                <div
                  key={step.key}
                  style={{
                    flex: isLast ? 0 : 1,
                    fontSize: 11,
                    fontWeight: isCurrent ? 700 : 400,
                    color: isComplete
                      ? "#C9A84C"
                      : isCurrent
                        ? "#FFFFFF"
                        : "#555",
                    minWidth: isLast ? "auto" : undefined,
                  }}
                >
                  {step.label}
                </div>
              );
            })}
          </div>

          {/* Animated status message */}
          <div
            style={{
              fontSize: 13,
              color: "#C9A84C",
              marginTop: 16,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <span
              style={{
                display: "inline-block",
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: "#C9A84C",
              }}
            />
            {episode.status === "transcribing"
              ? "Sending audio to Deepgram for transcription..."
              : episode.status === "analyzing"
                ? "Claude is analyzing your transcript to find the best clips..."
                : "Processing your episode..."}
          </div>
        </div>
      )}

      {/* Error message */}
      {episode.status === "error" && episode.errorMessage && (
        <div
          style={{
            background: "#1A0A0A",
            borderRadius: 12,
            padding: "16px 20px",
            marginBottom: 32,
            border: "1px solid #DC2626",
          }}
        >
          <div
            style={{ fontSize: 13, fontWeight: 700, color: "#DC2626", marginBottom: 4 }}
          >
            Processing Failed
          </div>
          <div style={{ fontSize: 13, color: "#FF8888" }}>
            {episode.errorMessage}
          </div>
        </div>
      )}

      {/* Done banner */}
      {episode.status === "done" && clips.length > 0 && (
        <div
          style={{
            background: "linear-gradient(135deg, #1A1A0A, #1A1500)",
            borderRadius: 12,
            padding: "16px 24px",
            marginBottom: 32,
            border: "1px solid #C9A84C",
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >
          <span style={{ fontSize: 24 }}>✨</span>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#C9A84C" }}>
              Analysis complete!
            </div>
            <div style={{ fontSize: 13, color: "#888" }}>
              Found {clips.length} clip-worthy moments. Click "Render Clip" on any to cut it as an .mp4.
            </div>
          </div>
        </div>
      )}

      {/* Top 10 Clips */}
      {clips.length > 0 && (
        <div style={{ marginBottom: 48 }}>
          <h2
            style={{
              fontSize: 18,
              fontWeight: 700,
              fontFamily: "'Montserrat', system-ui, sans-serif",
              color: "#FFFFFF",
              marginBottom: 16,
              margin: "0 0 16px",
            }}
          >
            Top {clips.length} Clips
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {clips.map((clip) => (
              <ClipCard key={clip.id} clip={clip} episodeId={episode.id} />
            ))}
          </div>
        </div>
      )}

      {/* Full Transcript */}
      {transcript.length > 0 && (
        <div>
          <h2
            style={{
              fontSize: 18,
              fontWeight: 700,
              fontFamily: "'Montserrat', system-ui, sans-serif",
              color: "#FFFFFF",
              marginBottom: 16,
              margin: "0 0 16px",
            }}
          >
            Full Transcript
          </h2>
          <div
            style={{
              background: "#1A1A1A",
              borderRadius: 12,
              border: "1px solid #2A2A2A",
              padding: 24,
              maxHeight: 500,
              overflowY: "auto",
            }}
          >
            {transcript.map((seg) => (
              <div key={seg.id} style={{ marginBottom: 20 }}>
                <div
                  style={{
                    display: "flex",
                    gap: 10,
                    alignItems: "center",
                    marginBottom: 6,
                  }}
                >
                  <span
                    style={{
                      fontSize: 12,
                      color: "#C9A84C",
                      fontWeight: 600,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {formatTime(seg.startMs)}
                  </span>
                  {seg.speaker && (
                    <span
                      style={{
                        fontSize: 11,
                        color: "#555",
                        textTransform: "uppercase",
                        letterSpacing: "0.08em",
                        background: "#222",
                        padding: "2px 8px",
                        borderRadius: 4,
                      }}
                    >
                      {seg.speaker}
                    </span>
                  )}
                </div>
                <p
                  style={{
                    fontSize: 14,
                    lineHeight: 1.6,
                    color: "#AAA",
                    margin: 0,
                  }}
                >
                  {seg.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
