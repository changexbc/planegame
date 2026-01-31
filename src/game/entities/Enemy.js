export default class Enemy {
    constructor(game, type = 'basic') {
        this.game = game;
        this.type = type; // 'basic', 'scout', 'heavy'
        this.width = 50;
        this.height = 50;
        this.x = Math.random() * (game.width - this.width) + this.width / 2;
        this.y = -this.height; 
        
        this.markedForDeletion = false;
        
        // Defaults (Basic)
        this.lives = 2; 
        this.score = 10;
        this.speedY = Math.random() * 0.2 + 0.1;
        this.color = '#ff0055';
        this.shootInterval = Math.random() * 1000 + 1500;
        this.projectileType = 'bullet';

        // Type Specifics
        if (this.type === 'scout') {
            this.width = 30;
            this.height = 30;
            this.lives = 1; // Very weak
            this.score = 20;
            this.speedY = 0.5; // Fast
            this.color = '#00ff00'; // Green
            this.projectileType = 'enemy_fast';
            this.shootInterval = 1000;
        } else if (this.type === 'heavy') {
            this.width = 80;
            this.height = 80;
            this.lives = 8; // Tank
            this.score = 50;
            this.speedY = 0.05; // Very Slow
            this.color = '#ff00ff'; // Purple
            this.projectileType = 'enemy_orb';
            this.shootInterval = 3000;
        }
    }

    update(deltaTime) {
        this.y += this.speedY * deltaTime;

        if (this.y > this.game.height + this.height) {
            this.markedForDeletion = true;
        }
        
        // Shoot
        this.shootTimer += deltaTime;
        if (this.shootTimer > this.shootInterval) {
            this.game.createProjectile(this.x, this.y + this.height/2, true, 0, this.projectileType);
            this.shootTimer = 0;
            this.shootInterval = Math.random() * 1000 + 1500;
            if (this.type === 'scout') this.shootInterval = 1000;
            if (this.type === 'heavy') this.shootInterval = 3000;
        }
    }

    draw(ctx) {
        if (this.game.images.enemy) {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.drawImage(this.game.images.enemy, -this.width / 2, -this.height / 2, this.width, this.height);
            ctx.restore();
        } else {
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.moveTo(this.x - this.width/2, this.y - this.height/2);
            ctx.lineTo(this.x + this.width/2, this.y - this.height/2);
            ctx.lineTo(this.x, this.y + this.height/2);
            ctx.closePath();
            ctx.fill();
        }
        
        // Engine glow
        ctx.fillStyle = '#ff0055';
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#ff0055';
        ctx.fillRect(this.x - 3, this.y - this.height/2 - 5, 6, 5);
        ctx.shadowBlur = 0;
    }
}
