
export interface Point {
  x: number;
  y: number;
}

export interface SnakeSegment extends Point {
  angle: number;
}

export interface Obstacle {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'WALL' | 'GATE' | 'SPIKE';
}

export interface Collectible extends Point {
  id: string;
  value: number;
  type: 'GROWTH' | 'POWERUP';
}

export interface GameState {
  snake: SnakeSegment[];
  obstacles: Obstacle[];
  collectibles: Collectible[];
  score: number;
  distance: number;
  speed: number;
  isPaused: boolean;
  isGameOver: boolean;
  highScore: number;
}

export const GAME_CONSTANTS = {
  INITIAL_SPEED: 5,
  MAX_SPEED: 15,
  SNAKE_SPACING: 15,
  INITIAL_LENGTH: 10,
  TRACK_WIDTH: 600
};
