import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameState, Point, Direction } from '../types';
import { GRID_SIZE, CANVAS_SIZE, INITIAL_SPEED, MIN_SPEED, SPEED_INCREMENT } from '../constants';

const SnakeGame: React.FC<{ onScoreUpdate?: (score: number, high: number) => void }> = ({ onScoreUpdate }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<GameState>({
    snake: [{ x: 10, y: 10 }],
    food: { x: 15, y: 15 },
    direction: Direction.RIGHT,
    isGameOver: false,
    score: 0,
    highScore: parseInt(localStorage.getItem('snake-high-score') || '0'),
  });
  const [speed, setSpeed] = useState(INITIAL_SPEED);
  const directionRef = useRef<Direction>(Direction.RIGHT);

  const generateFood = useCallback((snake: Point[]): Point => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * (CANVAS_SIZE / GRID_SIZE)),
        y: Math.floor(Math.random() * (CANVAS_SIZE / GRID_SIZE)),
      };
      const isOnSnake = snake.some(segment => segment.x === newFood!.x && segment.y === newFood!.y);
      if (!isOnSnake) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setGameState({
      snake: [{ x: 10, y: 10 }],
      food: generateFood([{ x: 10, y: 10 }]),
      direction: Direction.RIGHT,
      isGameOver: false,
      score: 0,
      highScore: parseInt(localStorage.getItem('snake-high-score') || '0'),
    });
    directionRef.current = Direction.RIGHT;
    setSpeed(INITIAL_SPEED);
  };

  const moveSnake = useCallback(() => {
    setGameState(prev => {
      if (prev.isGameOver) return prev;

      const newSnake = [...prev.snake];
      const head = { ...newSnake[0] };
      const currentDirection = directionRef.current;

      switch (currentDirection) {
        case Direction.UP: head.y -= 1; break;
        case Direction.DOWN: head.y += 1; break;
        case Direction.LEFT: head.x -= 1; break;
        case Direction.RIGHT: head.x += 1; break;
      }

      // Check collision with walls
      if (
        head.x < 0 || 
        head.x >= CANVAS_SIZE / GRID_SIZE || 
        head.y < 0 || 
        head.y >= CANVAS_SIZE / GRID_SIZE
      ) {
        return { ...prev, isGameOver: true };
      }

      // Check collision with self
      if (newSnake.some(segment => segment.x === head.x && segment.y === head.y)) {
        return { ...prev, isGameOver: true };
      }

      newSnake.unshift(head);

      // Check if food eaten
      if (head.x === prev.food.x && head.y === prev.food.y) {
        const newScore = prev.score + 10;
        const newHighScore = Math.max(newScore, prev.highScore);
        if (newHighScore > prev.highScore) {
          localStorage.setItem('snake-high-score', newHighScore.toString());
        }
        
        onScoreUpdate?.(newScore, newHighScore);

        setSpeed(s => Math.max(MIN_SPEED, s - SPEED_INCREMENT));
        return {
          ...prev,
          snake: newSnake,
          food: generateFood(newSnake),
          score: newScore,
          highScore: newHighScore
        };
      } else {
        newSnake.pop();
      }

      return { ...prev, snake: newSnake };
    });
  }, [generateFood]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
          if (directionRef.current !== Direction.DOWN) directionRef.current = Direction.UP;
          break;
        case 'ArrowDown':
          if (directionRef.current !== Direction.UP) directionRef.current = Direction.DOWN;
          break;
        case 'ArrowLeft':
          if (directionRef.current !== Direction.RIGHT) directionRef.current = Direction.LEFT;
          break;
        case 'ArrowRight':
          if (directionRef.current !== Direction.LEFT) directionRef.current = Direction.RIGHT;
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (gameState.isGameOver) return;
    const interval = setInterval(moveSnake, speed);
    return () => clearInterval(interval);
  }, [moveSnake, speed, gameState.isGameOver]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Draw grid (subtle)
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= CANVAS_SIZE; i += GRID_SIZE) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, CANVAS_SIZE);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(CANVAS_SIZE, i);
      ctx.stroke();
    }

    // Draw snake
    gameState.snake.forEach((segment, index) => {
      ctx.fillStyle = index === 0 ? '#10b981' : `rgba(16, 185, 129, ${0.8 - (index * 0.05)})`;
      ctx.shadowBlur = index === 0 ? 15 : 0;
      ctx.shadowColor = '#10b981';
      ctx.fillRect(
        segment.x * GRID_SIZE + 1,
        segment.y * GRID_SIZE + 1,
        GRID_SIZE - 2,
        GRID_SIZE - 2
      );
    });

    // Draw food
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#d946ef';
    ctx.fillStyle = '#d946ef';
    ctx.beginPath();
    ctx.arc(
      gameState.food.x * GRID_SIZE + GRID_SIZE / 2,
      gameState.food.y * GRID_SIZE + GRID_SIZE / 2,
      GRID_SIZE / 3,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.shadowBlur = 0;
  }, [gameState]);

  return (
    <div className="flex flex-col items-center justify-center p-8 w-full max-w-2xl">
      <div className="absolute top-8 left-8 text-fuchsia-500 font-mono text-[10px] opacity-40 leading-relaxed uppercase">
        SYSTEM_ACTIVE: [TRUE]<br />
        INPUT_LISTENING...<br />
        SPEED_VAR: {Math.round(INITIAL_SPEED / speed * 100) / 100}X
      </div>

      <div className="relative group p-1.5 border-2 border-emerald-500/20 rounded-xl shadow-[0_0_50px_rgba(16,185,129,0.05)] bg-slate-900/60 backdrop-blur-md">
        <div className="absolute -inset-2 bg-emerald-500/5 rounded-2xl blur-2xl -z-10 animate-pulse"></div>
        <canvas
          ref={canvasRef}
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          className="relative block bg-slate-950 border border-emerald-500/10 rounded-sm cursor-none"
          id="game-canvas"
        />
        
        {gameState.isGameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/90 backdrop-blur-sm transition-all duration-500 rounded-sm">
            <h2 className="text-4xl font-black uppercase tracking-tighter text-emerald-400 mb-6 drop-shadow-[0_0_15px_rgba(52,211,153,0.5)]">System Override</h2>
            <button
              onClick={resetGame}
              className="px-10 py-3 bg-fuchsia-600 text-white font-bold uppercase tracking-widest text-xs rounded shadow-[0_0_20px_rgba(192,38,211,0.4)] hover:bg-fuchsia-500 transition-all duration-300 transform active:scale-95"
              id="restart-button"
            >
              Reset Terminal
            </button>
          </div>
        )}
      </div>
      
      <div className="mt-8 flex gap-6 text-[10px] font-mono uppercase tracking-[0.2em] text-slate-500">
        <span className="flex items-center gap-2">
          <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded text-slate-300">ARROWS</kbd> MOVE
        </span>
        <span className="flex items-center gap-2">
          <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded text-slate-300">R</kbd> RESET
        </span>
      </div>
    </div>
  );
};

export default SnakeGame;
