export default class Projectile {
    constructor(game, x, y, isEnemy = false, vx = 0, type = 'bullet') {
        this.game = game;
        this.type = type; // 'bullet', 'laser', 'missile'
        this.x = x;
        this.y = y;
        this.width = 4;
        this.height = 20;
        this.isEnemy = isEnemy;
        this.vx = vx;
        this.vy = 0; // Vertical velocity for custom logic (missiles)
        this.markedForDeletion = false;
        
        // Defaults
        this.speed = isEnemy ? 0.4 : 0.8;
        this.color = isEnemy ? '#ff0055' : '#ffff00';

        if (this.type === 'laser') {
            this.speed = 2.0; // Very fast
            this.color = '#00ffff';
            this.width = 6;
            this.height = 40;
        } else if (this.type === 'missile') {
            this.speed = 0.6;
            this.color = '#00ff00';
            this.width = 8;
            this.height = 16;
            this.vy = -0.2; // Initial upward push
        } else if (this.type === 'boss_beam') {
            this.speed = 1.0; 
            this.color = '#00eaff'; // Blue
            this.width = 30; // Thinner
            this.height = 400; // Very long
            this.vx = 0;
            this.isBeam = true; 
        } else if (this.type === 'enemy_orb') {
            this.speed = 0.3; // Slow
            this.color = '#ff00ff'; // Purple
            this.width = 20;
            this.height = 20;
            this.isOrb = true;
        } else if (this.type === 'enemy_fast') {
            this.speed = 0.8; // Fast
            this.color = '#00ff00'; // Green
            this.width = 4;
            this.height = 25;
        }
    }

    update(deltaTime) {
        if (this.isEnemy) {
            this.y += this.speed * deltaTime;
             // Enemy missile logic could be added here later
             this.x += this.vx * deltaTime;
             if (this.y > this.game.height) this.markedForDeletion = true;
        } else {
            // Player Projectiles
            if (this.type === 'missile') {
                this.updateMissile(deltaTime);
            } else if (this.type === 'laser') {
                this.y -= this.speed * deltaTime;
                this.x += this.vx * deltaTime; // Lasers might spread slightly
            } else {
                 // Standard Bullet
                 this.y -= this.speed * deltaTime;
                 this.x += this.vx * deltaTime;
            }
            
            if (this.y + this.height < 0 || this.y > this.game.height || this.x < 0 || this.x > this.game.width) {
                 this.markedForDeletion = true;
            }
        }
    }

    updateMissile(deltaTime) {
        // Find nearest enemy
        let nearestDist = Infinity;
        let target = null;
        
        this.game.enemies.forEach(enemy => {
            if (!enemy.markedForDeletion) {
                const dx = enemy.x - this.x;
                const dy = enemy.y - this.y;
                const dist = Math.sqrt(dx*dx + dy*dy);
                if (dist < nearestDist) {
                    nearestDist = dist;
                    target = enemy;
                }
            }
        });
        
        if (target) {
            // Steering behavior
            const dx = target.x - this.x;
            const dy = target.y - this.y;
            const angle = Math.atan2(dy, dx);
            
            // Current velocity vector normalization could be better, 
            // but let's just adjust vx/vy towards target
            const turnSpeed = 0.002 * deltaTime;
            
            this.vx += Math.cos(angle) * turnSpeed;
            this.vy += Math.sin(angle) * turnSpeed;
        } else {
             this.vy -= 0.001 * deltaTime; // Accelerate up if no target
        }
        
        // Cap max speed
        const currentSpeed = Math.sqrt(this.vx*this.vx + this.vy*this.vy);
        if (currentSpeed > this.speed) {
            const ratio = this.speed / currentSpeed;
            this.vx *= ratio;
            this.vy *= ratio;
        }

        this.x += this.vx * deltaTime;
        this.y += this.vy * deltaTime;
    }

    draw(ctx) {
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        
        ctx.fillRect(this.x - this.width/2, this.y - this.height/2, this.width, this.height);
        
        ctx.shadowBlur = 0;
    }
}
