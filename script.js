// 游戏常量
const GAME_WIDTH = 480;
const GAME_HEIGHT = 800;

// 游戏状态
let gameState = 'start'; // start, playing, gameOver
let score = 0;
let lives = 3;
let bombs = 3;
let level = 1;

// 玩家相关
let player = {
    x: GAME_WIDTH / 2,
    y: GAME_HEIGHT - 100,
    width: 50,
    height: 50,
    speed: 5,
    fireRate: 200, // 毫秒
    lastFire: 0,
    power: 1,
    shield: 0
};

// 玩家子弹
let playerBullets = [];

// 敌人
let enemies = [];
let enemyBullets = [];

// 道具
let powerUps = [];

// 爆炸效果
let explosions = [];

// 按键状态
let keys = {};

// 游戏循环
let gameLoopId;

// 初始化游戏
function initGame() {
    const canvas = document.getElementById('game-canvas');
    canvas.width = GAME_WIDTH;
    canvas.height = GAME_HEIGHT;
    ctx = canvas.getContext('2d');

    // 事件监听
    window.addEventListener('keydown', (e) => {
        keys[e.key] = true;
        if (e.key === ' ' && gameState === 'playing' && bombs > 0) {
            useBomb();
        }
    });
    window.addEventListener('keyup', (e) => {
        keys[e.key] = false;
    });

    // 开始按钮
    document.getElementById('start-btn').addEventListener('click', startGame);
    document.getElementById('restart-btn').addEventListener('click', startGame);

    // 显示开始界面
    document.getElementById('game-start').classList.remove('hidden');
}

// 开始游戏
function startGame() {
    // 重置游戏状态
    gameState = 'playing';
    score = 0;
    lives = 3;
    bombs = 3;
    level = 1;
    player = {
        x: GAME_WIDTH / 2,
        y: GAME_HEIGHT - 100,
        width: 50,
        height: 50,
        speed: 5,
        fireRate: 200,
        lastFire: 0,
        power: 1,
        shield: 0
    };
    playerBullets = [];
    enemies = [];
    enemyBullets = [];
    powerUps = [];
    explosions = [];

    // 更新UI
    updateUI();

    // 隐藏界面
    document.getElementById('game-start').classList.add('hidden');
    document.getElementById('game-over').classList.add('hidden');

    // 开始游戏循环
    if (gameLoopId) {
        cancelAnimationFrame(gameLoopId);
    }
    gameLoop();
}

// 游戏循环
function gameLoop() {
    // 清除画布
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // 绘制背景
    drawBackground();

    // 处理玩家输入
    handleInput();

    // 更新玩家
    updatePlayer();

    // 生成敌人
    spawnEnemies();

    // 更新敌人
    updateEnemies();

    // 更新子弹
    updateBullets();

    // 更新道具
    updatePowerUps();

    // 更新爆炸效果
    updateExplosions();

    // 碰撞检测
    checkCollisions();

    // 绘制玩家
    drawPlayer();

    // 绘制敌人
    drawEnemies();

    // 绘制子弹
    drawBullets();

    // 绘制道具
    drawPowerUps();

    // 绘制爆炸效果
    drawExplosions();

    // 检查游戏结束
    if (lives <= 0) {
        gameOver();
        return;
    }

    // 继续游戏循环
    gameLoopId = requestAnimationFrame(gameLoop);
}

// 绘制背景
function drawBackground() {
    // 简单的星空背景
    ctx.fillStyle = '#050515';
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    
    // 绘制星星
    for (let i = 0; i < 100; i++) {
        const x = Math.random() * GAME_WIDTH;
        const y = Math.random() * GAME_HEIGHT;
        const size = Math.random() * 2;
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
    }
}

// 处理玩家输入
function handleInput() {
    if (keys['ArrowUp']) {
        player.y = Math.max(0, player.y - player.speed);
    }
    if (keys['ArrowDown']) {
        player.y = Math.min(GAME_HEIGHT - player.height, player.y + player.speed);
    }
    if (keys['ArrowLeft']) {
        player.x = Math.max(0, player.x - player.speed);
    }
    if (keys['ArrowRight']) {
        player.x = Math.min(GAME_WIDTH - player.width, player.x + player.speed);
    }
}

