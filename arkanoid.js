(() => {
  const board = document.querySelector('#arkanoid-board');
  if (!board) return;
  const ctx = board.getContext('2d');
  const startButton = document.querySelector('#start-arkanoid');
  const pauseButton = document.querySelector('#pause-arkanoid');
  const restartButton = document.querySelector('#restart-arkanoid');
  const scoreElement = document.querySelector('#arkanoid-score');
  const livesElement = document.querySelector('#arkanoid-lives');
  const levelElement = document.querySelector('#arkanoid-level');
  const statusElement = document.querySelector('#arkanoid-status');
  const width = board.width;
  const height = board.height;
  const maxLevel = 20;
  const brickRows = 5;
  const brickColumns = 8;
  const brickWidth = 43;
  const brickHeight = 14;
  const brickGap = 5;
  const brickOffsetX = 9;
  const brickOffsetY = 35;
  let paddle = { x: 165, y: 370, width: 70, height: 9, speed: 6 };
  let ball = { x: 200, y: 350, radius: 6, dx: 2.4, dy: -2.4 };
  let bricks = [];
  let level = 1;
  let lives = 3;
  let score = 0;
  let timer = null;
  let running = false;
  let paused = false;
  let movingLeft = false;
  let movingRight = false;

  const setStatus = message => { statusElement.textContent = message; };

  function makeBricks() {
    bricks = [];
    const rows = Math.min(brickRows + Math.floor((level - 1) / 4), 9);
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < brickColumns; column += 1) {
        bricks.push({ x: brickOffsetX + column * (brickWidth + brickGap), y: brickOffsetY + row * (brickHeight + brickGap), alive: true, color: row % 2 ? '#45f08a' : '#b4ffca' });
      }
    }
  }

  function resetBall() {
    const speed = 2.4 + (level - 1) * 0.18;
    ball = { x: width / 2, y: paddle.y - 12, radius: 6, dx: speed, dy: -speed };
    paddle.x = (width - paddle.width) / 2;
  }

  function resetGame() {
    level = 1; lives = 3; score = 0; running = false; paused = false;
    makeBricks(); resetBall(); updateHud(); draw();
  }

  function updateHud() {
    scoreElement.textContent = score;
    livesElement.textContent = lives;
    levelElement.textContent = `${level} / ${maxLevel}`;
  }

  function draw() {
    ctx.fillStyle = '#06100b'; ctx.fillRect(0, 0, width, height);
    bricks.forEach(brick => {
      if (!brick.alive) return;
      ctx.fillStyle = brick.color; ctx.fillRect(brick.x, brick.y, brickWidth, brickHeight);
    });
    ctx.fillStyle = '#45f08a'; ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);
    ctx.fillStyle = '#ffda66'; ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2); ctx.fill();
  }

  function advanceLevel() {
    if (level >= maxLevel) { winGame(); return; }
    level += 1; makeBricks(); resetBall(); updateHud(); setStatus(`레벨 ${level} 시작 · 공이 빨라졌습니다.`);
  }

  function loseLife() {
    lives -= 1; updateHud();
    if (lives <= 0) { gameOver(); return; }
    resetBall(); setStatus(`공을 놓쳤습니다 · 남은 목숨 ${lives}`);
  }

  function tick() {
    if (movingLeft) paddle.x -= paddle.speed;
    if (movingRight) paddle.x += paddle.speed;
    paddle.x = Math.max(0, Math.min(width - paddle.width, paddle.x));
    ball.x += ball.dx; ball.y += ball.dy;
    if (ball.x + ball.radius >= width || ball.x - ball.radius <= 0) ball.dx *= -1;
    if (ball.y - ball.radius <= 0) ball.dy = Math.abs(ball.dy);
    if (ball.dy > 0 && ball.y + ball.radius >= paddle.y && ball.y - ball.radius <= paddle.y + paddle.height && ball.x >= paddle.x && ball.x <= paddle.x + paddle.width) {
      const hit = (ball.x - (paddle.x + paddle.width / 2)) / (paddle.width / 2);
      ball.dx = hit * (2.4 + (level - 1) * 0.18); ball.dy = -Math.abs(ball.dy);
    }
    for (const brick of bricks) {
      if (!brick.alive) continue;
      if (ball.x + ball.radius >= brick.x && ball.x - ball.radius <= brick.x + brickWidth && ball.y + ball.radius >= brick.y && ball.y - ball.radius <= brick.y + brickHeight) {
        brick.alive = false; ball.dy *= -1; score += 10; updateHud(); break;
      }
    }
    if (bricks.every(brick => !brick.alive)) advanceLevel();
    if (ball.y - ball.radius > height) loseLife();
    draw();
  }

  function startGame() {
    if (running && !paused) return;
    if (!running) { resetGame(); running = true; }
    paused = false; clearInterval(timer); timer = setInterval(tick, 16);
    pauseButton.disabled = false; startButton.textContent = '진행 중'; setStatus('게임 진행 중');
  }

  function pauseGame() {
    if (!running) return;
    paused = !paused; clearInterval(timer); timer = null;
    if (paused) { pauseButton.textContent = '계속하기'; setStatus('일시정지됨'); }
    else { timer = setInterval(tick, 16); pauseButton.textContent = '일시정지'; setStatus('게임 진행 중'); }
  }

  function gameOver() {
    clearInterval(timer); timer = null; running = false; paused = false; pauseButton.disabled = true; startButton.textContent = '시작'; setStatus(`게임 오버 · 점수 ${score}`);
  }

  function winGame() {
    clearInterval(timer); timer = null; running = false; paused = false; pauseButton.disabled = true; startButton.textContent = '시작'; setStatus(`축하합니다! 20레벨 클리어 · 점수 ${score}`);
  }

  function setMove(direction, active) {
    if (direction === 'left') movingLeft = active;
    if (direction === 'right') movingRight = active;
  }

  function handleKey(event, active) {
    if (['ArrowLeft', 'ArrowRight', 'a', 'A', 'd', 'D'].includes(event.key)) event.preventDefault();
    if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') setMove('left', active);
    if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') setMove('right', active);
    if (active && (event.key === 'p' || event.key === 'P')) pauseGame();
  }

  resetGame();
  startButton.addEventListener('click', startGame);
  pauseButton.addEventListener('click', pauseGame);
  restartButton.addEventListener('click', () => { clearInterval(timer); timer = null; resetGame(); setStatus('재시작할 준비가 되었습니다.'); });
  document.addEventListener('keydown', event => handleKey(event, true));
  document.addEventListener('keyup', event => handleKey(event, false));
  document.querySelectorAll('[data-arkanoid-direction]').forEach(button => {
    const direction = button.dataset.arkanoidDirection;
    button.addEventListener('pointerdown', () => setMove(direction, true));
    button.addEventListener('pointerup', () => setMove(direction, false));
    button.addEventListener('pointerleave', () => setMove(direction, false));
  });
})();
