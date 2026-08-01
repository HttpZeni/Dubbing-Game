from fastapi import FastAPI, WebSocket, WebSocketDisconnect, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from enum import Enum, auto
from pydantic import BaseModel
from faster_whisper import WhisperModel

import random, string
import subprocess
import os

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)
UPLOAD_DIR = "tmp_clips"

app.mount("/clips", StaticFiles(directory=UPLOAD_DIR), name="clips")
model = WhisperModel("base", device="cpu", compute_type="int8")

class Clip:
    def __init__(self, player_uuid: str, filename: str, key: str, path: str):
        self.player_uuid = player_uuid
        self.filename = filename
        self.key = key
        self.path = path
        self.audio_path: str = ""

    def to_dict(self):
        return {"player_uuid": self.player_uuid, "filename": self.filename, "key": self.key}

class Player(BaseModel):
    uuid: str
    name: str

class LobbyState(Enum):
    WAITING = auto()
    PROCESSING = auto()
    DUBBING = auto()
    REVEAL = auto()

class Lobby:
    def __init__(self, id: str, players: list[Player], clips: list[any]):
        self.id: str = id
        self.host: Player | None = None
        self.connections: dict[str, "WebSocket"] = {}
        self.players: list[Player] = players
        self.clips: list[Clip] = clips 
        self.state: LobbyState = LobbyState.WAITING

lobbies: dict[str, Lobby] = {}

@app.post("/upload-clip/{lobby_id}/{player_uuid}")
async def upload_clip(lobby_id: str, player_uuid: str, file: UploadFile = File(...)):
    lobby_path = os.path.join(UPLOAD_DIR, lobby_id)
    os.makedirs(lobby_path, exist_ok=True)

    file_key = f"{file.filename}{player_uuid}"

    try:
        for clip in lobbies[lobby_id].clips:
                if clip.key == file_key:
                    print(clip.key)
                    return
    except KeyError:
        # TODO: ERROR CODE
        return

    file_path = os.path.join(lobby_path, f"{file_key}")
    contents = await file.read()
    with open(file_path, "wb") as clipFile:
        clipFile.write(contents)

    clip = Clip(player_uuid, f"{file.filename}", f"{file_key}", file_path)
    lobbies[lobby_id].clips.append(clip)
    await broadcast(lobbies[lobby_id], {
        "type": "clips_update",
        "clips": [clip.to_dict() for clip in lobbies[lobby_id].clips]
    })

    return {"status": "ok", "clip": clip.to_dict()}

@app.post("/create-lobby")
def create_lobby():
    code = "".join(random.choices(string.ascii_uppercase, k=4))
    lobbies[code] = Lobby(id=code, players=[], clips=[])
    print(f"code > {code}")
    return {"lobby_id": code}

# Connect player via code to server
@app.websocket("/ws/{lobby_id}/{player_uuid}")
async def lobby_ws(websocket: WebSocket, lobby_id: str, player_uuid: str):
    if lobby_id not in lobbies:
        # Lobby code doesn't exist
        await websocket.close(code=4004)
        return
    for player in lobbies[lobby_id].players:
        if player.uuid == player_uuid:
            # Error code...
            return
    await websocket.accept()
    lobby = lobbies[lobby_id]
    lobby.connections[player_uuid] = websocket

    try:
        data = await websocket.receive_json()
    except Exception: 
        # TODO: ERROR CODE
        lobby.connections.pop(player_uuid, None)
        return
    
    name = data["name"]
    lobby.players.append(Player(uuid=player_uuid, name=name))
    if lobby.host is None: lobby.host = lobby.players[0]
    await broadcast(
        lobby, {
            "type": "players_update",
            "players": [{"uuid": p.uuid, "name": p.name} for p in lobby.players]
        }
    )

    try:
        while True:
            data = await websocket.receive_json()
    except WebSocketDisconnect:
        # TODO: ERROR CODE
        lobby.connections.pop(player_uuid, None)
        lobby.players = [p for p in lobby.players if p.uuid != player_uuid]
        await broadcast(lobby, {
            "type": "players_update",
            "players": [{"uuid": p.uuid, "name": p.name} for p in lobby.players]
        })

@app.post("/disconnect/{lobby_id}/{player_uuid}")
async def remove_player(lobby_id: str, player_uuid: str):
    if lobby_id not in lobbies:
        return
    lobby = lobbies[lobby_id]
    ws = lobby.connections.get(player_uuid)
    if ws is not None:
        await ws.close()

@app.get("/get-host/{lobby_id}")
def get_host(lobby_id: str) -> Player | None:
    return lobbies[lobby_id].host

@app.get("/get-random-clip/{lobby_id}")
def get_random_clip(lobby_id: str):
    try:
        clip_arr = lobbies[lobby_id].clips
        return clip_arr[random.randint(0, len(clip_arr) - 1)]
    except Exception:
        # TODO: ERROR CODE
        return

@app.post("/clipify/{lobby_id}/{clip_key}")
def clipify(lobby_id: str, clip_key: str):
    try:
        for clip in lobbies[lobby_id].clips:
            if clip.key == clip_key:
                extract_audio(clip)
                segments, info = model.transcribe(clip.audio_path)
                result = []
                for segment in segments:
                    result.append({"start": segment.start, "end": segment.end, "text": segment.text})
                return {"language": info.language, "segments": merge_short_segments(result)}
    except Exception:
        return

def merge_short_segments(segments, min_duration=1.0):
    merged = []
    for seg in segments:
        seg_duration = seg["end"] - seg["start"]
        if merged:
            prev_duration = merged[-1]["end"] - merged[-1]["start"]
            if prev_duration < min_duration or seg_duration < min_duration:
                merged[-1]["end"] = seg["end"]
                merged[-1]["text"] += " " + seg["text"]
                continue
        merged.append(seg)
    return merged

async def broadcast(lobby: Lobby, message: dict):
    for ws in lobby.connections.values():
        await ws.send_json(message)

def get_player(lobby_id: str, player_uuid: str) -> Player | None:
    for player in lobbies[lobby_id].players:
        if player.uuid == player_uuid: 
            return player
    return None

def extract_audio(clip: Clip):
    try:
        audio_path = os.path.splitext(clip.path)[0] + ".wav"
        subprocess.run([
            "ffmpeg", "-i", clip.path,
            "-vn",
            "-acodec", "pcm_s16le",
            "-ar", "16000",
            audio_path
        ])
        clip.audio_path = audio_path
    except Exception:
        return None