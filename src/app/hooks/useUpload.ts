import { useState } from "react";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { storage, db } from "../lib/firebase";
import type { EpisodeStatus } from "../lib/types";

export function useUpload() {
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [episodeId, setEpisodeId] = useState<string | null>(null);

  async function upload(file: File, title: string) {
    setUploading(true);
    setError(null);
    setProgress(0);

    try {
      // 1. Create Firestore document first
      const docRef = await addDoc(collection(db, "episodes"), {
        title,
        status: "uploaded" as EpisodeStatus,
        originalFileUrl: "",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setEpisodeId(docRef.id);

      // 2. Upload to Firebase Storage
      const storageRef = ref(
        storage,
        `uploads/${docRef.id}/original${getExtension(file.name)}`,
      );
      const uploadTask = uploadBytesResumable(storageRef, file);

      await new Promise<void>((resolve, reject) => {
        uploadTask.on(
          "state_changed",
          (snapshot) => {
            const pct = Math.round(
              (snapshot.bytesTransferred / snapshot.totalBytes) * 100,
            );
            setProgress(pct);
          },
          (err) => reject(err),
          async () => {
            const url = await getDownloadURL(uploadTask.snapshot.ref);
            // 3. Update doc with the download URL
            const { updateDoc, doc } = await import("firebase/firestore");
            await updateDoc(doc(db, "episodes", docRef.id), {
              originalFileUrl: url,
              updatedAt: serverTimestamp(),
            });
            resolve();
          },
        );
      });

      setUploading(false);
      return docRef.id;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Upload failed";
      setError(message);
      setUploading(false);
      return null;
    }
  }

  return { upload, progress, uploading, error, episodeId };
}

function getExtension(filename: string): string {
  const idx = filename.lastIndexOf(".");
  return idx >= 0 ? filename.slice(idx) : "";
}
