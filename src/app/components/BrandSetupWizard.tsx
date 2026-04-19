import React, { useState, useRef } from "react";
import type { AspectRatio, CaptionStyle } from "../lib/types";


interface BrandSetupWizardProps {
  onComplete: (data: {
    aspectRatio: AspectRatio;
    captionStyle: CaptionStyle;
    logoFile: File | null;
  }) => void;
  onClose: () => void;
}

const ASPECT_RATIOS: {
  value: AspectRatio;
  icon: string;
  platforms: string;
}[] = [
  { value: "9:16", icon: "📱", platforms: "TikTok, Shorts, Reels" },
  { value: "1:1", icon: "⬜", platforms: "LinkedIn, Facebook, Instagram" },
  { value: "16:9", icon: "🖥️", platforms: "YouTube, Vimeo" },
  { value: "4:5", icon: "📋", platforms: "Instagram" },
];

const CAPTION_STYLES: { value: CaptionStyle; label: string; preview: string }[] = [
  { value: "karaoke", label: "Karaoke", preview: "Word-by-word highlight" },
  { value: "gameplay", label: "Gameplay", preview: "Bold centered text" },
  { value: "minimal", label: "Minimal", preview: "Clean subtle captions" },
  { value: "bold", label: "Bold", preview: "Large dramatic text" },
];