// 更新玩家
function updatePlayer() {
    // 自动发射子弹
    const now = Date.now();
    if (now - player.lastFire > player.fireRate) {
        fireBullet();
        player.lastFire = now;
    }
}

// 发射子弹
function fireBullet() {
    if (player.power === 1) {
        // 单发射击
        playerBullets.push({
            x: player.x + player.width / 2 - 2,
            y: player.y,
            width: 4,
            height: 10,
            speed: 8
        });
    } else if (player.power === 2) {
        // 双发射击
        playerBullets.push({
            x: player.x + player.width / 3 - 2,
            y: player.y,
            width: 4,
            height: 10,
            speed: 8
        });
        playerBullets.push({
            x: player.x + 2 * player.width / 3 - 2,
            y: player.y,
            width: 4,
            height: 10,
            speed: 8
        });
    } else if (player.power >= 3) {
        // 三发射击
        playerBullets.push({
            x: player.x + player.width / 2 - 2,
            y: player.y,
            width: 4,
            height: 10,
            speed: 10
        });
        playerBullets.push({
            x: player.x + player.width / 4 - 2,
            y: player.y + 10,
            width: 4,
            height: 10,
            speed: 8,
            angle: -Math.PI / 6
        });
        playerBullets.push({
            x: player.x + 3 * player.width / 4 - 2,
            y: player.y + 10,
            width: 4,
            height: 10,
            speed: 8,
            angle: Math.PI / 6
        });
    }
}

// 生成敌人
function spawnEnemies() {
    // 根据等级调整敌人生成速度
    const spawnRate = Math.max(50, 200 - level * 10);
    if (Math.random() < 1 / spawnRate) {
        // 随机生成不同类型的敌人
        const enemyType = Math.random();
        let enemy;
        
        if (enemyType < 0.7) {
            // 小型敌人
            enemy = {
                x: Math.random() * (GAME_WIDTH - 30),
                y: -50,
                width: 30,
                height: 30,
                speed: 2 + level * 0.5,
                health: 1,
                type: 'small',
                fireRate: 1000
            };
        } else if (enemyType < 0.9) {
            // 中型敌人
            enemy = {
                x: Math.random() * (GAME_WIDTH - 40),
                y: -60,
                width: 40,
                height: 40,
                speed: 1.5 + level * 0.3,
                health: 2,
                type: 'medium',
                fireRate: 800
            };
        } else {
            // 大型敌人
            enemy = {
                x: Math.random() * (GAME_WIDTH - 60),
                y: -80,
                width: 60,
                height: 60,
                speed: 1 + level * 0.2,
                health: 3,
                type: 'large',
                fireRate: 600
            };
        }
        
        enemy.lastFire = Date.now();
        enemies.push(enemy);
    }
    
    // 每1000分升级
    if (Math.floor(score / 1000) + 1 > level) {
        level = Math.floor(score / 1000) + 1;
        updateUI();
    }
}

// 更新敌人
function updateEnemies() {
    for (let i = enemies.length - 1; i >= 0; i--) {
        const enemy = enemies[i];
        
        // 移动敌人
        enemy.y += enemy.speed;
        
        // 敌人开火
        const now = Date.now();
        if (now - enemy.lastFire > enemy.fireRate) {
            enemyBullets.push({
                x: enemy.x + enemy.width / 2 - 2,
                y: enemy.y + enemy.height,
                width: 4,
                height: 10,
                speed: 5
            });
            enemy.lastFire = now;
        }
        
        // 敌人超出屏幕
        if (enemy.y > GAME_HEIGHT) {
            enemies.splice(i, 1);
            lives--;
            updateUI();
        }
    }
}

