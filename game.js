const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('high-score');
const levelEl = document.getElementById('level');
const gameOverOverlay = document.getElementById('game-over-overlay');
const finalScoreEl = document.getElementById('final-score');
const finalHighScoreEl = document.getElementById('final-high-score');
const newRecordEl = document.getElementById('new-record');
const restartBtn = document.getElementById('restart-btn');
const pauseOverlay = document.getElementById('pause-overlay');

const GRID_SIZE = 20;
const TILE_SIZE = 20;
const BASE_SPEED = 150;
const MIN_SPEED = 30;

let snake = [
  { x: 10, y: 10 },
  { x: 11, y: 10 },
  { x: 12, y: 10 }
];
let food = { x: 15, y: 8 };
let direction = 'RIGHT';
let nextDirection = 'RIGHT';
let score = 0;
let level = 1;
let highScore = 0;
let running = false;
let paused = false;
let gameOver = false;
let foodsEaten = 0;
let gameLoopId = null;

function init() {
  highScore = parseInt(localStorage.getItem('snakeHighScore')) || 0;
  highScoreEl.textContent = highScore;
  resetGame();
  startGame();
}

function resetGame() {
  snake = [
    { x: 10, y: 10 },
    { x: 11, y: 10 },
    { x: 12, y: 10 }
  ];
  direction = 'RIGHT';
  nextDirection = 'RIGHT';
  score = 0;
  level = 1;
  foodsEaten = 0;
  gameOver = false;
  paused = false;
  running = true;
  
  scoreEl.textContent = score;
  levelEl.textContent = level;
  gameOverOverlay.classList.add('hidden');
  pauseOverlay.classList.add('hidden');
  
  generateFood();
}

function startGame() {
  if (gameLoopId) clearTimeout(gameLoopId);
  gameLoop();
}

function getSpeed() {
  const speed = BASE_SPEED * Math.pow(0.85, level - 1);
  return Math.max(speed, MIN_SPEED);
}

function generateFood() {
  let valid = false;
  while (!valid) {
    const x = Math.floor(Math.random() * GRID_SIZE);
    const y = Math.floor(Math.random() * GRID_SIZE);
    
    valid = true;
    for (let segment of snake) {
      if (segment.x === x && segment.y === y) {
        valid = false;
        break;
      }
    }
    
    if (valid) {
      food = { x, y };
    }
  }
}

function gameLoop() {
  if (!running || gameOver) return;
  
  if (paused) {
    gameLoopId = setTimeout(gameLoop, 100);
    return;
  }
  
  direction = nextDirection;
  
  const head = snake[snake.length - 1];
  let newHead = { x: head.x, y: head.y };
  
  switch (direction) {
    case 'UP': newHead.y--; break;
    case 'DOWN': newHead.y++; break;
    case 'LEFT': newHead.x--; break;
    case 'RIGHT': newHead.x++; break;
  }
  
  // 撞墙检测
  if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
    endGame();
    return;
  }
  
  // 撞自身检测
  for (let segment of snake) {
    if (newHead.x === segment.x && newHead.y === segment.y) {
      endGame();
      return;
    }
  }
  
  snake.push(newHead);
  
  // 吃到食物
  if (newHead.x === food.x && newHead.y === food.y) {
    score += 10;
    foodsEaten++;
    scoreEl.textContent = score;
    
    if (foodsEaten % 5 === 0) {
      level++;
      levelEl.textContent = level;
    }
    
    generateFood();
  } else {
    snake.shift();
  }
  
  draw();
  
  gameLoopId = setTimeout(gameLoop, getSpeed());
}

function endGame() {
  gameOver = true;
  running = false;
  
  if (score > highScore) {
    highScore = score;
    localStorage.setItem('snakeHighScore', highScore);
    highScoreEl.textContent = highScore;
    newRecordEl.classList.remove('hidden');
  } else {
    newRecordEl.classList.add('hidden');
  }
  
  finalScoreEl.textContent = score;
  finalHighScoreEl.textContent = highScore;
  gameOverOverlay.classList.remove('hidden');
}

function draw() {
  // 背景
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // 网格线
  ctx.strokeStyle = '#16213e';
  ctx.lineWidth = 1;
  for (let i = 0; i <= GRID_SIZE; i++) {
    ctx.beginPath();
    ctx.moveTo(i * TILE_SIZE, 0);
    ctx.lineTo(i * TILE_SIZE, canvas.height);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(0, i * TILE_SIZE);
    ctx.lineTo(canvas.width, i * TILE_SIZE);
    ctx.stroke();
  }
  
  // 食物
  ctx.fillStyle = '#ff4444';
  ctx.fillRect(food.x * TILE_SIZE + 2, food.y * TILE_SIZE + 2, TILE_SIZE - 4, TILE_SIZE - 4);
  
  // 蛇身
  for (let i = 0; i < snake.length - 1; i++) {
    ctx.fillStyle = '#00cc6a';
    ctx.fillRect(snake[i].x * TILE_SIZE + 1, snake[i].y * TILE_SIZE + 1, TILE_SIZE - 2, TILE_SIZE - 2);
  }
  
  // 蛇头
  const head = snake[snake.length - 1];
  ctx.fillStyle = '#00ff88';
  ctx.fillRect(head.x * TILE_SIZE + 1, head.y * TILE_SIZE + 1, TILE_SIZE - 2, TILE_SIZE - 2);
}

document.addEventListener('keydown', (e) => {
  if (gameOver) {
    if (e.key === 'r' || e.key === 'R') {
      resetGame();
      startGame();
    }
    return;
  }
  
  switch (e.key) {
    case 'ArrowUp':
      e.preventDefault();
      if (nextDirection !== 'DOWN') nextDirection = 'UP';
      break;
    case 'ArrowDown':
      e.preventDefault();
      if (nextDirection !== 'UP') nextDirection = 'DOWN';
      break;
    case 'ArrowLeft':
      e.preventDefault();
      if (nextDirection !== 'RIGHT') nextDirection = 'LEFT';
      break;
    case 'ArrowRight':
      e.preventDefault();
      if (nextDirection !== 'LEFT') nextDirection = 'RIGHT';
      break;
    case ' ':
      e.preventDefault();
      if (running && !gameOver) {
        paused = !paused;
        if (paused) {
          pauseOverlay.classList.remove('hidden');
        } else {
          pauseOverlay.classList.add('hidden');
        }
      }
      break;
    case 'r':
    case 'R':
      resetGame();
      startGame();
      break;
  }
});

restartBtn.addEventListener('click', () => {
  resetGame();
  startGame();
});

init();