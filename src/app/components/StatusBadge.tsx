import type { EpisodeStatus } from "../lib/types";

const STATUS_CONFIG: Record<
  EpisodeStatus,
  { label: string; bg: string; color: string }
> = {
  uploaded:         { label: "Uploaded",         bg: "#1A2840", color: "#60A5FA" },
  extracting_audio: { label: "Extracting Audio", bg: "#2A1F0A", color: "#C9A84C" },
  transcribing:     { label: "Transcribing",     bg: "#2A1F0A", color: "#C9A84C" },
  transcribed:      { label: "Transcribed",      bg: "#2A1F0A", color: "#E8D5A3" },
  analyzing:        { label: "Analyzing",        bg: "#1A1F2A", color: "#A78BFA" },
  done:             { label: "Done ✓",           bg: "#0A2A18", color: "#34D399" },
  error:            { label: "Error",            bg: "#2A0A0A", color: "#F87171" },
};

export const StatusBadge: React.FC<{ status: EpisodeStatus }> = ({
  status,
}) => {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.error;
  return (
    <span
      style={{
        display: "inline-block",
        padding: "4px 12px",
        fontSize: 12,
        fontWeight: 600,
        borderRadius: 9999,
        background: config.bg,
        color: config.color,
        textTransform: "capitalize",
        letterSpacing: "0.02em",
        border: `1px solid ${config.color}33`,
      }}
    >
      {config.label}
    </span>
  );
};
