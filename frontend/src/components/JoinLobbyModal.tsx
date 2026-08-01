interface JoinLobbyModalProps {
  joinCode: string;
  onJoinCodeChange: (code: string) => void;
  onCancel: () => void;
  onJoin: () => void;
}

export function JoinLobbyModal({
  joinCode,
  onJoinCodeChange,
  onCancel,
  onJoin,
}: JoinLobbyModalProps) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
      <div className="panel p-8 rounded-lg flex flex-col gap-4 items-center">
        <h2 className="text-text text-2xl font-display">Join Lobby</h2>
        <input
          value={joinCode}
          onChange={(e) => onJoinCodeChange(e.target.value)}
          placeholder="Lobby code"
          className="px-4 py-2 rounded border"
        />
        <div className="flex flex-row gap-3">
          <button onClick={onCancel} className="btn btn-secondary">
            Cancel
          </button>
          <button onClick={onJoin} className="btn btn-primary">
            Join
          </button>
        </div>
      </div>
    </div>
  );
}
