import { useRef, useState } from "react";
import { WS_BASE } from "../lib/api";
import type { Clip, Player } from "../types";

export function useLobbySocket() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [clips, setClips] = useState<Clip[]>([]);
  const [joinedLobby, setJoinedLobby] = useState<boolean>(false);

  const socketRef = useRef<WebSocket | null>(null);

  function connect(lobbyCode: string, playerUuid: string, playerName: string) {
    const socket = new WebSocket(`${WS_BASE}/ws/${lobbyCode}/${playerUuid}`);
    socketRef.current = socket;

    socket.onopen = () => {
      socket.send(JSON.stringify({ name: playerName }));
      setJoinedLobby(true);
    };

    socket.onmessage = (e) => {
      const data = JSON.parse(e.data);
      switch (data.type) {
        case "players_update": {
          setPlayers(data.players);
          break;
        }
        case "clips_update": {
          setClips(data.clips);
          break;
        }
      }
    };

    localStorage.setItem("userName", playerName?.length > 0 ? playerName : "Username");
  }

  function reset() {
    setJoinedLobby(false);
    setPlayers([]);
    setClips([]);
    socketRef.current = null;
  }

  return { players, clips, joinedLobby, connect, reset };
}
