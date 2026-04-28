export type Point = {
  x: number;
  y: number;
};

export type GameState = {
  snake: Point[];
  food: Point;
  direction: Direction;
  isGameOver: boolean;
  score: number;
  highScore: number;
};

export enum Direction {
  UP = 'UP',
  DOWN = 'DOWN',
  LEFT = 'LEFT',
  RIGHT = 'RIGHT',
}

export type Track = {
  id: string;
  title: string;
  artist: string;
  url: string;
  cover: string;
};

export type PlayerState = {
  currentTrackIndex: number;
  isPlaying: boolean;
  progress: number;
};
