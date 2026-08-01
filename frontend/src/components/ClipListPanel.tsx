import { useRef } from "react";
import type { Clip } from "../types";
import { useIsHost } from "../hooks/useIsHost";

interface ClipListPanelProps {
  clips: Clip[];
  onSelectClip: (clip: Clip) => void;
  onUploadFiles: (files: FileList) => void;
  lobbyId: string;
}

export function ClipListPanel({ clips, onSelectClip, onUploadFiles, lobbyId }: ClipListPanelProps) {
  const isHost = useIsHost(lobbyId);
  const uploadClipsRef = useRef<HTMLInputElement>(null);

  const handleUploadClipsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files === null) return;
    onUploadFiles(e.target.files);
  };

  return (
    <div className="h-full min-h-0 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <h2 className="text-text-faint font-body text-sm font-semibold uppercase tracking-wide">
          Clips
        </h2>
        <input
          type="file"
          ref={uploadClipsRef}
          onChange={handleUploadClipsChange}
          style={{ display: "none" }}
          accept="video/*"
          multiple
        />
        {
          isHost && (
            <button
              onClick={() => uploadClipsRef.current?.click()}
              className="text-xs h-8 flex items-center justify-center px-3 btn btn-secondary font-mono">
              Upload
            </button>
          )
        }
      </div>

      <div className="flex-1 min-h-0 flex flex-col gap-2 overflow-y-auto pr-1">
        {clips?.map((clip) => (
          <div
            onClick={() => onSelectClip(clip)}
            key={clip.key}
            className="bg-bg-inset border border-bg-elevated rounded-panel h-10 px-4 flex items-center justify-start shrink-0 cursor-pointer hover:border-gold transition-colors"
          >
            <h3 className="text-gold font-mono text-sm tracking-wider truncate">
              {clip.filename}
            </h3>
          </div>
        ))}
      </div>
    </div>
  );
}