import type { Clip, Player } from "../types";
import { PlayerListPanel } from "./PlayerListPanel";
import { ClipListPanel } from "./ClipListPanel";
import { LobbyCodePanel } from "./LobbyCodePanel";
import { useIsHost } from "../hooks/useIsHost";
import { setIsGameStarted } from "../hooks/useIsGameStarted";

interface LobbyScreenProps {
  lobbyId: string;
  players: Player[];
  clips: Clip[];
  onSelectClip: (clip: Clip) => void;
  onUploadFiles: (files: FileList) => void;
  onLeave: () => void;
}

export function LobbyScreen({
  lobbyId,
  players,
  clips,
  onSelectClip,
  onUploadFiles,
  onLeave,
}: LobbyScreenProps) {

  const isHost = useIsHost(lobbyId);

  return (
    <div className="w-full h-full flex items-center justify-center">
      <div className="w-full max-w-3xl h-full max-h-160 flex flex-col gap-6 panel p-8">
        <LobbyCodePanel lobbyCode={lobbyId} onLeave={onLeave} />

        <div className="film-divider w-full" />

        <div className="flex-1 min-h-0 grid grid-cols-2 gap-6">
          <PlayerListPanel players={players} />
          <ClipListPanel clips={clips} onSelectClip={onSelectClip} onUploadFiles={onUploadFiles} lobbyId={lobbyId} />
        </div>

        {
          isHost ? (
            <button onClick={() => setIsGameStarted(true)} className="btn btn-primary w-full h-12 font-mono tracking-wider">
              Start Game
            </button>
          ) : (
            <p className="w-full flex items-center justify-center text-text-muted font-mono font-semibold">Wait for the host to start the game!</p>
          )
        }

      </div>
    </div>
  );
}
