export interface Clip {
  player_uuid: string;
  filename: string;
  key: string;
}

export interface Player {
  uuid: string;
  name: string;
}

export interface Segment{
  start: number;
  end: number;
  text: string;
}