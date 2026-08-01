import type { Player } from "../types";

interface PlayerListPanelProps {
  players: Player[];
}

export function PlayerListPanel({ players }: PlayerListPanelProps) {
  return (
    <div className="h-full min-h-0 flex flex-col gap-3 pt-2">
      <div className="flex items-center justify-between">
        <h2 className="text-text-faint font-body text-sm font-semibold uppercase tracking-wide">
          Players
        </h2>
        <span className="text-text-faint font-mono text-xs">{players.length}</span>
      </div>

      <div className="flex-1 min-h-0 flex flex-col gap-2 overflow-y-auto pr-1">
        {players.map((player) => (
          <div
            key={player.uuid}
            className="bg-bg-inset border border-bg-elevated rounded-panel h-10 px-4 flex items-center justify-start shrink-0"
          >
            <h3 className="text-gold font-mono text-sm tracking-wider truncate">
              {player.name}
            </h3>
          </div>
        ))}
      </div>
    </div>
  );
}