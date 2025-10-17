import { useState, useEffect, useRef, useCallback } from 'react';

const GRID_SIZE = 20;
const CELL_SIZE = 25;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 1, y: 0 };
const GAME_SPEED = 150;

export default function SnakeGame() {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState({ x: 15, y: 15 });
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const directionRef = useRef(direction);

  const generateFood = useCallback((currentSnake) => {
    let newFood;
    do {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      };
    } while (currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setFood({ x: 15, y: 15 });
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    setGameOver(false);
    setScore(0);
    setIsPaused(false);
  };

  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  useEffect(() => {
    const handleKeyPress = (e) => {
      if (gameOver) return;

      if (e.key === ' ') {
        e.preventDefault();
        setIsPaused(prev => !prev);
        return;
      }

      const currentDir = directionRef.current;

      switch (e.key) {
        case 'ArrowUp':
          if (currentDir.y === 0) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
          if (currentDir.y === 0) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
          if (currentDir.x === 0) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
          if (currentDir.x === 0) setDirection({ x: 1, y: 0 });
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [gameOver]);

  useEffect(() => {
    if (gameOver || isPaused) return;

    const gameLoop = setInterval(() => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const newHead = {
          x: head.x + directionRef.current.x,
          y: head.y + directionRef.current.y
        };

        // Check wall collision
        if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
          setGameOver(true);
          return prevSnake;
        }

        // Check self collision
        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore(prev => prev + 10);
          setFood(generateFood(newSnake));
          return newSnake;
        }

        // Remove tail if no food eaten
        newSnake.pop();
        return newSnake;
      });
    }, GAME_SPEED);

    return () => clearInterval(gameLoop);
  }, [gameOver, isPaused, food, generateFood]);

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Snake Game</h1>
      <div style={styles.scoreBoard}>
        <div style={styles.score}>Score: {score}</div>
        {isPaused && <div style={styles.paused}>PAUSED</div>}
      </div>
      <div style={styles.gameBoard}>
        {Array.from({ length: GRID_SIZE }).map((_, y) =>
          Array.from({ length: GRID_SIZE }).map((_, x) => {
            const isSnake = snake.some(segment => segment.x === x && segment.y === y);
            const isHead = snake[0].x === x && snake[0].y === y;
            const isFood = food.x === x && food.y === y;

            return (
              <div
                key={`${x}-${y}`}
                style={{
                  ...styles.cell,
                  backgroundColor: isSnake ? (isHead ? '#2ecc71' : '#27ae60') : isFood ? '#e74c3c' : '#ecf0f1'
                }}
              />
            );
          })
        )}
        {gameOver && (
          <div style={styles.gameOverOverlay}>
            <div style={styles.gameOverText}>Game Over!</div>
            <div style={styles.finalScore}>Final Score: {score}</div>
            <button style={styles.button} onClick={resetGame}>
              Play Again
            </button>
          </div>
        )}
      </div>
      <div style={styles.controls}>
        <div style={styles.instruction}>Use arrow keys to move</div>
        <div style={styles.instruction}>Press SPACE to pause</div>
        <button style={styles.button} onClick={resetGame}>
          Restart
        </button>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    backgroundColor: '#2c3e50',
    fontFamily: 'Arial, sans-serif',
    padding: '20px'
  },
  title: {
    color: '#ecf0f1',
    fontSize: '48px',
    marginBottom: '20px',
    textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
  },
  scoreBoard: {
    display: 'flex',
    gap: '20px',
    marginBottom: '20px'
  },
  score: {
    color: '#ecf0f1',
    fontSize: '24px',
    fontWeight: 'bold'
  },
  paused: {
    color: '#f39c12',
    fontSize: '24px',
    fontWeight: 'bold',
    animation: 'blink 1s infinite'
  },
  gameBoard: {
    display: 'grid',
    gridTemplateColumns: `repeat(${GRID_SIZE}, ${CELL_SIZE}px)`,
    gap: '1px',
    backgroundColor: '#34495e',
    padding: '10px',
    borderRadius: '10px',
    position: 'relative',
    boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
  },
  cell: {
    width: `${CELL_SIZE}px`,
    height: `${CELL_SIZE}px`,
    borderRadius: '2px',
    transition: 'background-color 0.1s'
  },
  gameOverOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.8)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '10px'
  },
  gameOverText: {
    color: '#e74c3c',
    fontSize: '48px',
    fontWeight: 'bold',
    marginBottom: '20px'
  },
  finalScore: {
    color: '#ecf0f1',
    fontSize: '24px',
    marginBottom: '30px'
  },
  controls: {
    marginTop: '30px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '10px'
  },
  instruction: {
    color: '#bdc3c7',
    fontSize: '16px'
  },
  button: {
    backgroundColor: '#3498db',
    color: 'white',
    border: 'none',
    padding: '12px 30px',
    fontSize: '18px',
    borderRadius: '5px',
    cursor: 'pointer',
    marginTop: '10px',
    transition: 'background-color 0.3s',
    fontWeight: 'bold'
  }
};
