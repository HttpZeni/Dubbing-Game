import { useState } from "react";

interface LobbyCodePanelProps {
  lobbyCode: string;
  onLeave: () => void;
}

export function LobbyCodePanel({ lobbyCode, onLeave }: LobbyCodePanelProps) {
  const [showCode, setShowCode] = useState(false);

  const handleClick = () => {
    if (!showCode) {
      setShowCode(true);
    } else {
      navigator.clipboard.writeText(lobbyCode);
    }
  };

  return (
    <div className="w-full flex items-center justify-between">
      <div
        onMouseEnter={handleClick}
        className="group font-mono font-semibold w-28 h-11 rounded-panel border border-bg-elevated flex items-center justify-center cursor-pointer transition-all hover:bg-bg-inset active:scale-95 relative">
        <p className="text-text-faint font-mono font-semibold tracking-wider group-hover:opacity-0 active:bg-transparent transition-all">
          Code
        </p>
        {showCode && (
          <p className="absolute text-text-muted font-mono font-semibold opacity-0 group-hover:opacity-100 active:bg-transparent transition-all">
            COPY
          </p>
        )}
      </div>

      <button
        onClick={onLeave}
        className="btn btn-secondary h-11 px-4 font-mono text-sm"
      >
        Leave Lobby
      </button>
    </div>
  );
}