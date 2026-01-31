import Player from './entities/Player.js';
import Projectile from './entities/Projectile.js';
import Enemy from './entities/Enemy.js';
import Particle from './entities/Particle.js';
import PowerUp from './entities/PowerUp.js';
import Boss from './entities/Boss.js';
import Ally from './entities/Ally.js';

export default class Game {
    constructor(canvas, callbacks) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.callbacks = callbacks;
        
        this.width = 0;
        this.height = 0;
        this.score = 0;
        this.isRunning = false;
        
        this.lastTime = 0;
        this.enemyTimer = 0;
        this.enemyInterval = 1000;
        
        this.player = null;
        this.projectiles = [];
        this.enemies = [];
        this.particles = [];
        this.enemies = [];
        this.particles = [];
        this.powerups = [];
        this.allies = [];
        this.allyTimer = 0;
        this.allyInterval = 10000; // 10 seconds? Let's make it frequent for testing, or 15s.
        
        this.energy = 0;
        this.shakeTime = 0;
        
        // Boss Logic
        // Boss Logic
        this.killCount = 0;
        this.bossActive = false;
        this.bossWarning = false;
        this.bossWarningTimer = 0;
        
        this.debugMode = false;
        
        // Background stars
        this.stars = [];
        this.starSpeed = 2;

        // Input handling - Keyboard
        this.input = {
            keys: new Set()
        };
        
        this.handleKeyDown = this.handleKeyDown.bind(this);
        this.handleKeyUp = this.handleKeyUp.bind(this);
        
        this.resize();
        window.addEventListener('resize', () => this.resize());
        window.addEventListener('keydown', this.handleKeyDown);
        window.addEventListener('keyup', this.handleKeyUp);
        
        this.initStars();
        
        // Load and Process Images
        this.images = {
            player: null, // Will be canvas element
            enemy: null,
            boss: null
        };
        
