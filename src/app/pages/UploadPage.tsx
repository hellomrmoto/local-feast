import { useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useUpload } from "../hooks/useUpload";

export const UploadPage: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { upload, progress, uploading, error } = useUpload();

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped && dropped.type.startsWith("video/")) {
      setFile(dropped);
      if (!title) setTitle(dropped.name.replace(/\.[^.]+$/, ""));
    }
  }, [title]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      if (!title) setTitle(selected.name.replace(/\.[^.]+$/, ""));
    }
  };

  const handleSubmit = async () => {
    if (!file || !title) return;
    const id = await upload(file, title);
    if (id) navigate(`/episode/${id}`);
  };

  return (
    <div>
      <h1
        style={{
          fontSize: 28,
          fontWeight: 700,
          fontFamily: "'Montserrat', system-ui, sans-serif",
          marginBottom: 8,
        }}
      >
        Upload Episode
      </h1>
      <p style={{ color: "#4B5563", fontSize: 14, marginBottom: 32 }}>
        Upload a podcast video to find the top 10 clip-worthy moments.
      </p>

      {/* Drop zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        style={{
          border: `2px dashed ${dragging ? "#C9A84C" : "#E0E0E0"}`,
          borderRadius: 16,
          padding: "64px 32px",
          textAlign: "center",
          cursor: "pointer",
          background: dragging ? "rgba(201,168,76,0.05)" : "#FFFFFF",
          transition: "all 0.2s ease",
          marginBottom: 24,
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept="video/*"
          onChange={handleFileSelect}
          style={{ display: "none" }}
        />
        {file ? (
          <div>
            <div
              style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}
            >
              {file.name}
            </div>
            <div style={{ fontSize: 13, color: "#9CA3AF" }}>
              {(file.size / (1024 * 1024)).toFixed(1)} MB
            </div>
          </div>
        ) : (
          <div>
            <div style={{ fontSize: 40, marginBottom: 12 }}>+</div>
            <div style={{ fontSize: 16, fontWeight: 500, marginBottom: 4 }}>
              Drop your podcast video here
            </div>
            <div style={{ fontSize: 13, color: "#9CA3AF" }}>
              or click to browse — MP4, MOV, WEBM
            </div>
          </div>
        )}
      </div>

      {/* Title input */}
      <input
        type="text"
        placeholder="Episode title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        style={{
          width: "100%",
          padding: "12px 16px",
          fontSize: 15,
          border: "1px solid #E0E0E0",
          borderRadius: 10,
          outline: "none",
          fontFamily: "'Inter', system-ui, sans-serif",
          marginBottom: 24,
          boxSizing: "border-box",
        }}
      />

      {/* Upload button */}
      <button
        onClick={handleSubmit}
        disabled={!file || !title || uploading}
        style={{
          width: "100%",
          padding: "14px 24px",
          fontSize: 15,
          fontWeight: 600,
          color: "#FFFFFF",
          background:
            !file || !title || uploading
              ? "#9CA3AF"
              : "#111111",
          border: "none",
          borderRadius: 10,
          cursor: !file || !title || uploading ? "not-allowed" : "pointer",
          fontFamily: "'Inter', system-ui, sans-serif",
          transition: "background 0.2s",
        }}
      >
        {uploading ? `Uploading... ${progress}%` : "Upload & Analyze"}
      </button>

      {/* Progress bar */}
      {uploading && (
        <div
          style={{
            marginTop: 16,
            height: 6,
            background: "#E0E0E0",
            borderRadius: 3,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${progress}%`,
              background: "#C9A84C",
              borderRadius: 3,
              transition: "width 0.3s ease",
            }}
          />
        </div>
      )}

      {error && (
        <p style={{ color: "#DC2626", fontSize: 14, marginTop: 16 }}>
          {error}
        </p>
      )}
    </div>
  );
};
