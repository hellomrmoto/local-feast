import React, { useState, useEffect } from "react";
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "../lib/firebase";
import { BrandSetupWizard } from "../components/BrandSetupWizard";
import { BrandEditor } from "../components/BrandEditor";
import type { BrandTemplate, AspectRatio, CaptionStyle } from "../lib/types";

const LOCAL_STORAGE_KEY = "clipforge_brand_template";

const DEFAULT_AI = {
  removeFiller: false,
  removePauses: false,
  keywordsHighlighter: true,
  emojis: true,
  stockBRoll: false,
  autoTransitions: false,
};

type TemplateData = Omit<BrandTemplate, "id" | "createdAt" | "updatedAt">;

/** Try to load from localStorage as fallback */
function loadLocalTemplate(): BrandTemplate | null {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveLocalTemplate(t: BrandTemplate) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(t));
  } catch {
    // ignore
  }
}

export const BrandingPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [showWizard, setShowWizard] = useState(false);
  const [template, setTemplate] = useState<BrandTemplate | null>(null);

  // Load existing templates: try Firestore first, then localStorage
  useEffect(() => {
    const loadTemplates = async () => {
      try {
        const timeout = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("Firestore timeout")), 3000)
        );
        const query = getDocs(collection(db, "brandTemplates"));
        const snapshot = await Promise.race([query, timeout]);
        if (snapshot.empty) {
          // Check localStorage fallback
          const local = loadLocalTemplate();
          if (local) {
            setTemplate(local);
          } else {
            setShowWizard(true);
          }
        } else {
          const data = snapshot.docs[0];
          const t = { id: data.id, ...data.data() } as BrandTemplate;
          setTemplate(t);
          saveLocalTemplate(t);
        }
      } catch {
        // Firestore unavailable — try localStorage
        const local = loadLocalTemplate();
        if (local) {
          setTemplate(local);
        } else {
          setShowWizard(true);
        }
      } finally {
        setLoading(false);
      }
    };
    loadTemplates();
  }, []);

  // Handle wizard completion — save locally first, then persist to Firestore in background
  const handleWizardComplete = async (data: {
    aspectRatio: AspectRatio;
    captionStyle: CaptionStyle;
    logoFile: File | null;
  }) => {
    // Build template locally
    const localId = `local_${Date.now()}`;
    let logoUrl: string | undefined;

    // If logo provided, create a local object URL for immediate preview
    if (data.logoFile) {
      logoUrl = URL.createObjectURL(data.logoFile);
    }

    const newTemplate: BrandTemplate = {
      id: localId,
      name: "Preset template 1",
      aspectRatio: data.aspectRatio,
      captionStyle: data.captionStyle,
      captionFont: "Montserrat",
      logoUrl,
      logoPosition: undefined,
      ai: DEFAULT_AI,
    } as unknown as BrandTemplate;

    // Show editor immediately
    setTemplate(newTemplate);
    saveLocalTemplate(newTemplate);
    setShowWizard(false);

    // Background: persist to Firestore
    try {
      if (data.logoFile) {
        const logoRef = ref(
          storage,
          `brand-logos/${Date.now()}_${data.logoFile.name}`
        );
        await uploadBytes(logoRef, data.logoFile);
        const firebaseLogoUrl = await getDownloadURL(logoRef);
        newTemplate.logoUrl = firebaseLogoUrl;
      }

      const docRef = await addDoc(collection(db, "brandTemplates"), {
        ...newTemplate,
        id: undefined,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const saved = { ...newTemplate, id: docRef.id };
      setTemplate(saved);
      saveLocalTemplate(saved);
    } catch (err) {
      console.warn("Firestore save failed (template saved locally):", err);
    }
  };

  // Handle editor save — local first, Firestore in background
  const handleEditorSave = async (data: TemplateData) => {
    if (!template) return;

    const updated = { ...template, ...data };
    setTemplate(updated);
    saveLocalTemplate(updated);

    // Background Firestore update
    if (!template.id.startsWith("local_")) {
      try {
        await updateDoc(doc(db, "brandTemplates", template.id), {
          ...data,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn("Firestore update failed (saved locally):", err);
      }
    }
  };

  // Handle reset (show wizard again)
  const handleReset = () => {
    setShowWizard(true);
  };

  if (loading) {
    return (
      <div
        style={{
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#888",
          fontSize: 14,
        }}
      >
        Loading brand templates...
      </div>
    );
  }

  // Show wizard overlay
  if (showWizard) {
    return (
      <div style={{ height: "100%", background: "#0F0F0F" }}>
        <BrandSetupWizard
          onComplete={handleWizardComplete}
          onClose={() => {
            if (template) {
              setShowWizard(false);
            }
          }}
        />
      </div>
    );
  }

  // Show editor
  if (template) {
    return (
      <div style={{ height: "100%" }}>
        <BrandEditor
          template={{
            name: template.name,
            aspectRatio: template.aspectRatio,
            captionStyle: template.captionStyle,
            captionFont: template.captionFont || "Montserrat",
            logoUrl: template.logoUrl,
            logoPosition: template.logoPosition,
            ai: template.ai || DEFAULT_AI,
          }}
          onSave={handleEditorSave}
          onReset={handleReset}
        />
      </div>
    );
  }

  return null;
};
