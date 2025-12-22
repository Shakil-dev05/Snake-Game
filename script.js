const canvas = document.getElementById('gameCanvas');
        const ctx = canvas.getContext('2d');
        const scoreEl = document.getElementById('score');
        const highScoreEl = document.getElementById('highScore');
        const levelEl = document.getElementById('level');
        const gameOverScreen = document.getElementById('gameOverScreen');
        const startScreen = document.getElementById('startScreen');
        const finalScoreEl = document.getElementById('finalScore');
        const finalLevelEl = document.getElementById('finalLevel');

        const gridSize = 20;
        const tileCount = canvas.width / gridSize;

        let snake = [{x: 10, y: 10}];
        let food = {x: 15, y: 15};
        let dx = 0;
        let dy = 0;
        let score = 0;
        let level = 1;
        let highScore = parseInt(localStorage.getItem('ultimateSnakeHighScore')) || 0;
        let gameRunning = false;
        let gameSpeed = 100;
        let foodPulse = 0;
        let particles = [];

        highScoreEl.textContent = highScore;

        document.addEventListener('keydown', changeDirection);

        function handleTouch(direction) {
            // Auto start game if not running
            if (!gameRunning) {
                startGame(100);
            }

            if (direction === 'up' && dy === 0) {
                dx = 0;
                dy = -1;
            } else if (direction === 'down' && dy === 0) {
                dx = 0;
                dy = 1;
            } else if (direction === 'left' && dx === 0) {
                dx = -1;
                dy = 0;
            } else if (direction === 'right' && dx === 0) {
                dx = 1;
                dy = 0;
            }
        }

        function changeDirection(e) {
            const key = e.key;
            
            // Auto start game on arrow key press
            if (!gameRunning && (key.startsWith('Arrow'))) {
                startGame(100);
            }
            
            if (key === 'ArrowUp' && dy === 0) {
                dx = 0;
                dy = -1;
            } else if (key === 'ArrowDown' && dy === 0) {
                dx = 0;
                dy = 1;
            } else if (key === 'ArrowLeft' && dx === 0) {
                dx = -1;
                dy = 0;
            } else if (key === 'ArrowRight' && dx === 0) {
                dx = 1;
                dy = 0;
            }
        }

        function startGame(speed) {
            gameSpeed = speed;
            startScreen.style.display = 'none';
            gameRunning = true;
            
            // Adjust canvas size for mobile
            if (window.innerWidth <= 768) {
                const size = Math.min(window.innerWidth * 0.9, 400);
                canvas.width = size;
                canvas.height = size;
            }
            
            drawGame();
        }

        function drawGame() {
            if (!gameRunning) return;

            moveSnake();
            
            if (checkCollision()) {
                gameOver();
                return;
            }

            clearCanvas();
            updateParticles();
            drawFood();
            drawSnake();

            setTimeout(drawGame, gameSpeed);
        }

        function clearCanvas() {
            const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
            gradient.addColorStop(0, '#0a0e27');
            gradient.addColorStop(1, '#1a1e3a');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        function createParticles(x, y) {
            for (let i = 0; i < 15; i++) {
                particles.push({
                    x: x * gridSize + gridSize / 2,
                    y: y * gridSize + gridSize / 2,
                    vx: (Math.random() - 0.5) * 4,
                    vy: (Math.random() - 0.5) * 4,
                    life: 1
                });
            }
        }

        function updateParticles() {
            particles = particles.filter(p => p.life > 0);
            particles.forEach(p => {
                p.x += p.vx;
                p.y += p.vy;
                p.life -= 0.02;
                
                ctx.fillStyle = `rgba(255, 0, 128, ${p.life})`;
                ctx.fillRect(p.x, p.y, 3, 3);
            });
        }

        function drawSnake() {
            snake.forEach((segment, i) => {
                const gradient = ctx.createRadialGradient(
                    segment.x * gridSize + gridSize / 2,
                    segment.y * gridSize + gridSize / 2,
                    0,
                    segment.x * gridSize + gridSize / 2,
                    segment.y * gridSize + gridSize / 2,
                    gridSize
                );

                if (i === 0) {
                    gradient.addColorStop(0, '#00ff87');
                    gradient.addColorStop(0.7, '#00cc66');
                    gradient.addColorStop(1, '#008844');
                } else {
                    const opacity = 1 - (i / snake.length) * 0.5;
                    gradient.addColorStop(0, `rgba(0, 255, 135, ${opacity})`);
                    gradient.addColorStop(1, `rgba(0, 136, 68, ${opacity})`);
                }

                ctx.fillStyle = gradient;
                ctx.shadowBlur = i === 0 ? 20 : 10;
                ctx.shadowColor = '#00ff87';
                
                ctx.beginPath();
                ctx.arc(
                    segment.x * gridSize + gridSize / 2,
                    segment.y * gridSize + gridSize / 2,
                    (gridSize / 2) - 2,
                    0,
                    Math.PI * 2
                );
                ctx.fill();
                
                if (i === 0) {
                    ctx.fillStyle = '#fff';
                    ctx.shadowBlur = 5;
                    ctx.beginPath();
                    ctx.arc(segment.x * gridSize + gridSize / 2 - 3, segment.y * gridSize + gridSize / 2 - 3, 2, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.beginPath();
                    ctx.arc(segment.x * gridSize + gridSize / 2 + 3, segment.y * gridSize + gridSize / 2 - 3, 2, 0, Math.PI * 2);
                    ctx.fill();
                }
                
                ctx.shadowBlur = 0;
            });
        }

        function drawFood() {
            foodPulse += 0.15;
            const pulseSize = Math.sin(foodPulse) * 4;

            const gradient = ctx.createRadialGradient(
                food.x * gridSize + gridSize / 2,
                food.y * gridSize + gridSize / 2,
                0,
                food.x * gridSize + gridSize / 2,
                food.y * gridSize + gridSize / 2,
                gridSize + pulseSize
            );

            gradient.addColorStop(0, '#ff0080');
            gradient.addColorStop(0.4, '#ff4da6');
            gradient.addColorStop(1, 'rgba(255, 0, 128, 0)');

            ctx.fillStyle = gradient;
            ctx.shadowBlur = 25 + pulseSize;
            ctx.shadowColor = '#ff0080';
            
            ctx.beginPath();
            ctx.arc(
                food.x * gridSize + gridSize / 2,
                food.y * gridSize + gridSize / 2,
                (gridSize / 2) - 2 + pulseSize / 2,
                0,
                Math.PI * 2
            );
            ctx.fill();
            ctx.shadowBlur = 0;
        }

        function moveSnake() {
            const head = {x: snake[0].x + dx, y: snake[0].y + dy};
            snake.unshift(head);

            if (head.x === food.x && head.y === food.y) {
                score++;
                scoreEl.textContent = score;
                
                createParticles(food.x, food.y);
                
                if (score > highScore) {
                    highScore = score;
                    highScoreEl.textContent = highScore;
                    localStorage.setItem('ultimateSnakeHighScore', highScore);
                }
                
                if (score % 5 === 0) {
                    level++;
                    levelEl.textContent = level;
                    gameSpeed = Math.max(40, gameSpeed - 8);
                }
                
                generateFood();
            } else {
                snake.pop();
            }
        }

        function generateFood() {
            food.x = Math.floor(Math.random() * tileCount);
            food.y = Math.floor(Math.random() * tileCount);

            snake.forEach(s => {
                if (s.x === food.x && s.y === food.y) {
                    generateFood();
                }
            });
        }

        function checkCollision() {
            const head = snake[0];

            if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
                return true;
            }

            for (let i = 1; i < snake.length; i++) {
                if (head.x === snake[i].x && head.y === snake[i].y) {
                    return true;
                }
            }

            return false;
        }

        function gameOver() {
            gameRunning = false;
            finalScoreEl.textContent = score;
            finalLevelEl.textContent = level;
            gameOverScreen.classList.add('show');
        }

        function restartGame() {
            snake = [{x: 10, y: 10}];
            dx = 0;
            dy = 0;
            score = 0;
            level = 1;
            particles = [];
            scoreEl.textContent = score;
            levelEl.textContent = level;
            gameOverScreen.classList.remove('show');
            startScreen.style.display = 'block';
            generateFood();
        }

        generateFood();