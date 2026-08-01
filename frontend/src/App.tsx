import { useEffect, useState } from "react";
import { LandingScreen } from "./components/LandingScreen";
import { JoinLobbyModal } from "./components/JoinLobbyModal";
import { LobbyScreen } from "./components/LobbyScreen";
import { ClipPreviewModal } from "./components/ClipPreviewModal";
import { useLobbySocket } from "./hooks/useLobbySocket";
import { createLobby, disconnectFromLobby, uploadClip } from "./lib/api";
import { useIsGameStarted } from "./hooks/useIsGameStarted";
import Game from "./components/Game";
import type { Clip } from "./types";

function App() {
  const [lobby, setLobby] = useState<string>("");
  const [selectedClip, setSelectedClip] = useState<Clip | null>(null);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [joinCode, setJoinCode] = useState("");
  const isGameStarted = useIsGameStarted();
  const [playerName, setPlayerName] = useState<string>(
    localStorage.getItem("userName") ?? "Username"
  );

  const { players, clips, joinedLobby, connect, reset } = useLobbySocket();

  useEffect(() => {
    const uuid = localStorage.getItem("playerUuid");
    if (uuid == null || uuid === "") {
      localStorage.setItem("playerUuid", crypto.randomUUID());
    }
  }, []);

  const playerUuid = () => localStorage.getItem("playerUuid") ?? "";

  const handleCreateLobby = async () => {
    const data = await createLobby();
    console.log("Lobby id: " + data.lobby_id)
    setLobby(data.lobby_id);
    connect(data.lobby_id, playerUuid(), playerName);
  };

  const handleJoinLobby = () => {
    setLobby(joinCode);
    connect(joinCode, playerUuid(), playerName);
    setShowJoinModal(false);
  };

  const handleLeave = async () => {
    await disconnectFromLobby(lobby, playerUuid());
    reset();
  };

  const handleUploadFiles = (files: FileList) => {
    for (let i = 0; i < files.length; i++) {
      uploadClip(files[i], lobby, playerUuid());
    }
  };

  return (
    <div className="w-screen h-screen bg-bg flex flex-col">
      {!joinedLobby ? (
        <LandingScreen
          playerName={playerName}
          onPlayerNameChange={setPlayerName}
          onCreateLobby={handleCreateLobby}
          onOpenJoinModal={() => setShowJoinModal(true)}
        />
      ) : !isGameStarted ? (
        <LobbyScreen
          lobbyId={lobby}
          players={players}
          clips={clips}
          onSelectClip={setSelectedClip}
          onUploadFiles={handleUploadFiles}
          onLeave={handleLeave}
        />
      ) : (
            <Game lobbyId={lobby}/>
      )}

      {showJoinModal && (
        <JoinLobbyModal
          joinCode={joinCode}
          onJoinCodeChange={setJoinCode}
          onCancel={() => setShowJoinModal(false)}
          onJoin={handleJoinLobby}
        />
      )}

      {selectedClip !== null && (
        <ClipPreviewModal
          clip={selectedClip}
          lobbyId={lobby}
          onClose={() => setSelectedClip(null)}
        />
      )}
    </div>
  );
}

export default App;