// 更新子弹
function updateBullets() {
    // 更新玩家子弹
    for (let i = playerBullets.length - 1; i >= 0; i--) {
        const bullet = playerBullets[i];
        if (bullet.angle) {
            bullet.x += Math.sin(bullet.angle) * bullet.speed;
            bullet.y -= Math.cos(bullet.angle) * bullet.speed;
        } else {
            bullet.y -= bullet.speed;
        }
        
        // 子弹超出屏幕
        if (bullet.y < -bullet.height) {
            playerBullets.splice(i, 1);
        }
    }
    
    // 更新敌人子弹
    for (let i = enemyBullets.length - 1; i >= 0; i--) {
        const bullet = enemyBullets[i];
        bullet.y += bullet.speed;
        
        // 子弹超出屏幕
        if (bullet.y > GAME_HEIGHT) {
            enemyBullets.splice(i, 1);
        }
    }
}

// 更新道具
function updatePowerUps() {
    for (let i = powerUps.length - 1; i >= 0; i--) {
        const powerUp = powerUps[i];
        powerUp.y += 2;
        
        // 道具超出屏幕
        if (powerUp.y > GAME_HEIGHT) {
            powerUps.splice(i, 1);
        }
    }
}

// 更新爆炸效果
function updateExplosions() {
    for (let i = explosions.length - 1; i >= 0; i--) {
        const explosion = explosions[i];
        explosion.size += 2;
        explosion.alpha -= 0.05;
        
        // 爆炸效果结束
        if (explosion.alpha <= 0) {
            explosions.splice(i, 1);
        }
    }
}

// 碰撞检测
function checkCollisions() {
    // 玩家子弹与敌人碰撞
    for (let i = playerBullets.length - 1; i >= 0; i--) {
        const bullet = playerBullets[i];
        
        for (let j = enemies.length - 1; j >= 0; j--) {
            const enemy = enemies[j];
            
            if (checkCollision(bullet, enemy)) {
                // 减少敌人生命值
                enemy.health--;
                playerBullets.splice(i, 1);
                
                // 敌人被摧毁
                if (enemy.health <= 0) {
                    score += enemy.type === 'small' ? 10 : enemy.type === 'medium' ? 20 : 30;
                    updateUI();
                    
                    // 生成爆炸效果
                    explosions.push({
                        x: enemy.x + enemy.width / 2,
                        y: enemy.y + enemy.height / 2,
                        size: 10,
                        alpha: 1
                    });
                    
                    // 随机掉落道具
                    if (Math.random() < 0.3) {
                        const powerUpType = Math.random() < 0.5 ? 'power' : 'bomb';
                        powerUps.push({
                            x: enemy.x + enemy.width / 2 - 10,
                            y: enemy.y + enemy.height / 2 - 10,
                            width: 20,
                            height: 20,
                            type: powerUpType
                        });
                    }
                    
                    enemies.splice(j, 1);
                }
                break;
            }
        }
    }
    
    // 敌人子弹与玩家碰撞
    for (let i = enemyBullets.length - 1; i >= 0; i--) {
        const bullet = enemyBullets[i];
        
        if (checkCollision(bullet, player)) {
            enemyBullets.splice(i, 1);
            
            // 生成爆炸效果
            explosions.push({
                x: bullet.x + bullet.width / 2,
                y: bullet.y + bullet.height / 2,
                size: 10,
                alpha: 1
            });
            
            // 减少生命值
            lives--;
            updateUI();
        }
    }
    
    // 敌人与玩家碰撞
    for (let i = enemies.length - 1; i >= 0; i--) {
        const enemy = enemies[i];
        
        if (checkCollision(enemy, player)) {
            // 生成爆炸效果
            explosions.push({
                x: enemy.x + enemy.width / 2,
                y: enemy.y + enemy.height / 2,
                size: 20,
                alpha: 1
            });
            
            explosions.push({
                x: player.x + player.width / 2,
                y: player.y + player.height / 2,
                size: 30,
                alpha: 1
            });
            
            enemies.splice(i, 1);
            lives--;
            updateUI();
        }
    }
    
    // 玩家拾取道具
    for (let i = powerUps.length - 1; i >= 0; i--) {
        const powerUp = powerUps[i];
        
        if (checkCollision(powerUp, player)) {
            if (powerUp.type === 'power' && player.power < 5) {
                player.power++;
            } else if (powerUp.type === 'bomb' && bombs < 5) {
                bombs++;
            }
            updateUI();
            powerUps.splice(i, 1);
        }
    }
}

