import type { Timestamp } from "firebase/firestore";

export type EpisodeStatus =
  | "uploaded"
  | "extracting_audio"
  | "transcribing"
  | "transcribed"
  | "analyzing"
  | "done"
  | "error";

export interface Episode {
  id: string;
  title: string;
  status: EpisodeStatus;
  originalFileUrl: string;
  durationMs?: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  errorMessage?: string;
}

export interface TranscriptWord {
  text: string;
  startMs: number;
  endMs: number;
  confidence: number;
}

export interface TranscriptSegment {
  id: string;
  text: string;
  startMs: number;
  endMs: number;
  speaker?: string;
  confidence: number;
  words: TranscriptWord[];
}

export interface Clip {
  id: string;
  rank: number;
  title: string;
  reason: string;
  startMs: number;
  endMs: number;
  transcript: string;
  words: TranscriptWord[];
  speakers?: string[];
  tags?: string[];
  renderStatus: "pending" | "rendering" | "rendered" | "error";
  renderedUrl?: string;
}

export type AspectRatio = "9:16" | "1:1" | "16:9" | "4:5";
export type CaptionStyle = "karaoke" | "gameplay" | "minimal" | "bold";

export interface BrandTemplate {
  id: string;
  name: string;
  aspectRatio: AspectRatio;
  captionStyle: CaptionStyle;
  captionFont: string;
  logoUrl?: string;
  logoPosition?: { x: number; y: number };
  ai: {
    removeFiller: boolean;
    removePauses: boolean;
    keywordsHighlighter: boolean;
    emojis: boolean;
    stockBRoll: boolean;
    autoTransitions: boolean;
  };
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
