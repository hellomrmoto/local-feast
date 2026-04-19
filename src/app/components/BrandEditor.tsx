import React, { useState, useCallback, useRef } from "react";
import type { BrandTemplate, AspectRatio, CaptionStyle } from "../lib/types";

type TemplateState = Omit<BrandTemplate, "id" | "createdAt" | "updatedAt">;

interface BrandEditorProps {
  template: TemplateState;
  onSave: (template: TemplateState) => void;
  onReset: () => void;
}

// Toggle switch component
const Toggle: React.FC<{
  checked: boolean;
  onChange: (val: boolean) => void;
}> = ({ checked, onChange }) => (
  <button
    onClick={() => onChange(!checked)}
    style={{
      width: 44,
      height: 24,
      borderRadius: 12,
      background: checked ? "#C9A84C" : "#333",
      border: "none",
      cursor: "pointer",
      position: "relative",
      transition: "background 0.2s",
      flexShrink: 0,
    }}
  >
    <div
      style={{
        width: 18,
        height: 18,
        borderRadius: 9,
        background: "#FFFFFF",
        position: "absolute",
        top: 3,
        left: checked ? 23 : 3,
        transition: "left 0.2s",
      }}
    />
  </button>
);

// Settings row component
const SettingsRow: React.FC<{
  icon: string;
  label: string;
  value?: string;
  onClick?: () => void;
  toggle?: { checked: boolean; onChange: (val: boolean) => void };
}> = ({ icon, label, value, onClick, toggle }) => (
  <div
    onClick={onClick}
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "12px 16px",
      cursor: onClick || toggle ? "pointer" : "default",
      borderRadius: 8,
      transition: "background 0.1s",
    }}
    onMouseEnter={(e) => {
      if (onClick) e.currentTarget.style.background = "#222";
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.background = "transparent";
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <span style={{ fontSize: 16, opacity: 0.7 }}>{icon}</span>
      <span style={{ fontSize: 14, color: "#FFFFFF" }}>{label}</span>
    </div>
    {value && (
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <span
          style={{
            fontSize: 13,
            color: "#888",
            maxWidth: 120,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {value}
        </span>
        <span style={{ fontSize: 12, color: "#666" }}>{onClick ? "›" : ""}</span>
      </div>
    )}
    {toggle && (
      <Toggle checked={toggle.checked} onChange={toggle.onChange} />
    )}
  </div>
);

// Section header
const SectionHeader: React.FC<{ label: string }> = ({ label }) => (
  <div
    style={{
      fontSize: 12,
      fontWeight: 600,
      color: "#666",
      textTransform: "uppercase",
      letterSpacing: 0.5,
      padding: "16px 16px 6px",
    }}
  >
    {label}
  </div>
);

// Inline panel for settings
const InlinePanel: React.FC<{
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}> = ({ title, onClose, children }) => (
  <div
    style={{
      padding: "12px 16px",
      background: "#1A1A1A",
      borderTop: "1px solid #2A2A2A",
      borderBottom: "1px solid #2A2A2A",
      marginBottom: 4,
    }}
  >
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
      }}
    >
      <span style={{ fontSize: 13, fontWeight: 600, color: "#C9A84C" }}>
        {title}
      </span>
      <button
        onClick={onClose}
        style={{
          background: "none",
          border: "none",
          color: "#888",
          fontSize: 16,
          cursor: "pointer",
        }}
      >
        ✕
      </button>
    </div>
    {children}
  </div>
);

const ASPECT_OPTIONS: { value: AspectRatio; label: string; platforms: string }[] = [
  { value: "9:16", label: "9:16", platforms: "TikTok, Shorts, Reels" },
  { value: "1:1", label: "1:1", platforms: "LinkedIn, Facebook, Instagram" },
  { value: "16:9", label: "16:9", platforms: "YouTube, Vimeo" },
  { value: "4:5", label: "4:5", platforms: "Instagram" },
];

const CAPTION_OPTIONS: { value: CaptionStyle; label: string }[] = [
  { value: "karaoke", label: "Karaoke" },
  { value: "gameplay", label: "Gameplay" },
  { value: "minimal", label: "Minimal" },
  { value: "bold", label: "Bold" },
];

const FONT_OPTIONS = ["Montserrat", "Inter", "Roboto", "Poppins", "Oswald"];

const ASPECT_LABELS: Record<AspectRatio, string> = {
  "9:16": "9:16 fill fit tall",
  "1:1": "1:1 square",
  "16:9": "16:9 widescreen",
  "4:5": "4:5 portrait",
};

const CAPTION_LABELS: Record<CaptionStyle, string> = {
  karaoke: "Karaoke",
  gameplay: "Gameplay",
  minimal: "Minimal",
  bold: "Bold",
};

// Simple undo/redo hook
function useHistory(initial: TemplateState) {
  const [state, setStateRaw] = useState(initial);
  const historyRef = useRef<TemplateState[]>([initial]);
  const indexRef = useRef(0);

  const setState = useCallback((updater: TemplateState | ((prev: TemplateState) => TemplateState)) => {
    setStateRaw((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      // Truncate any redo history
      historyRef.current = historyRef.current.slice(0, indexRef.current + 1);
      historyRef.current.push(next);
      indexRef.current = historyRef.current.length - 1;
      return next;
    });
  }, []);

  const undo = useCallback(() => {
    if (indexRef.current > 0) {
      indexRef.current -= 1;
      setStateRaw(historyRef.current[indexRef.current]);
    }
  }, []);

  const redo = useCallback(() => {
    if (indexRef.current < historyRef.current.length - 1) {
      indexRef.current += 1;
      setStateRaw(historyRef.current[indexRef.current]);
    }
  }, []);

  const canUndo = indexRef.current > 0;
  const canRedo = indexRef.current < historyRef.current.length - 1;

  return { state, setState, undo, redo, canUndo, canRedo };
}

export const BrandEditor: React.FC<BrandEditorProps> = ({
  template,
  onSave,
  onReset,
}) => {
  const { state, setState, undo, redo, canUndo, canRedo } = useHistory(template);
  const [presetName, setPresetName] = useState(template.name);
  const [dirty, setDirty] = useState(false);
  const [openPanel, setOpenPanel] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const update = (patch: Partial<TemplateState>) => {
    setState((prev) => ({ ...prev, ...patch }));
    setDirty(true);
  };

  const updateAI = (key: keyof BrandTemplate["ai"], value: boolean) => {
    setState((prev) => ({
      ...prev,
      ai: { ...prev.ai, [key]: value },
    }));
    setDirty(true);
  };

  const handleSave = () => {
    onSave({ ...state, name: presetName });
    setDirty(false);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      update({ logoUrl: url });
    }
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
      }}
    >
      {/* Hidden logo file input */}
      <input
        ref={logoInputRef}
        type="file"
        accept="image/*"
        onChange={handleLogoUpload}
        style={{ display: "none" }}
      />

      {/* Top bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "12px 24px",
          borderBottom: "1px solid #2A2A2A",
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <h1
            style={{
              fontSize: 16,
              fontWeight: 700,
              color: "#FFFFFF",
              margin: 0,
              fontFamily: "'Montserrat', system-ui, sans-serif",
            }}
          >
            Brand template
          </h1>
          <span style={{ fontSize: 13, color: "#888" }}>
            Quickly setup your video template
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <select
            value={presetName}
            onChange={(e) => {
              setPresetName(e.target.value);
              setDirty(true);
            }}
            style={{
              padding: "8px 12px",
              fontSize: 13,
              background: "#222",
              color: "#FFFFFF",
              border: "1px solid #333",
              borderRadius: 8,
              cursor: "pointer",
            }}
          >
            <option value="Preset template 1">Preset template 1</option>
            <option value="Preset template 2">Preset template 2</option>
          </select>
          <div style={{ display: "flex", gap: 4 }}>
            <button
              onClick={undo}
              disabled={!canUndo}
              style={{
                width: 32,
                height: 32,
                borderRadius: 6,
                background: "#222",
                border: "1px solid #333",
                color: canUndo ? "#FFFFFF" : "#555",
                cursor: canUndo ? "pointer" : "not-allowed",
                fontSize: 14,
                opacity: canUndo ? 1 : 0.5,
              }}
              title="Undo"
            >
              ↩
            </button>
            <button
              onClick={redo}
              disabled={!canRedo}
              style={{
                width: 32,
                height: 32,
                borderRadius: 6,
                background: "#222",
                border: "1px solid #333",
                color: canRedo ? "#FFFFFF" : "#555",
                cursor: canRedo ? "pointer" : "not-allowed",
                fontSize: 14,
                opacity: canRedo ? 1 : 0.5,
              }}
              title="Redo"
            >
              ↪
            </button>
          </div>
          <button
            onClick={handleSave}
            style={{
              padding: "8px 20px",
              fontSize: 13,
              fontWeight: 600,
              background: dirty ? "#FFFFFF" : "#333",
              color: dirty ? "#000" : "#888",
              border: "none",
              borderRadius: 8,
              cursor: dirty ? "pointer" : "default",
              transition: "all 0.15s",
            }}
          >
            Save template
          </button>
        </div>
      </div>

      {/* Main body */}
      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        {/* Left settings panel */}
        <div
          style={{
            width: 300,
            borderRight: "1px solid #2A2A2A",
            overflow: "auto",
            flexShrink: 0,
          }}
        >
          <div style={{ padding: "20px 0" }}>
            <h2
              style={{
                fontSize: 18,
                fontWeight: 700,
                color: "#FFFFFF",
                padding: "0 16px 12px",
                margin: 0,
              }}
            >
              Setting
            </h2>

            {/* Style section */}
            <SectionHeader label="Style" />
            <SettingsRow
              icon="🖼️"
              label="Clip layout settings"
              value={ASPECT_LABELS[state.aspectRatio]}
              onClick={() =>
                setOpenPanel(openPanel === "layout" ? null : "layout")
              }
            />
            {openPanel === "layout" && (
              <InlinePanel
                title="Aspect Ratio"
                onClose={() => setOpenPanel(null)}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 6,
                  }}
                >
                  {ASPECT_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => {
                        update({ aspectRatio: opt.value });
                        setOpenPanel(null);
                      }}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "10px 12px",
                        background:
                          state.aspectRatio === opt.value ? "#2A2A2A" : "#222",
                        border:
                          state.aspectRatio === opt.value
                            ? "1px solid #C9A84C"
                            : "1px solid #333",
                        borderRadius: 8,
                        cursor: "pointer",
                        color: "#FFFFFF",
                        fontSize: 13,
                      }}
                    >
                      <span style={{ fontWeight: 600 }}>{opt.label}</span>
                      <span style={{ color: "#888", fontSize: 12 }}>
                        {opt.platforms}
                      </span>
                    </button>
                  ))}
                </div>
              </InlinePanel>
            )}

            <SettingsRow
              icon="💬"
              label="Caption"
              value={`${state.captionFont} · ${CAPTION_LABELS[state.captionStyle]}`}
              onClick={() =>
                setOpenPanel(openPanel === "caption" ? null : "caption")
              }
            />
            {openPanel === "caption" && (
              <InlinePanel
                title="Caption Settings"
                onClose={() => setOpenPanel(null)}
              >
                <div style={{ marginBottom: 12 }}>
                  <label
                    style={{
                      fontSize: 12,
                      color: "#888",
                      display: "block",
                      marginBottom: 6,
                    }}
                  >
                    Style
                  </label>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 6,
                    }}
                  >
                    {CAPTION_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => update({ captionStyle: opt.value })}
                        style={{
                          padding: "8px",
                          background:
                            state.captionStyle === opt.value
                              ? "#2A2A2A"
                              : "#222",
                          border:
                            state.captionStyle === opt.value
                              ? "1px solid #C9A84C"
                              : "1px solid #333",
                          borderRadius: 6,
                          cursor: "pointer",
                          color: "#FFFFFF",
                          fontSize: 12,
                          fontWeight: 600,
                        }}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label
                    style={{
                      fontSize: 12,
                      color: "#888",
                      display: "block",
                      marginBottom: 6,
                    }}
                  >
                    Font
                  </label>
                  <select
                    value={state.captionFont}
                    onChange={(e) => update({ captionFont: e.target.value })}
                    style={{
                      width: "100%",
                      padding: "8px 10px",
                      background: "#222",
                      color: "#FFFFFF",
                      border: "1px solid #333",
                      borderRadius: 6,
                      fontSize: 13,
                      cursor: "pointer",
                    }}
                  >
                    {FONT_OPTIONS.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>
              </InlinePanel>
            )}

            {/* Brand section */}
            <SectionHeader label="Brand" />
            <SettingsRow
              icon="🏷️"
              label="Overlay (logo, CTA)"
              onClick={() =>
                setOpenPanel(openPanel === "overlay" ? null : "overlay")
              }
            />
            {openPanel === "overlay" && (
              <InlinePanel
                title="Logo & Overlay"
                onClose={() => setOpenPanel(null)}
              >
                <button
                  onClick={() => logoInputRef.current?.click()}
                  style={{
                    width: "100%",
                    padding: "10px",
                    background: "#222",
                    border: "1px solid #333",
                    borderRadius: 8,
                    color: "#FFFFFF",
                    fontSize: 13,
                    cursor: "pointer",
                    marginBottom: 8,
                  }}
                >
                  {state.logoUrl ? "Change logo" : "Upload logo"}
                </button>
                {state.logoUrl && (
                  <button
                    onClick={() => update({ logoUrl: undefined })}
                    style={{
                      width: "100%",
                      padding: "10px",
                      background: "transparent",
                      border: "1px solid #555",
                      borderRadius: 8,
                      color: "#FF6B6B",
                      fontSize: 13,
                      cursor: "pointer",
                    }}
                  >
                    Remove logo
                  </button>
                )}
              </InlinePanel>
            )}

            <SettingsRow
              icon="🎬"
              label="Intro/outro"
              onClick={() =>
                setOpenPanel(openPanel === "intro" ? null : "intro")
              }
            />
            {openPanel === "intro" && (
              <InlinePanel
                title="Intro & Outro"
                onClose={() => setOpenPanel(null)}
              >
                <p style={{ fontSize: 13, color: "#888", margin: 0 }}>
                  Intro/outro clips will be automatically added to the beginning
                  and end of each rendered clip. Upload your intro/outro videos
                  after connecting Firebase Storage.
                </p>
                <button
                  disabled
                  style={{
                    width: "100%",
                    padding: "10px",
                    background: "#222",
                    border: "1px solid #333",
                    borderRadius: 8,
                    color: "#666",
                    fontSize: 13,
                    cursor: "not-allowed",
                    marginTop: 10,
                  }}
                >
                  Upload intro video (requires Firebase)
                </button>
              </InlinePanel>
            )}

            <SettingsRow
              icon="🎵"
              label="Music"
              onClick={() =>
                setOpenPanel(openPanel === "music" ? null : "music")
              }
            />
            {openPanel === "music" && (
              <InlinePanel
                title="Background Music"
                onClose={() => setOpenPanel(null)}
              >
                <p style={{ fontSize: 13, color: "#888", margin: 0 }}>
                  Add background music that plays behind your clips. Control
                  volume and fade in/out timing.
                </p>
                <button
                  disabled
                  style={{
                    width: "100%",
                    padding: "10px",
                    background: "#222",
                    border: "1px solid #333",
                    borderRadius: 8,
                    color: "#666",
                    fontSize: 13,
                    cursor: "not-allowed",
                    marginTop: 10,
                  }}
                >
                  Upload music file (requires Firebase)
                </button>
              </InlinePanel>
            )}

            {/* AI section */}
            <SectionHeader label="AI" />
            <SettingsRow
              icon="🗑️"
              label="Remove filler words"
              toggle={{
                checked: state.ai.removeFiller,
                onChange: (v) => updateAI("removeFiller", v),
              }}
            />
            <SettingsRow
              icon="⏸️"
              label="Remove pauses"
              toggle={{
                checked: state.ai.removePauses,
                onChange: (v) => updateAI("removePauses", v),
              }}
            />
            <SettingsRow
              icon="✏️"
              label="AI keywords highlighter"
              toggle={{
                checked: state.ai.keywordsHighlighter,
                onChange: (v) => updateAI("keywordsHighlighter", v),
              }}
            />
            <SettingsRow
              icon="😊"
              label="AI emojis"
              toggle={{
                checked: state.ai.emojis,
                onChange: (v) => updateAI("emojis", v),
              }}
            />
            <SettingsRow
              icon="🎞️"
              label="Auto generate stock B-Roll"
              toggle={{
                checked: state.ai.stockBRoll,
                onChange: (v) => updateAI("stockBRoll", v),
              }}
            />
            <SettingsRow
              icon="🔀"
              label="Auto transitions"
              toggle={{
                checked: state.ai.autoTransitions,
                onChange: (v) => updateAI("autoTransitions", v),
              }}
            />

            {/* Reset button at bottom */}
            <div style={{ padding: "20px 16px 0" }}>
              <button
                onClick={onReset}
                style={{
                  width: "100%",
                  padding: "10px",
                  background: "transparent",
                  border: "1px solid #333",
                  borderRadius: 8,
                  color: "#888",
                  fontSize: 13,
                  cursor: "pointer",
                }}
              >
                Re-run setup wizard
              </button>
            </div>
          </div>
        </div>

        {/* Right preview area */}
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#0F0F0F",
            padding: 40,
          }}
        >
          {/* 9:16 phone preview */}
          <div
            style={{
              width: 280,
              height: 500,
              borderRadius: 16,
              background: "#1A1A1A",
              border: "1px solid #2A2A2A",
              overflow: "hidden",
              position: "relative",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* Demo badge */}
            <div
              style={{
                position: "absolute",
                top: 12,
                left: 12,
                padding: "4px 10px",
                background: "rgba(0,0,0,0.6)",
                borderRadius: 6,
                fontSize: 11,
                fontWeight: 600,
                color: "#FFFFFF",
                zIndex: 2,
              }}
            >
              Demo
            </div>

            {/* Preview content area */}
            <div
              style={{
                flex: 1,
                background:
                  "linear-gradient(180deg, #2A2A2A 0%, #1A1A1A 50%, #0F0F0F 100%)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 16,
                padding: 24,
              }}
            >
              {/* Placeholder avatar */}
              <div
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 40,
                  background: "#333",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 32,
                }}
              >
                {playing ? "🔊" : "🎙️"}
              </div>
              <span
                style={{ fontSize: 12, color: "#666", textAlign: "center" }}
              >
                {playing
                  ? "Playing preview..."
                  : "Upload a podcast to see preview"}
              </span>
            </div>

            {/* Caption preview overlay */}
            <div
              style={{
                position: "absolute",
                bottom: 60,
                left: 0,
                right: 0,
                textAlign: "center",
                padding: "0 16px",
              }}
            >
              <span
                style={{
                  fontSize: state.captionStyle === "bold" ? 22 : 18,
                  fontWeight: 800,
                  color: "#FFFFFF",
                  textShadow: "0 2px 8px rgba(0,0,0,0.8)",
                  fontFamily:
                    state.captionFont === "Montserrat"
                      ? "'Montserrat', sans-serif"
                      : state.captionFont === "Inter"
                        ? "'Inter', sans-serif"
                        : `'${state.captionFont}', sans-serif`,
                  textDecoration:
                    state.captionStyle === "karaoke" ? "none" : "none",
                }}
              >
                {state.captionStyle === "karaoke" ? (
                  <>
                    SAMPLE{" "}
                    <span style={{ color: "#C9A84C" }}>CAPTION</span> TEXT
                  </>
                ) : state.captionStyle === "gameplay" ? (
                  <span style={{ fontSize: 20, textTransform: "uppercase" }}>
                    SAMPLE CAPTION
                  </span>
                ) : state.captionStyle === "minimal" ? (
                  <span
                    style={{ fontSize: 14, fontWeight: 400, opacity: 0.9 }}
                  >
                    Sample caption text
                  </span>
                ) : (
                  <span style={{ fontSize: 24 }}>
                    SAMPLE <span style={{ color: "#C9A84C" }}>CAPTION</span>
                  </span>
                )}
              </span>
            </div>

            {/* Logo preview */}
            {state.logoUrl && (
              <div
                style={{
                  position: "absolute",
                  top: 12,
                  right: 12,
                  zIndex: 2,
                }}
              >
                <img
                  src={state.logoUrl}
                  alt="Logo"
                  style={{
                    width: 40,
                    height: 40,
                    objectFit: "contain",
                  }}
                />
              </div>
            )}

            {/* Play button */}
            <div
              onClick={() => {
                setPlaying(!playing);
                if (!playing) {
                  // Auto-stop after 3 seconds (demo)
                  setTimeout(() => setPlaying(false), 3000);
                }
              }}
              style={{
                position: "absolute",
                bottom: 16,
                left: 16,
                width: 36,
                height: 36,
                borderRadius: 18,
                background: playing
                  ? "rgba(201,168,76,0.3)"
                  : "rgba(255,255,255,0.15)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                transition: "background 0.2s",
              }}
            >
              <span style={{ fontSize: 16, color: "#FFFFFF", marginLeft: playing ? 0 : 2 }}>
                {playing ? "⏸" : "▶"}
              </span>
            </div>

            {/* Aspect ratio label */}
            <div
              style={{
                position: "absolute",
                bottom: 16,
                right: 16,
                fontSize: 11,
                color: "#666",
                fontWeight: 600,
              }}
            >
              {state.aspectRatio}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