// 碰撞检测函数
function checkCollision(a, b) {
    return a.x < b.x + b.width &&
           a.x + a.width > b.x &&
           a.y < b.y + b.height &&
           a.y + a.height > b.y;
}

// 使用炸弹
function useBomb() {
    if (bombs > 0) {
        bombs--;
        updateUI();
        
        // 清除所有敌人和子弹
        for (const enemy of enemies) {
            explosions.push({
                x: enemy.x + enemy.width / 2,
                y: enemy.y + enemy.height / 2,
                size: 30,
                alpha: 1
            });
            score += enemy.type === 'small' ? 10 : enemy.type === 'medium' ? 20 : 30;
        }
        
        enemies = [];
        enemyBullets = [];
        updateUI();
        
        // 生成炸弹爆炸效果
        explosions.push({
            x: player.x + player.width / 2,
            y: player.y + player.height / 2,
            size: 100,
            alpha: 1
        });
    }
}

// 绘制玩家
function drawPlayer() {
    // 绘制玩家战机
    ctx.fillStyle = '#4ecdc4';
    ctx.fillRect(player.x, player.y, player.width, player.height);
    
    // 绘制玩家机翼
    ctx.fillStyle = '#ff6b6b';
    ctx.beginPath();
    ctx.moveTo(player.x - 10, player.y + 20);
    ctx.lineTo(player.x, player.y + 10);
    ctx.lineTo(player.x, player.y + 30);
    ctx.closePath();
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(player.x + player.width + 10, player.y + 20);
    ctx.lineTo(player.x + player.width, player.y + 10);
    ctx.lineTo(player.x + player.width, player.y + 30);
    ctx.closePath();
    ctx.fill();
    
    // 绘制玩家引擎
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(player.x + 15, player.y + player.height, 10, 15);
    ctx.fillRect(player.x + player.width - 25, player.y + player.height, 10, 15);
}

// 绘制敌人
function drawEnemies() {
    for (const enemy of enemies) {
        if (enemy.type === 'small') {
            ctx.fillStyle = '#ff6b6b';
        } else if (enemy.type === 'medium') {
            ctx.fillStyle = '#ffd166';
        } else {
            ctx.fillStyle = '#ef476f';
        }
        
        ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
        
        // 绘制敌人细节
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(enemy.x + enemy.width / 4, enemy.y + enemy.height / 2, 3, 0, Math.PI * 2);
        ctx.arc(enemy.x + 3 * enemy.width / 4, enemy.y + enemy.height / 2, 3, 0, Math.PI * 2);
        ctx.fill();
    }
}

// 绘制子弹
function drawBullets() {
    // 绘制玩家子弹
    ctx.fillStyle = '#4ecdc4';
    for (const bullet of playerBullets) {
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    }
    
    // 绘制敌人子弹
    ctx.fillStyle = '#ff6b6b';
    for (const bullet of enemyBullets) {
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    }
}

// 绘制道具
function drawPowerUps() {
    for (const powerUp of powerUps) {
        if (powerUp.type === 'power') {
            ctx.fillStyle = '#4ecdc4';
        } else {
            ctx.fillStyle = '#ffd166';
        }
        ctx.fillRect(powerUp.x, powerUp.y, powerUp.width, powerUp.height);
        
        // 绘制道具图标
        ctx.fillStyle = '#000';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(powerUp.type === 'power' ? 'P' : 'B', powerUp.x + powerUp.width / 2, powerUp.y + powerUp.height / 2);
    }
}

// 绘制爆炸效果
function drawExplosions() {
    for (const explosion of explosions) {
        ctx.globalAlpha = explosion.alpha;
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        ctx.arc(explosion.x, explosion.y, explosion.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    }
}

// 更新UI
function updateUI() {
    document.getElementById('score').textContent = score;
    document.getElementById('lives').textContent = lives;
    document.getElementById('bombs').textContent = bombs;
    document.getElementById('level').textContent = level;
}

// 游戏结束
function gameOver() {
    gameState = 'gameOver';
    document.getElementById('final-score').textContent = score;
    document.getElementById('game-over').classList.remove('hidden');
    cancelAnimationFrame(gameLoopId);
}

// 初始化游戏
initGame();