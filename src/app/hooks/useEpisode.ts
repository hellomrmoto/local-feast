import { useState, useEffect } from "react";
import { doc, onSnapshot, collection, query, orderBy } from "firebase/firestore";
import { db } from "../lib/firebase";
import type { Episode, Clip, TranscriptSegment } from "../lib/types";

export function useEpisode(episodeId: string | undefined) {
  const [episode, setEpisode] = useState<Episode | null>(null);
  const [clips, setClips] = useState<Clip[]>([]);
  const [transcript, setTranscript] = useState<TranscriptSegment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!episodeId) return;

    const unsubEpisode = onSnapshot(
      doc(db, "episodes", episodeId),
      (snap) => {
        if (snap.exists()) {
          setEpisode({ id: snap.id, ...snap.data() } as Episode);
        }
        setLoading(false);
      },
    );

    const unsubClips = onSnapshot(
      query(
        collection(db, "episodes", episodeId, "clips"),
        orderBy("rank", "asc"),
      ),
      (snap) => {
        setClips(
          snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Clip),
        );
      },
    );

    const unsubTranscript = onSnapshot(
      query(
        collection(db, "episodes", episodeId, "transcript"),
        orderBy("startMs", "asc"),
      ),
      (snap) => {
        setTranscript(
          snap.docs.map(
            (d) => ({ id: d.id, ...d.data() }) as TranscriptSegment,
          ),
        );
      },
    );

    return () => {
      unsubEpisode();
      unsubClips();
      unsubTranscript();
    };
  }, [episodeId]);

  return { episode, clips, transcript, loading };
}
