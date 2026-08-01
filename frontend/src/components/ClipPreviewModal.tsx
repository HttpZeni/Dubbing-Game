import { useRef } from "react";
import type { Clip } from "../types";
import { clipUrl } from "../lib/api";

interface ClipPreviewModalProps {
  clip: Clip;
  lobbyId: string;
  onClose: () => void;
}

export function ClipPreviewModal({ clip, lobbyId, onClose }: ClipPreviewModalProps) {
  const clipRef = useRef<HTMLVideoElement>(null);

  return (
    <div className="w-full h-full absolute bg-black/50 flex items-center justify-center p-4">
      <div className="flex flex-col gap-4 p-4 w-4xl h-140 bg-bg-elevated border border-bg-inset rounded-lg">
        <div className="w-full h-10 flex flex-row items-center justify-between">
          <p className="text-text font-mono font-semibold">{clip.filename}</p>
          <button onClick={onClose} className="btn btn-primary flex items-center justify-center">
            X
          </button>
        </div>
        <video
          onClick={() => clipRef.current?.play()}
          ref={clipRef}
          src={clipUrl(lobbyId, clip.key)}
          className="w-full h-full border border-gold rounded-lg"
        />
      </div>
    </div>
  );
}
