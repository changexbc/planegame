export default class Player {
    constructor(game) {
        this.game = game;
        this.width = 60;
        this.height = 80;
        // Smaller hitbox for better gameplay feel
        this.hitboxWidth = 25; 
        this.hitboxHeight = 40;
        this.x = game.width / 2;
        this.y = game.height - 100;
        this.speed = 0.5; // px per ms
        
        this.projectiles = [];
        // Cooldown in ms
        this.shootInterval = 150; 
        this.shootTimer = 0;
        
        this.color = '#00f3ff';
        this.weaponLevel = 1; 
        this.weaponType = 'spread'; // 'spread', 'laser', 'missile'
        
        this.wingmen = 0; // 0, 1, or 2
        this.maxWingmen = 2;
    }
    
    addWingman() {
        if (this.wingmen < this.maxWingmen) {
            this.wingmen++;
        } else {
            // Already maxed, maybe score bonus?
            this.game.score += 500;
        }
    }

    update(deltaTime) {
        // Movement
        const keys = this.game.input.keys;
        if (keys.has('ArrowUp') || keys.has('KeyW')) this.y -= this.speed * deltaTime;
        if (keys.has('ArrowDown') || keys.has('KeyS')) this.y += this.speed * deltaTime;
        if (keys.has('ArrowLeft') || keys.has('KeyA')) this.x -= this.speed * deltaTime;
        if (keys.has('ArrowRight') || keys.has('KeyD')) this.x += this.speed * deltaTime;

        // Boundary checks
        if (this.x < this.width/2) this.x = this.width/2;
        if (this.x > this.game.width - this.width/2) this.x = this.game.width - this.width/2;
        if (this.y < this.height/2) this.y = this.height/2;
        if (this.y > this.game.height - this.height/2) this.y = this.game.height - this.height/2;

        // Handle shooting cooldown
        if (this.shootTimer > 0) {
            this.shootTimer -= deltaTime;
        } else {
            this.shoot();
            this.shootTimer = this.shootInterval;
        }
    }
    
    upgradeWeapon(type, isMax = false) {
        if (type && this.weaponType !== type) {
            this.weaponType = type;
            this.weaponLevel = isMax ? 5 : 1;
        } else {
            if (isMax) {
                this.weaponLevel = 5;
            } else if (this.weaponLevel < 5) {
                this.weaponLevel++;
            }
        }
    }

    draw(ctx) {
        // Draw Player Image
        if (this.game.images.player) {
            ctx.save();
            ctx.translate(this.x, this.y);
            // Draw image centered
            ctx.drawImage(this.game.images.player, -this.width / 2, -this.height / 2, this.width, this.height);
            ctx.restore();
        } else {
            // Fallback if image not loaded
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.rect(this.x - this.width/2, this.y - this.height/2, this.width, this.height);
            ctx.fill();
        }
        
        // Engine Flame (Positioned at bottom of ship)
        if (Math.random() > 0.5) {
            ctx.fillStyle = '#00f3ff'; // Changed to cyan to match ship
            ctx.beginPath();
            ctx.moveTo(this.x - 5, this.y + this.height / 2 - 10);
            ctx.lineTo(this.x + 5, this.y + this.height / 2 - 10);
            ctx.lineTo(this.x, this.y + this.height / 2 + Math.random() * 20 + 5);
            ctx.closePath();
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#00f3ff';
            ctx.fill();
            ctx.shadowBlur = 0;
        }

        // Draw Wingmen
        if (this.wingmen > 0) {
            ctx.fillStyle = '#00ffff';
            
            // Left Wingman
            ctx.save();
            ctx.translate(this.x - 40, this.y + 10);
            ctx.beginPath();
            ctx.moveTo(0, -10);
            ctx.lineTo(-10, 10);
            ctx.lineTo(10, 10);
            ctx.closePath();
            ctx.fill();
            // Flame
            ctx.fillStyle = '#ff6600';
            ctx.fillRect(-3, 10, 6, 8);
            ctx.restore();
        }
        
        if (this.wingmen > 1) {
            ctx.fillStyle = '#00ffff';
            
            // Right Wingman
            ctx.save();
            ctx.translate(this.x + 40, this.y + 10);
            ctx.beginPath();
            ctx.moveTo(0, -10);
            ctx.lineTo(-10, 10);
            ctx.lineTo(10, 10);
            ctx.closePath();
            ctx.fill();
            // Flame
            ctx.fillStyle = '#ff6600';
            ctx.fillRect(-3, 10, 6, 8);
            ctx.restore();
        }
    }

    shoot() {
        if (!this.game) return;

        const level = this.weaponLevel;
        
        if (this.weaponType === 'spread') {
            this.game.createProjectile(this.x, this.y - this.height/2, false, 0, 'bullet');
            
            if (level >= 2) {
                this.game.createProjectile(this.x - 10, this.y - this.height/2, false, -0.1, 'bullet');
                this.game.createProjectile(this.x + 10, this.y - this.height/2, false, 0.1, 'bullet');
            }
            if (level >= 3) {
                 this.game.createProjectile(this.x - 20, this.y - this.height/2, false, -0.2, 'bullet');
                 this.game.createProjectile(this.x + 20, this.y - this.height/2, false, 0.2, 'bullet');
            }
            if (level >= 4) {
                 this.game.createProjectile(this.x - 30, this.y - this.height/2, false, -0.3, 'bullet');
                 this.game.createProjectile(this.x + 30, this.y - this.height/2, false, 0.3, 'bullet');
            }
            if (level >= 5) {
                 this.game.createProjectile(this.x - 40, this.y - this.height/2, false, -0.4, 'bullet');
                 this.game.createProjectile(this.x + 40, this.y - this.height/2, false, 0.4, 'bullet');
            }
            
        } else if (this.weaponType === 'laser') {
            // Lasers are fast and straight
            this.game.createProjectile(this.x, this.y - this.height/2, false, 0, 'laser');
            
            if (level >= 2) {
                this.game.createProjectile(this.x - 15, this.y - this.height/2, false, 0, 'laser');
                this.game.createProjectile(this.x + 15, this.y - this.height/2, false, 0, 'laser');
            }
            if (level >= 3) {
                // Center double fire
                this.game.createProjectile(this.x - 5, this.y - this.height/2, false, 0, 'laser');
                this.game.createProjectile(this.x + 5, this.y - this.height/2, false, 0, 'laser');
            }
            if (level >= 4) {
                 this.game.createProjectile(this.x - 25, this.y - this.height/2, false, 0, 'laser');
                 this.game.createProjectile(this.x + 25, this.y - this.height/2, false, 0, 'laser');
            }
            if (level >= 5) {
                 // Massive barrage
                 this.game.createProjectile(this.x - 35, this.y - this.height/2, false, 0, 'laser');
                 this.game.createProjectile(this.x + 35, this.y - this.height/2, false, 0, 'laser');
            }

        } else if (this.weaponType === 'missile') {
            // Missiles steer towards enemies
            this.game.createProjectile(this.x, this.y - this.height/2, false, 0, 'missile');
            
            if (level >= 2) {
                this.game.createProjectile(this.x, this.y - this.height/2, false, -0.1, 'missile'); // Leftish
                this.game.createProjectile(this.x, this.y - this.height/2, false, 0.1, 'missile');  // Rightish
            }
            if (level >= 3) {
                this.game.createProjectile(this.x, this.y - this.height/2, false, -0.2, 'missile');
                this.game.createProjectile(this.x, this.y - this.height/2, false, 0.2, 'missile');
            }
             if (level >= 4) {
                this.game.createProjectile(this.x, this.y - this.height/2, false, -0.3, 'missile');
                this.game.createProjectile(this.x, this.y - this.height/2, false, 0.3, 'missile');
            }
            if (level >= 5) {
                this.game.createProjectile(this.x, this.y - this.height/2, false, -0.4, 'missile');
                this.game.createProjectile(this.x, this.y - this.height/2, false, 0.4, 'missile');
            }
        }

        // Wingmen Fire (Straight Lasers)
        if (this.wingmen > 0) {
            this.game.createProjectile(this.x - 40, this.y, false, 0, 'laser');
        }
        if (this.wingmen > 1) {
            this.game.createProjectile(this.x + 40, this.y, false, 0, 'laser');
        }
    }


}