        this.loadAndProcessImage('/assets/player.png', 'player', 'black');
        this.loadAndProcessImage('/assets/enemy.png', 'enemy', 'black');
        this.loadAndProcessImage('/assets/boss.png', 'boss', 'white');
    }

    loadAndProcessImage(src, key, removeColor = 'black') {
        const img = new Image();
        img.src = src;
        img.onload = () => {
            // Create an off-screen canvas
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');
            
            // Draw image
            ctx.drawImage(img, 0, 0);
            
            // Get pixel data
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const data = imageData.data;
            
            // Loop through pixels and make black/white transparent
            for (let i = 0; i < data.length; i += 4) {
                const r = data[i];
                const g = data[i + 1];
                const b = data[i + 2];
                
                if (removeColor === 'black') {
                    // If pixel is close to black (tolerance of 30)
                    if (r < 30 && g < 30 && b < 30) {
                        data[i + 3] = 0; // Set alpha to 0
                    }
                } else if (removeColor === 'white') {
                    // If pixel is close to white (tolerance)
                    if (r > 200 && g > 200 && b > 200) {
                        data[i + 3] = 0;
                    }
                }
            }
            
            // Put modified data back
            ctx.putImageData(imageData, 0, 0);
            
            // Store the processed canvas as the image source
            this.images[key] = canvas;
        };
    }

    initStars() {
        this.stars = [];
        // Create 100 random stars
        for (let i = 0; i < 100; i++) {
            this.stars.push({
                x: Math.random() * this.width,
                y: Math.random() * this.height,
                size: Math.random() * 2 + 0.5,
                speed: Math.random() * 0.5 + 0.2
            });
        }
    }

    updateStars() {
        this.stars.forEach(star => {
            star.y += star.speed * this.starSpeed;
            if (star.y > this.height) {
                star.y = 0;
                star.x = Math.random() * this.width;
            }
        });
    }

    drawStars() {
        this.ctx.fillStyle = 'white';
        this.stars.forEach(star => {
            this.ctx.globalAlpha = Math.random() * 0.5 + 0.3; // Twinkle
            this.ctx.fillRect(star.x, star.y, star.size, star.size);
        });
        this.ctx.globalAlpha = 1.0;
    }

    resize() {
        const container = this.canvas.parentElement;
        this.canvas.width = container.clientWidth;
        this.canvas.height = container.clientHeight;
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        if (this.stars && this.stars.length === 0) this.initStars();
    }
    
    handleKeyDown(e) {
        if (!this.isRunning) return;
        this.input.keys.add(e.code);
        
        if (e.code === 'Space') {
            this.activateUltimate();
        }
        
        if (e.code === 'KeyI') {
            this.debugMode = !this.debugMode;
        }
    }
    
    handleKeyUp(e) {
        this.input.keys.delete(e.code);
    }

    start() {
        this.score = 0;
        this.energy = 0;
        this.isRunning = true;
        this.callbacks.onScoreUpdate(this.score);
        this.callbacks.onEnergyUpdate(this.energy);
        
        this.player = new Player(this);
        this.projectiles = [];
        this.enemies = [];
        this.particles = [];
        this.particles = [];
        this.powerups = [];
        this.allies = [];
        this.enemyTimer = 0;
        this.lastTime = 0;
        
        this.killCount = 0;
        this.bossActive = false;
        
        this.gameLoop(0);
    }
    
    stop() {
        this.isRunning = false;
        this.callbacks.onGameOver(this.score);
    }
    
    activateUltimate() {
        if (this.energy < 100) return;
        
        this.energy = 0;
        this.callbacks.onEnergyUpdate(this.energy);
        this.shakeTime = 500; // Shake for 500ms
        
        // Destroy all enemies
        this.enemies.forEach(enemy => {
            if (enemy instanceof Boss) {
                // Boss takes damage instead of instant death
                enemy.lives -= 10; // Significantly reduced from 30
                this.createExplosion(enemy.x, enemy.y, '#00f3ff');
                
                if (enemy.lives <= 0) {
                    enemy.markedForDeletion = true;
                    this.score += enemy.score;
                    this.bossActive = false;
                    this.killCount = 0;
                    
                    // Boss Death Drops
                    this.powerups.push(new PowerUp(this, enemy.x - 60, enemy.y, 'spread', true));
                    this.powerups.push(new PowerUp(this, enemy.x, enemy.y, 'missile', true));
                    this.powerups.push(new PowerUp(this, enemy.x + 60, enemy.y, 'laser', true));
                    
                    this.createExplosion(enemy.x, enemy.y, enemy.color);
                }
            } else {
                // Regular enemies die instantly
                enemy.markedForDeletion = true;
                this.createExplosion(enemy.x, enemy.y, '#00f3ff'); // Blue explosion
                this.score += enemy.score;
            }
        });
        this.callbacks.onScoreUpdate(this.score);
    }

    createProjectile(x, y, isEnemy = false, vx = 0, type = 'bullet') {
        this.projectiles.push(new Projectile(this, x, y, isEnemy, vx, type));
    }
    
    createExplosion(x, y, color) {
        for (let i = 0; i < 15; i++) {
            this.particles.push(new Particle(this, x, y, color));
        }
    }

    gameLoop(timestamp) {
        if (!this.isRunning) return;
        let deltaTime = timestamp - this.lastTime;
        if (deltaTime > 50) deltaTime = 50; 
        this.lastTime = timestamp;

        this.update(deltaTime);
        this.draw();

        requestAnimationFrame((t) => this.gameLoop(t));
    }

    update(deltaTime) {
        if (this.shakeTime > 0) this.shakeTime -= deltaTime;
        
        // Background
        this.updateStars();

        if (this.player) this.player.update(deltaTime);

        this.projectiles.forEach(p => p.update(deltaTime));
        this.projectiles = this.projectiles.filter(p => !p.markedForDeletion);

        this.enemies.forEach(e => e.update(deltaTime));
        this.enemies = this.enemies.filter(e => !e.markedForDeletion);
        
        this.particles.forEach(p => p.update());
        this.particles = this.particles.filter(p => !p.markedForDeletion);
        
        this.powerups.forEach(p => p.update(deltaTime));
        this.powerups = this.powerups.filter(p => !p.markedForDeletion);
        
        // Ally Logic
        this.allies.forEach(a => a.update(deltaTime));
        this.allies = this.allies.filter(a => !a.markedForDeletion);
        
        if (this.allyTimer > this.allyInterval) {
            this.allies.push(new Ally(this));
            this.allyTimer = 0;
            this.allyInterval = 15000 + Math.random() * 10000; // 15-25s interval
        } else {
            this.allyTimer += deltaTime;
        }

        // Enemy Spawning Logic
        if (!this.bossActive && !this.bossWarning) {
            if (this.enemyTimer > this.enemyInterval) {
                let type = 'basic';
                const r = Math.random();
                if (r < 0.25) type = 'scout';
                else if (r < 0.40) type = 'heavy';
                
                this.enemies.push(new Enemy(this, type));
                this.enemyTimer = 0;
            } else {
                this.enemyTimer += deltaTime;
            }
        
            // Check for Boss Spawn
            if (this.killCount >= 20) {
                this.startBossWarning();
            }
        } else if (this.bossWarning) {
            this.bossWarningTimer -= deltaTime;
            if (this.bossWarningTimer <= 0) {
                this.bossWarning = false;
                this.spawnBoss();
            }
        } else {
            // While boss is active, maybe spawn weak minions or nothing? 
            // For now, spawn nothing.
        }

        this.checkCollisions();
    }
    
    startBossWarning() {
        this.bossWarning = true;
        this.bossWarningTimer = 3000; // 3 seconds warning
        this.killCount = 0; // Reset so it doesn't trigger again immediately
    }

    spawnBoss() {
        this.bossActive = true;
        this.killCount = 0; 
        this.enemies.push(new Boss(this));
        
        // Notification?
        // Maybe visual warning later
    }

    checkCollisions() {
        // Projectiles vs Enemies & Player
        this.projectiles.forEach(projectile => {
            if (projectile.markedForDeletion) return;

            if (projectile.isEnemy) {
                // Enemy Bullet vs Player
                if (!this.debugMode && this.player && this.checkCollision(this.player, projectile)) {
                    projectile.markedForDeletion = true;
                    this.createExplosion(this.player.x, this.player.y, this.player.color);
                    this.stop();
                }
            } else {
                // Player Bullet vs Enemies
                this.enemies.forEach(enemy => {
                    if (!enemy.markedForDeletion && this.checkCollision(projectile, enemy)) {
                        enemy.lives--;
                        projectile.markedForDeletion = true;
                        
                        // Small hit effect
                        this.createExplosion(projectile.x, projectile.y, '#ffff00');

                        if (enemy.lives <= 0) {
                            enemy.markedForDeletion = true;
                            this.score += enemy.score;
                            this.callbacks.onScoreUpdate(this.score);
                            
                            // Gain Energy
                            if (this.energy < 100) {
                                this.energy = Math.min(100, this.energy + 10);
                                this.callbacks.onEnergyUpdate(this.energy);
                            }
                            
                            // Big explosion
                            this.createExplosion(enemy.x, enemy.y, enemy.color);
                            
                            // Check if Boss
                            if (enemy instanceof Boss) {
                                this.bossActive = false;
                                this.killCount = 0; // Ensure reset
                                
                                // Boss always drops high level powerup (MAX)
                                // Spread them out
                                this.powerups.push(new PowerUp(this, enemy.x - 60, enemy.y, 'spread', true));
                                this.powerups.push(new PowerUp(this, enemy.x, enemy.y, 'missile', true));
                                this.powerups.push(new PowerUp(this, enemy.x + 60, enemy.y, 'laser', true));
                            } else {
                                this.killCount++;
                                // Drop PowerUp (30% Chance)
                                if (Math.random() < 0.3) {
                                    const types = ['spread', 'laser', 'missile'];
                                    // Wingman is now from Ally rescue only
                                    const type = types[Math.floor(Math.random() * types.length)];
                                    this.powerups.push(new PowerUp(this, enemy.x, enemy.y, type));
                                }
                                if (this.enemyInterval > 200) this.enemyInterval -= 5;
                            }
                        }
                    }
                });
            }
        });

        // Player vs Enemies (Crash)
        this.enemies.forEach(enemy => {
            if (!this.debugMode && !enemy.markedForDeletion && this.checkCollision(this.player, enemy)) {
                this.createExplosion(this.player.x, this.player.y, this.player.color);
                this.stop(); 
            }
        });
        
        // Player vs PowerUps
        // ... (existing code)
        
        // Player vs PowerUps
        this.powerups.forEach(powerup => {
            if (!powerup.markedForDeletion && this.checkCollision(this.player, powerup)) {
                powerup.markedForDeletion = true;
                this.player.upgradeWeapon(powerup.type, powerup.isMax);
                // Visual effect for pickup
                this.createExplosion(this.player.x, this.player.y, '#00ff00');
            }
        });
    }

    checkCollision(rect1, rect2) {
        const w1 = rect1.hitboxWidth || rect1.width;
        const h1 = rect1.hitboxHeight || rect1.height;
        const w2 = rect2.hitboxWidth || rect2.width;
        const h2 = rect2.hitboxHeight || rect2.height;

        return (
            rect1.x - w1/2 < rect2.x + w2/2 &&
            rect1.x + w1/2 > rect2.x - w2/2 &&
            rect1.y - h1/2 < rect2.y + h2/2 &&
            rect1.y + h1/2 > rect2.y - h2/2
        );
    }

    draw() {
        this.ctx.save();
        
        // Screen Shake
        if (this.shakeTime > 0) {
            const dx = (Math.random() - 0.5) * 10;
            const dy = (Math.random() - 0.5) * 10;
            this.ctx.translate(dx, dy);
        }
        
        this.ctx.fillStyle = '#0a0a12';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        // Draw Stars
        this.drawStars();
        
        // Lightning Effect during shake
        if (this.shakeTime > 400) {
             this.ctx.strokeStyle = '#00f3ff';
             // ... (lightning code)
             this.ctx.lineWidth = 3;
             this.ctx.shadowBlur = 20;
             this.ctx.shadowColor = '#00f3ff';
             
             this.ctx.beginPath();
             if (this.player) {
                 for (let i=0; i<8; i++) {
                     this.ctx.moveTo(this.player.x, this.player.y);
                     this.ctx.lineTo(Math.random() * this.width, Math.random() * this.height);
                 }
             }
             this.ctx.stroke();
             this.ctx.shadowBlur = 0;
        }
        
        this.projectiles.forEach(p => p.draw(this.ctx));
        this.enemies.forEach(e => e.draw(this.ctx));
        this.particles.forEach(p => p.draw(this.ctx));
        this.powerups.forEach(p => p.draw(this.ctx));
        this.allies.forEach(a => a.draw(this.ctx));
        if (this.player) this.player.draw(this.ctx);
        
        // Warning Overlay
        if (this.bossWarning) {
            this.ctx.save();
            this.ctx.fillStyle = `rgba(255, 0, 0, ${Math.abs(Math.sin(Date.now() / 200)) * 0.5})`;
            this.ctx.fillRect(0, 0, this.width, this.height);
            
            this.ctx.fillStyle = 'red';
            this.ctx.font = 'bold 40px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.shadowBlur = 20;
            this.ctx.shadowColor = 'black';
            this.ctx.fillText("WARNING", this.width/2, this.height/2 - 30);
            this.ctx.font = '30px Arial';
            this.ctx.fillText("BOSS APPROACHING", this.width/2, this.height/2 + 30);
            this.ctx.restore();
        }

        // Debug Indicator
        if (this.debugMode) {
            this.ctx.save();
            this.ctx.fillStyle = '#00ff00';
            this.ctx.font = 'bold 20px Arial';
            this.ctx.textAlign = 'right';
            this.ctx.fillText("GOD MODE ON", this.width - 20, this.height - 20);
            this.ctx.restore();
        }
        
        this.ctx.restore();
    }
}
