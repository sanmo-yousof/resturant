import { useCallback, useEffect, useRef, useState } from 'react';

export type FrameDrawable = ImageBitmap | HTMLImageElement;

interface UseFrameSequenceOptions {
  basePath: string;
  totalFrames: number;
  stride?: number;
  concurrency?: number;
}

export function formatFrameUrl(basePath: string, indexZeroBased: number): string {
  const num = String(indexZeroBased + 1).padStart(5, '0');
  return `${basePath}/frame_${num}.jpg`;
}

export function getDrawableSize(drawable: FrameDrawable): { width: number; height: number } {
  if ('naturalWidth' in drawable) {
    return { width: drawable.naturalWidth, height: drawable.naturalHeight };
  }
  return { width: drawable.width, height: drawable.height };
}

export function useFrameSequence({
  basePath,
  totalFrames,
  stride = 6,
  concurrency = 8,
}: UseFrameSequenceOptions) {
  const framesRef = useRef<(FrameDrawable | null)[]>(new Array(totalFrames).fill(null));
  const [loadedCount, setLoadedCount] = useState(0);
  const [firstFrameReady, setFirstFrameReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    framesRef.current = new Array(totalFrames).fill(null);
    const loadedSet = new Set<number>();
    const canCreateBitmap = typeof createImageBitmap === 'function';

    // Load frame 0 first, then coarse stride keyframes, then remaining frames in order
    const queue: number[] = [0];
    for (let i = stride; i < totalFrames; i += stride) {
      queue.push(i);
    }
    for (let i = 1; i < totalFrames; i++) {
      if (!queue.includes(i)) queue.push(i);
    }

    let cursor = 0;

    const recordFrame = (frameIdx: number, drawable: FrameDrawable) => {
      if (cancelled) {
        if ('close' in drawable && typeof drawable.close === 'function') {
          drawable.close();
        }
        return;
      }
      framesRef.current[frameIdx] = drawable;
      if (!loadedSet.has(frameIdx)) {
        loadedSet.add(frameIdx);
        // Batch state updates every 6 frames or on completion to avoid main-thread churn
        if (loadedSet.size === 1 || loadedSet.size % 6 === 0 || loadedSet.size === totalFrames) {
          setLoadedCount(loadedSet.size);
        }
      }
      if (frameIdx === 0) {
        setFirstFrameReady(true);
      }
    };

    const loadViaImg = (frameIdx: number, url: string): Promise<void> =>
      new Promise((resolve) => {
        if (cancelled) return resolve();
        const img = new Image();
        img.decoding = 'async';
        img.src = url;
        const done = () => {
          recordFrame(frameIdx, img);
          resolve();
        };
        img.onload = () => {
          if (typeof img.decode === 'function') {
            img.decode().then(done).catch(done);
          } else {
            done();
          }
        };
        img.onerror = () => resolve();
      });

    const loadSingle = async (frameIdx: number): Promise<void> => {
      if (cancelled) return;
      const url = formatFrameUrl(basePath, frameIdx);
      if (canCreateBitmap) {
        try {
          const res = await fetch(url);
          if (!res.ok) return;
          const blob = await res.blob();
          const bitmap = await createImageBitmap(blob);
          recordFrame(frameIdx, bitmap);
          return;
        } catch {
          // Fallback to Image element
        }
      }
      await loadViaImg(frameIdx, url);
    };

    const runWorker = async () => {
      while (!cancelled && cursor < queue.length) {
        const nextIdx = queue[cursor++];
        await loadSingle(nextIdx);
      }
    };

    loadSingle(0).then(() => {
      if (cancelled) return;
      for (let w = 0; w < concurrency; w++) {
        void runWorker();
      }
    });

    return () => {
      cancelled = true;
      for (const item of framesRef.current) {
        if (item && 'close' in item && typeof item.close === 'function') {
          item.close();
        }
      }
    };
  }, [basePath, totalFrames, stride, concurrency]);

  const getNearestFrame = useCallback(
    (targetIdx: number): FrameDrawable | null => {
      const clamped = Math.max(0, Math.min(totalFrames - 1, targetIdx));
      const exact = framesRef.current[clamped];
      if (exact) return exact;

      for (let offset = 1; offset < totalFrames; offset++) {
        const prev = clamped - offset;
        if (prev >= 0 && framesRef.current[prev]) return framesRef.current[prev];
        const next = clamped + offset;
        if (next < totalFrames && framesRef.current[next]) return framesRef.current[next];
      }
      return null;
    },
    [totalFrames],
  );

  const getFramePair = useCallback(
    (floatIdx: number, wrap = false): { a: FrameDrawable | null; b: FrameDrawable | null; blend: number } => {
      const idxA = wrap
        ? ((Math.floor(floatIdx) % totalFrames) + totalFrames) % totalFrames
        : Math.max(0, Math.min(totalFrames - 1, Math.floor(floatIdx)));
      const idxB = wrap
        ? (idxA + 1) % totalFrames
        : Math.min(totalFrames - 1, idxA + 1);
      const frac = floatIdx - Math.floor(floatIdx);
      return {
        a: getNearestFrame(idxA),
        b: idxA === idxB ? null : getNearestFrame(idxB),
        blend: Math.max(0, Math.min(1, frac)),
      };
    },
    [getNearestFrame, totalFrames],
  );

  return {
    getNearestFrame,
    getFramePair,
    loadedCount,
    totalFrames,
    firstFrameReady,
    readyRatio: loadedCount / totalFrames,
  };
}
