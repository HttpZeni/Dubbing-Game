interface LandingScreenProps {
  playerName: string;
  onPlayerNameChange: (name: string) => void;
  onCreateLobby: () => void;
  onOpenJoinModal: () => void;
}

export function LandingScreen({
  playerName,
  onPlayerNameChange,
  onCreateLobby,
  onOpenJoinModal,
}: LandingScreenProps) {
  return (
    <>
      <div className="w-full h-1/3 flex flex-row gap-5 items-start justify-center p-4">
        <input
          value={playerName}
          onChange={(e) => onPlayerNameChange(e.target.value)}
          type="text"
          className="outline-none bg-transparent border border-transparent p-2 rounded-lg
            hover:border-gold text-text font-mono font-semibold text-center w-44 duration-300 transition-all"
        />
      </div>
      <div className="w-full h-1/3 flex flex-col gap-8 items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <h1 className="text-text text-7xl font-display">Sync Party Game</h1>
        </div>

        <div className="film-divider w-64" />

        <div className="flex flex-row gap-8 items-center justify-center">
          <button onClick={onCreateLobby} className="btn btn-primary">
            Create Lobby
          </button>
          <button onClick={onOpenJoinModal} className="btn btn-secondary">
            Join Lobby
          </button>
        </div>
      </div>
      <div className="w-full h-1/3 flex flex-row gap-5 items-center justify-center" />
    </>
  );
}
