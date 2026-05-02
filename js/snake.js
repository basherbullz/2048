(() => {
  const canvas = document.getElementById("game");
  const context = canvas.getContext("2d");
  const scoreElement = document.getElementById("score");
  const bestScoreElement = document.getElementById("best-score");
  const statusElement = document.getElementById("status");

  const gridSize = 20;
  const tileCount = canvas.width / gridSize;
  const speedMs = 120;

  let snake;
  let direction;
  let pendingDirection;
  let food;
  let score;
  let bestScore = Number(localStorage.getItem("snake-best-score") || 0);
  let isGameOver;

  bestScoreElement.textContent = bestScore;

  function resetGame() {
    snake = [
      { x: 9, y: 10 },
      { x: 8, y: 10 },
      { x: 7, y: 10 }
    ];
    direction = { x: 1, y: 0 };
    pendingDirection = direction;
    score = 0;
    isGameOver = false;
    scoreElement.textContent = String(score);
    statusElement.textContent = "Collect food and avoid walls or yourself.";
    statusElement.classList.remove("game-over");
    placeFood();
    draw();
  }

  function placeFood() {
    do {
      food = {
        x: Math.floor(Math.random() * tileCount),
        y: Math.floor(Math.random() * tileCount)
      };
    } while (snake.some((segment) => segment.x === food.x && segment.y === food.y));
  }

  function setDirection(next) {
    if (isGameOver) {
      return;
    }

    const isReverse = pendingDirection.x + next.x === 0 && pendingDirection.y + next.y === 0;
    if (!isReverse) {
      pendingDirection = next;
    }
  }

  function tick() {
    if (isGameOver) {
      return;
    }

    direction = pendingDirection;
    const nextHead = {
      x: snake[0].x + direction.x,
      y: snake[0].y + direction.y
    };

    const hitWall =
      nextHead.x < 0 ||
      nextHead.x >= tileCount ||
      nextHead.y < 0 ||
      nextHead.y >= tileCount;

    const hitSelf = snake.some((segment) => segment.x === nextHead.x && segment.y === nextHead.y);

    if (hitWall || hitSelf) {
      isGameOver = true;
      statusElement.textContent = "Game over! Press Space to restart.";
      statusElement.classList.add("game-over");
      draw();
      return;
    }

    snake.unshift(nextHead);

    if (nextHead.x === food.x && nextHead.y === food.y) {
      score += 10;
      if (score > bestScore) {
        bestScore = score;
        localStorage.setItem("snake-best-score", String(bestScore));
        bestScoreElement.textContent = String(bestScore);
      }
      scoreElement.textContent = String(score);
      placeFood();
    } else {
      snake.pop();
    }

    draw();
  }

  function drawCell(x, y, fillStyle) {
    context.fillStyle = fillStyle;
    context.fillRect(x * gridSize + 1, y * gridSize + 1, gridSize - 2, gridSize - 2);
  }

  function draw() {
    context.clearRect(0, 0, canvas.width, canvas.height);

    context.fillStyle = "#111a39";
    context.fillRect(0, 0, canvas.width, canvas.height);

    drawCell(food.x, food.y, "#ff7f7f");

    snake.forEach((segment, index) => {
      drawCell(segment.x, segment.y, index === 0 ? "#7af2a6" : "#48c97c");
    });
  }

  window.addEventListener("keydown", (event) => {
    switch (event.key) {
      case "ArrowUp":
      case "w":
      case "W":
        setDirection({ x: 0, y: -1 });
        break;
      case "ArrowDown":
      case "s":
      case "S":
        setDirection({ x: 0, y: 1 });
        break;
      case "ArrowLeft":
      case "a":
      case "A":
        setDirection({ x: -1, y: 0 });
        break;
      case "ArrowRight":
      case "d":
      case "D":
        setDirection({ x: 1, y: 0 });
        break;
      case " ":
        if (isGameOver) {
          resetGame();
        }
        break;
      default:
        return;
    }

    event.preventDefault();
  });

  resetGame();
  setInterval(tick, speedMs);
})();
