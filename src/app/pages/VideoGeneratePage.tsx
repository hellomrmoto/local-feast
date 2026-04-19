import { useState, useRef } from "react";

const API_BASE = "https://api.atlascloud.ai/api/v1/model";
const API_KEY = import.meta.env.VITE_ATLAS_API_KEY as string;

const MODELS = [
  { id: "bytedance/seedance-2.0/text-to-video", label: "Seedance 2.0", badge: "HD", price: "$0.127/sec" },
  { id: "bytedance/seedance-2.0-fast/text-to-video", label: "Seedance 2.0 Fast", badge: "FAST", price: "$0.101/sec" },
];

const RESOLUTIONS = ["480p", "720p", "1080p"];
const RATIOS = ["adaptive", "16:9", "9:16", "1:1", "4:3", "3:4"];
const DURATIONS = [-1, 4, 5, 6, 7, 8, 9, 10, 12, 15];

interface GeneratedVideo {
  id: string;
  prompt: string;
  model: string;
  status: "processing" | "completed" | "failed";
  videoUrl?: string;
  error?: string;
  createdAt: Date;
}

export const VideoGeneratePage: React.FC = () => {
  const [prompt, setPrompt] = useState("");
  const [model, setModel] = useState(MODELS[0].id);
  const [resolution, setResolution] = useState("720p");
  const [ratio, setRatio] = useState("adaptive");
  const [duration, setDuration] = useState(-1);
  const [generateAudio, setGenerateAudio] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [videos, setVideos] = useState<GeneratedVideo[]>([]);
  const [error, setError] = useState<string | null>(null);
  const pollTimers = useRef<Record<string, ReturnType<typeof setInterval>>>({});

  const pollResult = (predictionId: string) => {
    const timer = setInterval(async () => {
      try {
        const res = await fetch(`${API_BASE}/prediction/${predictionId}`, {
          headers: { Authorization: `Bearer ${API_KEY}` },
        });
        const json = await res.json();
        const data = json.data ?? json;
        const status = data.status;

        if (status === "completed") {
          clearInterval(timer);
          delete pollTimers.current[predictionId];
          setVideos((prev) =>
            prev.map((v) =>
              v.id === predictionId
                ? { ...v, status: "completed", videoUrl: data.outputs?.[0] ?? data.output?.[0] }
                : v
            )
          );
        } else if (status === "failed" || status === "timeout") {
          clearInterval(timer);
          delete pollTimers.current[predictionId];
          setVideos((prev) =>
            prev.map((v) =>
              v.id === predictionId
                ? { ...v, status: "failed", error: data.error ?? "Generation failed" }
                : v
            )
          );
        }
      } catch {
        // keep polling on transient errors
      }
    }, 5000);
    pollTimers.current[predictionId] = timer;
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    if (!API_KEY) {
      setError("Missing API key. Add VITE_ATLAS_API_KEY to your .env.local file.");
      return;
    }
    setError(null);
    setIsGenerating(true);
    try {
      const res = await fetch(`${API_BASE}/generateVideo`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          prompt: prompt.trim(),
          duration,
          resolution,
          ratio,
          generate_audio: generateAudio,
          watermark: false,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message ?? json.error ?? `HTTP ${res.status}`);
      }
      const predictionId = json.data?.id ?? json.id;
      if (!predictionId) throw new Error("No prediction ID in response");

      const newVideo: GeneratedVideo = {
        id: predictionId,
        prompt: prompt.trim(),
        model,
        status: "processing",
        createdAt: new Date(),
      };
      setVideos((prev) => [newVideo, ...prev]);
      pollResult(predictionId);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to start generation");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div style={{ padding: "32px 40px", maxWidth: 960, margin: "0 auto" }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1
          style={{
            fontSize: 28,
            fontWeight: 800,
            color: "#FFFFFF",
            margin: "0 0 8px",
            fontFamily: "'Montserrat', system-ui, sans-serif",
          }}
        >
          Video Generator
        </h1>
        <p style={{ fontSize: 14, color: "#888", margin: 0 }}>
          Generate AI videos with Seedance 2.0 via Atlas Cloud
        </p>
      </div>

      {/* Generator card */}
      <div
        style={{
          background: "#1A1A1A",
          border: "1px solid #2A2A2A",
          borderRadius: 16,
          padding: 28,
          marginBottom: 32,
        }}
      >
        {/* Model selector */}
        <div style={{ marginBottom: 20 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: "#888", textTransform: "uppercase", letterSpacing: "0.05em", display: "block", marginBottom: 8 }}>
            Model
          </label>
          <div style={{ display: "flex", gap: 10 }}>
            {MODELS.map((m) => (
              <button
                key={m.id}
                onClick={() => setModel(m.id)}
                style={{
                  flex: 1,
                  padding: "10px 14px",
                  borderRadius: 10,
                  border: `1px solid ${model === m.id ? "#C9A84C" : "#333"}`,
                  background: model === m.id ? "#1E1A0E" : "#222",
                  color: "#FFFFFF",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  transition: "border-color 0.15s",
                }}
              >
                <span style={{ fontWeight: 600, fontSize: 14 }}>{m.label}</span>
                <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      padding: "2px 6px",
                      borderRadius: 4,
                      background: model === m.id ? "#C9A84C" : "#333",
                      color: model === m.id ? "#0F0F0F" : "#888",
                    }}
                  >
                    {m.badge}
                  </span>
                  <span style={{ fontSize: 12, color: "#888" }}>{m.price}</span>
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Prompt */}
        <div style={{ marginBottom: 20 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: "#888", textTransform: "uppercase", letterSpacing: "0.05em", display: "block", marginBottom: 8 }}>
            Prompt
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe the video you want to generate..."
            rows={4}
            style={{
              width: "100%",
              background: "#222",
              border: "1px solid #333",
              borderRadius: 10,
              padding: "12px 14px",
              color: "#FFFFFF",
              fontSize: 14,
              lineHeight: 1.6,
              resize: "vertical",
              outline: "none",
              fontFamily: "inherit",
              boxSizing: "border-box",
            }}
            onFocus={(e) => (e.currentTarget.style.borderColor = "#C9A84C")}
            onBlur={(e) => (e.currentTarget.style.borderColor = "#333")}
          />
        </div>

        {/* Settings row */}
        <div style={{ display: "flex", gap: 16, marginBottom: 20, flexWrap: "wrap" }}>
          {[
            {
              label: "Resolution",
              value: resolution,
              onChange: setResolution,
              options: RESOLUTIONS.map((r) => ({ value: r, label: r })),
            },
            {
              label: "Aspect Ratio",
              value: ratio,
              onChange: setRatio,
              options: RATIOS.map((r) => ({ value: r, label: r })),
            },
            {
              label: "Duration",
              value: String(duration),
              onChange: (v: string) => setDuration(Number(v)),
              options: DURATIONS.map((d) => ({ value: String(d), label: d === -1 ? "Auto" : `${d}s` })),
            },
          ].map((field) => (
            <div key={field.label} style={{ flex: 1, minWidth: 120 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#888", textTransform: "uppercase", letterSpacing: "0.05em", display: "block", marginBottom: 6 }}>
                {field.label}
              </label>
              <select
                value={field.value}
                onChange={(e) => field.onChange(e.target.value)}
                style={{
                  width: "100%",
                  background: "#222",
                  border: "1px solid #333",
                  borderRadius: 8,
                  padding: "8px 10px",
                  color: "#FFFFFF",
                  fontSize: 13,
                  cursor: "pointer",
                  outline: "none",
                }}
              >
                {field.options.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          ))}

          {/* Audio toggle */}
          <div style={{ flex: 1, minWidth: 120 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: "#888", textTransform: "uppercase", letterSpacing: "0.05em", display: "block", marginBottom: 6 }}>
              Audio
            </label>
            <button
              onClick={() => setGenerateAudio(!generateAudio)}
              style={{
                width: "100%",
                padding: "8px 10px",
                borderRadius: 8,
                border: `1px solid ${generateAudio ? "#C9A84C" : "#333"}`,
                background: generateAudio ? "#1E1A0E" : "#222",
                color: generateAudio ? "#C9A84C" : "#888",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {generateAudio ? "Enabled" : "Disabled"}
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div
            style={{
              padding: "10px 14px",
              background: "#2A1010",
              border: "1px solid #5A2020",
              borderRadius: 8,
              color: "#FF6B6B",
              fontSize: 13,
              marginBottom: 16,
            }}
          >
            {error}
          </div>
        )}

        {/* Generate button */}
        <button
          onClick={handleGenerate}
          disabled={isGenerating || !prompt.trim()}
          style={{
            width: "100%",
            padding: "14px",
            borderRadius: 10,
            border: "none",
            background:
              isGenerating || !prompt.trim()
                ? "#333"
                : "linear-gradient(135deg, #C9A84C, #E8D5A3)",
            color: isGenerating || !prompt.trim() ? "#666" : "#0F0F0F",
            fontSize: 15,
            fontWeight: 700,
            cursor: isGenerating || !prompt.trim() ? "not-allowed" : "pointer",
            transition: "opacity 0.15s",
            fontFamily: "'Montserrat', system-ui, sans-serif",
          }}
        >
          {isGenerating ? "Submitting..." : "Generate Video"}
        </button>
      </div>

      {/* Generated videos */}
      {videos.length > 0 && (
        <div>
          <h2
            style={{
              fontSize: 16,
              fontWeight: 700,
              color: "#FFFFFF",
              margin: "0 0 16px",
              fontFamily: "'Montserrat', system-ui, sans-serif",
            }}
          >
            Generated Videos
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {videos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const VideoCard: React.FC<{ video: GeneratedVideo }> = ({ video }) => {
  const modelLabel = MODELS.find((m) => m.id === video.model)?.label ?? video.model;

  return (
    <div
      style={{
        background: "#1A1A1A",
        border: "1px solid #2A2A2A",
        borderRadius: 14,
        overflow: "hidden",
      }}
    >
      {/* Video or status area */}
      {video.status === "completed" && video.videoUrl ? (
        <video
          src={video.videoUrl}
          controls
          style={{ width: "100%", maxHeight: 400, background: "#000", display: "block" }}
        />
      ) : (
        <div
          style={{
            height: 200,
            background: "#111",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
          }}
        >
          {video.status === "processing" ? (
            <>
              <div
                style={{
                  width: 36,
                  height: 36,
                  border: "3px solid #333",
                  borderTopColor: "#C9A84C",
                  borderRadius: "50%",
                  animation: "spin 1s linear infinite",
                }}
              />
              <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
              <span style={{ fontSize: 13, color: "#888" }}>Generating video...</span>
            </>
          ) : (
            <span style={{ fontSize: 13, color: "#FF6B6B" }}>
              {video.error ?? "Generation failed"}
            </span>
          )}
        </div>
      )}

      {/* Metadata */}
      <div style={{ padding: "14px 18px" }}>
        <p
          style={{
            fontSize: 13,
            color: "#CCCCCC",
            margin: "0 0 8px",
            lineHeight: 1.5,
            overflow: "hidden",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
          }}
        >
          {video.prompt}
        </p>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <span
            style={{
              fontSize: 11,
              fontWeight: 600,
              padding: "3px 8px",
              borderRadius: 4,
              background: "#222",
              color: "#888",
            }}
          >
            {modelLabel}
          </span>
          <span
            style={{
              fontSize: 11,
              fontWeight: 600,
              padding: "3px 8px",
              borderRadius: 4,
              background:
                video.status === "completed"
                  ? "#0A2010"
                  : video.status === "failed"
                  ? "#2A1010"
                  : "#1A1A0A",
              color:
                video.status === "completed"
                  ? "#4ADE80"
                  : video.status === "failed"
                  ? "#FF6B6B"
                  : "#C9A84C",
            }}
          >
            {video.status === "processing" ? "Processing" : video.status === "completed" ? "Done" : "Failed"}
          </span>
          {video.status === "completed" && video.videoUrl && (
            <a
              href={video.videoUrl}
              download
              target="_blank"
              rel="noreferrer"
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: "#C9A84C",
                textDecoration: "none",
                marginLeft: "auto",
              }}
            >
              Download
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