export const BrandSetupWizard: React.FC<BrandSetupWizardProps> = ({
  onComplete,
  onClose,
}) => {
  const [step, setStep] = useState(1);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("9:16");
  const [captionStyle, setCaptionStyle] = useState<CaptionStyle>("karaoke");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [customFont, setCustomFont] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fontInputRef = useRef<HTMLInputElement>(null);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      const reader = new FileReader();
      reader.onload = () => setLogoPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    onComplete({ aspectRatio, captionStyle, logoFile });
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.85)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
    >
      <div
        style={{
          width: 520,
          background: "#1A1A1A",
          borderRadius: 16,
          padding: "40px 36px 28px",
          position: "relative",
        }}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: 16,
            right: 16,
            background: "none",
            border: "none",
            color: "#888",
            fontSize: 22,
            cursor: "pointer",
            lineHeight: 1,
          }}
        >
          ✕
        </button>

        {/* Header */}
        <h2
          style={{
            fontSize: 22,
            fontWeight: 700,
            color: "#FFFFFF",
            margin: 0,
            fontFamily: "'Montserrat', system-ui, sans-serif",
          }}
        >
          Set up your first brand template
        </h2>
        <p
          style={{
            fontSize: 15,
            margin: "8px 0 28px",
            lineHeight: 1.4,
          }}
        >
          to increase{" "}
          <span style={{ color: "#C9A84C" }}>brand exposure</span> by 60%
        </p>

        {/* Step content */}
        {step === 1 && (
          <div>
            <h3
              style={{
                fontSize: 15,
                fontWeight: 600,
                color: "#FFFFFF",
                margin: "0 0 16px",
              }}
            >
              1. Pick your aspect ratio
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {ASPECT_RATIOS.map((ar) => (
                <button
                  key={ar.value}
                  onClick={() => setAspectRatio(ar.value)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "14px 18px",
                    background:
                      aspectRatio === ar.value ? "#2A2A2A" : "#222222",
                    border:
                      aspectRatio === ar.value
                        ? "1px solid #C9A84C"
                        : "1px solid #333",
                    borderRadius: 10,
                    cursor: "pointer",
                    transition: "all 0.15s",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                    }}
                  >
                    <span style={{ fontSize: 18 }}>{ar.icon}</span>
                    <span
                      style={{
                        fontSize: 15,
                        fontWeight: 600,
                        color: "#FFFFFF",
                      }}
                    >
                      {ar.value}
                    </span>
                  </div>
                  <span style={{ fontSize: 13, color: "#999" }}>
                    {ar.platforms}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <h3
              style={{
                fontSize: 15,
                fontWeight: 600,
                color: "#FFFFFF",
                margin: "0 0 16px",
              }}
            >
              2. Choose an animated caption style
            </h3>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 12,
              }}
            >
              {CAPTION_STYLES.map((cs) => (
                <button
                  key={cs.value}
                  onClick={() => setCaptionStyle(cs.value)}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    padding: "20px 12px",
                    background:
                      captionStyle === cs.value ? "#2A2A2A" : "#222222",
                    border:
                      captionStyle === cs.value
                        ? "1px solid #C9A84C"
                        : "1px solid #333",
                    borderRadius: 12,
                    cursor: "pointer",
                    transition: "all 0.15s",
                    gap: 10,
                  }}
                >
                  <div
                    style={{
                      width: 120,
                      height: 160,
                      borderRadius: 8,
                      background: "#111",
                      display: "flex",
                      alignItems: "flex-end",
                      justifyContent: "center",
                      paddingBottom: 12,
                      fontSize: 11,
                      color: "#C9A84C",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: 1,
                    }}
                  >
                    {cs.preview}
                  </div>
                  <span
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      color: "#FFFFFF",
                    }}
                  >
                    {cs.label}
                  </span>
                </button>
              ))}
            </div>
            <input
              ref={fontInputRef}
              type="file"
              accept=".ttf,.otf,.woff,.woff2"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setCustomFont(file.name);
                  // Load the font into the browser
                  const url = URL.createObjectURL(file);
                  const fontFace = new FontFace("CustomUploadedFont", `url(${url})`);
                  fontFace.load().then((loaded) => {
                    document.fonts.add(loaded);
                  });
                }
              }}
              style={{ display: "none" }}
            />
            <p
              onClick={() => fontInputRef.current?.click()}
              style={{
                fontSize: 13,
                color: "#888",
                marginTop: 16,
                cursor: "pointer",
              }}
            >
              {customFont
                ? `Custom font: ${customFont} ✓`
                : "Upload custom font ↗"}
            </p>
          </div>
        )}

        {step === 3 && (
          <div>
            <h3
              style={{
                fontSize: 15,
                fontWeight: 600,
                color: "#FFFFFF",
                margin: "0 0 16px",
              }}
            >
              3. Add your logo (optional)
            </h3>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleLogoChange}
              style={{ display: "none" }}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              style={{
                width: "100%",
                padding: "14px",
                background: "#222222",
                border: "1px solid #333",
                borderRadius: 10,
                color: "#FFFFFF",
                fontSize: 14,
                fontWeight: 500,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
            >
              <span>📂</span> Choose file
            </button>

            {/* Logo preview area */}
            <div
              style={{
                marginTop: 20,
                width: "100%",
                height: 200,
                background: "#111",
                borderRadius: 10,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: "1px dashed #333",
              }}
            >
              {logoPreview ? (
                <img
                  src={logoPreview}
                  alt="Logo preview"
                  style={{
                    maxWidth: 140,
                    maxHeight: 140,
                    objectFit: "contain",
                    border: "1px dashed #C9A84C",
                    padding: 8,
                  }}
                />
              ) : (
                <div
                  style={{
                    padding: "12px 24px",
                    border: "1px dashed #555",
                    borderRadius: 4,
                    fontSize: 14,
                    fontWeight: 700,
                    color: "#888",
                    letterSpacing: 1,
                  }}
                >
                  YOUR LOGO
                </div>
              )}
            </div>
          </div>
        )}

        {/* Progress bar */}
        <div
          style={{
            display: "flex",
            gap: 6,
            marginTop: 28,
            marginBottom: 20,
          }}
        >
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              style={{
                flex: 1,
                height: 3,
                borderRadius: 2,
                background: s <= step ? "#FFFFFF" : "#333",
                transition: "background 0.2s",
              }}
            />
          ))}
        </div>

        {/* Navigation */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          {step > 1 ? (
            <button
              onClick={() => setStep(step - 1)}
              style={{
                background: "none",
                border: "none",
                color: "#FFFFFF",
                fontSize: 14,
                fontWeight: 600,
                cursor: "pointer",
                padding: "8px 0",
              }}
            >
              Back
            </button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <button
              onClick={() => setStep(step + 1)}
              style={{
                padding: "10px 28px",
                background: "#FFFFFF",
                color: "#000",
                border: "none",
                borderRadius: 8,
                fontSize: 14,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Next
            </button>
          ) : (
            <button
              onClick={handleSave}
              style={{
                padding: "10px 28px",
                background: "#FFFFFF",
                color: "#000",
                border: "none",
                borderRadius: 8,
                fontSize: 14,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              save my templates
            </button>
          )}
        </div>

        {/* Social icons at bottom */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: 20,
            marginTop: 20,
            fontSize: 22,
            color: "#FFFFFF",
          }}
        >
          <span title="TikTok">♪</span>
          <span title="Snapchat">👻</span>
          <span title="Instagram">📷</span>
          <span title="LinkedIn">in</span>
          <span title="Facebook">f</span>
        </div>
      </div>
    </div>
  );
};
