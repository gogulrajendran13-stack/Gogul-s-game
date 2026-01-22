
import React, { useRef, useEffect, useCallback } from 'react';
import { GameState, GAME_CONSTANTS, SnakeSegment, Obstacle, Collectible } from '../types.ts';

interface GameCanvasProps {
  gameState: GameState;
  setGameState: React.Dispatch<React.SetStateAction<GameState>>;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ gameState, setGameState }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number | undefined>(undefined);
  const mousePos = useRef({ x: 0, y: 0 });

  const update = useCallback(() => {
    if (gameState.isPaused || gameState.isGameOver) return;

    setGameState(prev => {
      const { snake, obstacles, collectibles, speed, distance } = prev;
      
      const head = snake[0];
      const targetY = mousePos.current.y;
      const dy = targetY - head.y;
      const newHeadY = head.y + dy * 0.15;
      
      const newSnake: SnakeSegment[] = [{
        x: head.x,
        y: newHeadY,
        angle: Math.atan2(dy, 20)
      }];

      for (let i = 1; i < snake.length; i++) {
        const prevSeg = newSnake[i - 1];
        const currentSeg = snake[i];
        
        const dx = prevSeg.x - (currentSeg.x - speed);
        const dy = prevSeg.y - currentSeg.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist > GAME_CONSTANTS.SNAKE_SPACING) {
          const angle = Math.atan2(dy, dx);
          newSnake.push({
            x: prevSeg.x - Math.cos(angle) * GAME_CONSTANTS.SNAKE_SPACING,
            y: prevSeg.y - Math.sin(angle) * GAME_CONSTANTS.SNAKE_SPACING,
            angle
          });
        } else {
          newSnake.push({ ...currentSeg, x: currentSeg.x - speed });
        }
      }

      const updatedObstacles = obstacles
        .map(o => ({ ...o, x: o.x - speed }))
        .filter(o => o.x > -100);
      
      const updatedCollectibles = collectibles
        .map(c => ({ ...c, x: c.x - speed }))
        .filter(c => c.x > -100);

      if (Math.random() < 0.02) {
        updatedObstacles.push({
          id: Math.random().toString(),
          x: window.innerWidth + 100,
          y: Math.random() * (window.innerHeight - 200) + 100,
          width: 40,
          height: 150,
          type: 'WALL'
        });
      }
      if (Math.random() < 0.03) {
        updatedCollectibles.push({
          id: Math.random().toString(),
          x: window.innerWidth + 100,
          y: Math.random() * (window.innerHeight - 200) + 100,
          value: 1,
          type: 'GROWTH'
        });
      }

      let collision = false;
      const headPos = newSnake[0];
      
      updatedObstacles.forEach(o => {
        if (headPos.x > o.x && headPos.x < o.x + o.width &&
            headPos.y > o.y && headPos.y < o.y + o.height) {
          collision = true;
        }
      });

      let scoreGain = 0;
      let shouldGrow = false;
      const filteredCollectibles = updatedCollectibles.filter(c => {
        const dist = Math.sqrt((headPos.x - c.x) ** 2 + (headPos.y - c.y) ** 2);
        if (dist < 30) {
          scoreGain += 10;
          shouldGrow = true;
          return false;
        }
        return true;
      });

      if (shouldGrow) {
        const tail = newSnake[newSnake.length - 1];
        newSnake.push({ ...tail, x: tail.x - 10 });
      }

      const newSpeed = Math.min(GAME_CONSTANTS.MAX_SPEED, speed + 0.001);

      return {
        ...prev,
        snake: newSnake,
        obstacles: updatedObstacles,
        collectibles: filteredCollectibles,
        score: prev.score + scoreGain,
        distance: distance + speed,
        speed: newSpeed,
        isGameOver: collision
      };
    });

    requestRef.current = requestAnimationFrame(update);
  }, [gameState.isPaused, gameState.isGameOver, setGameState]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(update);
    return () => { if (requestRef.current) cancelAnimationFrame(requestRef.current); };
  }, [update]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mousePos.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        const y = (window.innerHeight / 5) * i;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      gameState.collectibles.forEach(c => {
        ctx.fillStyle = '#4ade80';
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#4ade80';
        ctx.beginPath();
        ctx.arc(c.x, c.y, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      gameState.obstacles.forEach(o => {
        ctx.fillStyle = '#ef4444';
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#ef4444';
        ctx.fillRect(o.x, o.y, o.width, o.height);
        ctx.shadowBlur = 0;
      });

      gameState.snake.forEach((seg, i) => {
        const size = Math.max(6, 15 - (i * 0.2));
        const alpha = Math.max(0.3, 1 - (i / gameState.snake.length));
        
        ctx.save();
        ctx.translate(seg.x, seg.y);
        ctx.rotate(seg.angle);
        
        ctx.fillStyle = `rgba(56, 189, 248, ${alpha})`;
        ctx.shadowBlur = i === 0 ? 20 : 5;
        ctx.shadowColor = '#38bdf8';
        
        ctx.beginPath();
        if (i === 0) { 
          ctx.ellipse(0, 0, size * 1.5, size, 0, 0, Math.PI * 2);
          ctx.fillStyle = 'white';
          ctx.beginPath();
          ctx.arc(5, -4, 2, 0, Math.PI * 2);
          ctx.arc(5, 4, 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.arc(0, 0, size, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.restore();
      });

      requestAnimationFrame(draw);
    };

    const drawId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(drawId);
  }, [gameState]);

  return <canvas ref={canvasRef} width={window.innerWidth} height={window.innerHeight} className="bg-[#0f172a]" />;
};

export default GameCanvas;
