export const API_BASE = "http://localhost:8000";
export const WS_BASE = "ws://localhost:8000";

export async function createLobby(): Promise<{ lobby_id: string }> {
  let data = null;
  while (data === null){
    const res = await fetch(`${API_BASE}/create-lobby`, {
      method: "POST",
    });
    data = await res.json();
  }
  console.log(data.lobby_id);
  return data;
}

export async function disconnectFromLobby(lobbyId: string, playerUuid: string) {
  await fetch(`${API_BASE}/disconnect/${lobbyId}/${playerUuid}`, {
    method: "POST",
  });
}

export async function uploadClip(file: File, lobbyId: string, playerUuid: string) {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE}/upload-clip/${lobbyId}/${playerUuid}`, {
    method: "POST",
    body: formData,
  });

  const data = await res.json();
  console.log(data);
  return data;
}

export function clipUrl(lobbyId: string, clipKey: string) {
  return `${API_BASE}/clips/${lobbyId}/${clipKey}`;
}
