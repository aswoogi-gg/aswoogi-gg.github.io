(() => {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#site-nav');
  const year = document.querySelector('#year');

  if (year) year.textContent = new Date().getFullYear();
  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
  });

  nav.addEventListener('click', (event) => {
    if (event.target.matches('a')) {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });
})();
(() => {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#site-nav');
  const year = document.querySelector('#year');
  const board = document.querySelector('#game-board');
  const startButton = document.querySelector('#start-game');
  const pauseButton = document.querySelector('#pause-game');
  const restartButton = document.querySelector('#restart-game');
  const scoreElement = document.querySelector('#score');
  const highScoreElement = document.querySelector('#high-score');
  const statusElement = document.querySelector('#game-status');
  const ctx = board ? board.getContext('2d') : null;
  const gridSize = 20;
  const cellSize = board ? board.width / gridSize : 20;
  const directions = {
    up: { x: 0, y: -1 }, down: { x: 0, y: 1 },
    left: { x: -1, y: 0 }, right: { x: 1, y: 0 }
  };
  let snake = [];
  let food = { x: 10, y: 10 };
  let direction = directions.right;
  let queuedDirection = direction;
  let timer = null;
  let score = 0;
  let running = false;
  let paused = false;
  let highScore = readHighScore();

  if (year) year.textContent = new Date().getFullYear();
  if (highScoreElement) highScoreElement.textContent = highScore;

  function readHighScore() {
    try { return Number.parseInt(localStorage.getItem('aswoogi-snake-best') || '0', 10) || 0; }
    catch { return 0; }
  }

  function writeHighScore() {
    if (score <= highScore) return;
    highScore = score;
    if (highScoreElement) highScoreElement.textContent = highScore;
    try { localStorage.setItem('aswoogi-snake-best', String(highScore)); } catch { /* storage is optional */ }
  }

  function setStatus(message) { if (statusElement) statusElement.textContent = message; }

  function resetGame() {
    snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
    direction = directions.right;
    queuedDirection = direction;
    score = 0;
    if (scoreElement) scoreElement.textContent = score;
    placeFood();
    draw();
  }

  function placeFood() {
    do {
      food = { x: Math.floor(Math.random() * gridSize), y: Math.floor(Math.random() * gridSize) };
    } while (snake.some(segment => segment.x === food.x && segment.y === food.y));
  }

  function draw() {
    if (!ctx) return;
    ctx.fillStyle = '#06100b';
    ctx.fillRect(0, 0, board.width, board.height);
    ctx.strokeStyle = 'rgba(69, 240, 138, .06)';
    for (let i = 1; i < gridSize; i += 1) {
      ctx.beginPath(); ctx.moveTo(i * cellSize, 0); ctx.lineTo(i * cellSize, board.height); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * cellSize); ctx.lineTo(board.width, i * cellSize); ctx.stroke();
    }
    ctx.fillStyle = '#ffda66';
    ctx.fillRect(food.x * cellSize + 3, food.y * cellSize + 3, cellSize - 6, cellSize - 6);
    snake.forEach((segment, index) => {
      ctx.fillStyle = index === 0 ? '#b4ffca' : '#45f08a';
      ctx.fillRect(segment.x * cellSize + 2, segment.y * cellSize + 2, cellSize - 4, cellSize - 4);
    });
  }

  function tick() {
    direction = queuedDirection;
    const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };
    const ateFood = head.x === food.x && head.y === food.y;
    const bodyToCheck = ateFood ? snake : snake.slice(0, -1);
    const hitWall = head.x < 0 || head.x >= gridSize || head.y < 0 || head.y >= gridSize;
    const hitSelf = bodyToCheck.some(segment => segment.x === head.x && segment.y === head.y);
    if (hitWall || hitSelf) { gameOver(); return; }
    snake.unshift(head);
    if (ateFood) {
      score += 1;
      if (scoreElement) scoreElement.textContent = score;
      placeFood();
    } else snake.pop();
    draw();
  }

  function startGame() {
    if (running && !paused) return;
    if (!running) resetGame();
    running = true;
    paused = false;
    if (timer === null) timer = setInterval(tick, 130);
    if (pauseButton) pauseButton.disabled = false;
    if (startButton) startButton.textContent = '진행 중';
    setStatus('게임 진행 중');
  }

  function pauseGame() {
    if (!running) return;
    paused = !paused;
    if (paused) {
      clearInterval(timer); timer = null;
      if (pauseButton) pauseButton.textContent = '계속하기';
      setStatus('일시정지됨');
    } else {
      timer = setInterval(tick, 130);
      if (pauseButton) pauseButton.textContent = '일시정지';
      setStatus('게임 진행 중');
    }
  }

  function gameOver() {
    clearInterval(timer); timer = null; running = false; paused = false;
    writeHighScore();
    if (pauseButton) pauseButton.disabled = true;
    if (pauseButton) pauseButton.textContent = '일시정지';
    if (startButton) startButton.textContent = '시작';
    setStatus(`게임 오버 · 점수 ${score}`);
  }

  function restartGame() {
    clearInterval(timer); timer = null; running = false; paused = false;
    if (pauseButton) pauseButton.disabled = true;
    if (pauseButton) pauseButton.textContent = '일시정지';
    if (startButton) startButton.textContent = '시작';
    resetGame();
    setStatus('재시작할 준비가 되었습니다.');
  }

  function setDirection(next) {
    const candidate = directions[next];
    if (!candidate) return;
    if (candidate.x + direction.x === 0 && candidate.y + direction.y === 0) return;
    queuedDirection = candidate;
  }

  function handleKeydown(event) {
    const keyMap = { ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down', ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right' };
    if (event.key === 'p' || event.key === 'P') { event.preventDefault(); pauseGame(); return; }
    if (keyMap[event.key]) { event.preventDefault(); setDirection(keyMap[event.key]); }
  }

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', event => {
      if (event.target.matches('a')) { nav.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); }
    });
  }

  if (board && ctx) {
    resetGame();
    document.addEventListener('keydown', handleKeydown);
    startButton.addEventListener('click', startGame);
    pauseButton.addEventListener('click', pauseGame);
    restartButton.addEventListener('click', restartGame);
    document.querySelectorAll('[data-direction]').forEach(button => {
      button.addEventListener('click', () => setDirection(button.dataset.direction));
    });
  }
})();
(() => {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#site-nav');
  const year = document.querySelector('#year');
  const board = document.querySelector('#game-board');
  const startButton = document.querySelector('#start-game');
  const pauseButton = document.querySelector('#pause-game');
  const restartButton = document.querySelector('#restart-game');
  const scoreElement = document.querySelector('#score');
  const highScoreElement = document.querySelector('#high-score');
  const statusElement = document.querySelector('#game-status');
  const ctx = board ? board.getContext('2d') : null;
  const gridSize = 20;
  const cellSize = board ? board.width / gridSize : 20;
  const directions = {
    up: { x: 0, y: -1 }, down: { x: 0, y: 1 },
    left: { x: -1, y: 0 }, right: { x: 1, y: 0 }
  };
  let snake = [];
  let food = { x: 10, y: 10 };
  let direction = directions.right;
  let queuedDirection = direction;
  let timer = null;
  let score = 0;
  let running = false;
  let paused = false;
  let highScore = readHighScore();

  if (year) year.textContent = new Date().getFullYear();
  if (highScoreElement) highScoreElement.textContent = highScore;

  function readHighScore() {
    try { return Number.parseInt(localStorage.getItem('aswoogi-snake-best') || '0', 10) || 0; }
    catch { return 0; }
  }

  function writeHighScore() {
    if (score <= highScore) return;
    highScore = score;
    if (highScoreElement) highScoreElement.textContent = highScore;
    try { localStorage.setItem('aswoogi-snake-best', String(highScore)); } catch { /* storage is optional */ }
  }

  function setStatus(message) { if (statusElement) statusElement.textContent = message; }

  function resetGame() {
    snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
    direction = directions.right;
    queuedDirection = direction;
    score = 0;
    if (scoreElement) scoreElement.textContent = score;
    placeFood();
    draw();
  }

  function placeFood() {
    do {
      food = { x: Math.floor(Math.random() * gridSize), y: Math.floor(Math.random() * gridSize) };
    } while (snake.some(segment => segment.x === food.x && segment.y === food.y));
  }

  function draw() {
    if (!ctx) return;
    ctx.fillStyle = '#06100b';
    ctx.fillRect(0, 0, board.width, board.height);
    ctx.strokeStyle = 'rgba(69, 240, 138, .06)';
    for (let i = 1; i < gridSize; i += 1) {
      ctx.beginPath(); ctx.moveTo(i * cellSize, 0); ctx.lineTo(i * cellSize, board.height); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * cellSize); ctx.lineTo(board.width, i * cellSize); ctx.stroke();
    }
    ctx.fillStyle = '#ffda66';
    ctx.fillRect(food.x * cellSize + 3, food.y * cellSize + 3, cellSize - 6, cellSize - 6);
    snake.forEach((segment, index) => {
      ctx.fillStyle = index === 0 ? '#b4ffca' : '#45f08a';
      ctx.fillRect(segment.x * cellSize + 2, segment.y * cellSize + 2, cellSize - 4, cellSize - 4);
    });
  }

  function tick() {
    direction = queuedDirection;
    const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };
    const ateFood = head.x === food.x && head.y === food.y;
    const bodyToCheck = ateFood ? snake : snake.slice(0, -1);
    const hitWall = head.x < 0 || head.x >= gridSize || head.y < 0 || head.y >= gridSize;
    const hitSelf = bodyToCheck.some(segment => segment.x === head.x && segment.y === head.y);
    if (hitWall || hitSelf) { gameOver(); return; }
    snake.unshift(head);
    if (ateFood) {
      score += 1;
      if (scoreElement) scoreElement.textContent = score;
      placeFood();
    } else snake.pop();
    draw();
  }

  function startGame() {
    if (running && !paused) return;
    if (!running) resetGame();
    running = true;
    paused = false;
    if (timer === null) timer = setInterval(tick, 130);
    if (pauseButton) pauseButton.disabled = false;
    if (startButton) startButton.textContent = '진행 중';
    setStatus('게임 진행 중');
  }

  function pauseGame() {
    if (!running) return;
    paused = !paused;
    if (paused) {
      clearInterval(timer); timer = null;
      if (pauseButton) pauseButton.textContent = '계속하기';
      setStatus('일시정지됨');
    } else {
      timer = setInterval(tick, 130);
      if (pauseButton) pauseButton.textContent = '일시정지';
      setStatus('게임 진행 중');
    }
  }

  function gameOver() {
    clearInterval(timer); timer = null; running = false; paused = false;
    writeHighScore();
    if (pauseButton) pauseButton.disabled = true;
    if (pauseButton) pauseButton.textContent = '일시정지';
    if (startButton) startButton.textContent = '시작';
    setStatus(`게임 오버 · 점수 ${score}`);
  }

  function restartGame() {
    clearInterval(timer); timer = null; running = false; paused = false;
    if (pauseButton) pauseButton.disabled = true;
    if (pauseButton) pauseButton.textContent = '일시정지';
    if (startButton) startButton.textContent = '시작';
    resetGame();
    setStatus('재시작할 준비가 되었습니다.');
  }

  function setDirection(next) {
    const candidate = directions[next];
    if (!candidate) return;
    if (candidate.x + direction.x === 0 && candidate.y + direction.y === 0) return;
    queuedDirection = candidate;
  }

  function handleKeydown(event) {
    const keyMap = { ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down', ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right' };
    if (event.key === 'p' || event.key === 'P') { event.preventDefault(); pauseGame(); return; }
    if (keyMap[event.key]) { event.preventDefault(); setDirection(keyMap[event.key]); }
  }

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', event => {
      if (event.target.matches('a')) { nav.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); }
    });
  }

  if (board && ctx) {
    resetGame();
    document.addEventListener('keydown', handleKeydown);
    startButton.addEventListener('click', startGame);
    pauseButton.addEventListener('click', pauseGame);
    restartButton.addEventListener('click', restartGame);
    document.querySelectorAll('[data-direction]').forEach(button => {
      button.addEventListener('click', () => setDirection(button.dataset.direction));
    });
  }
})();
