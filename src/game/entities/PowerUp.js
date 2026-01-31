export default class PowerUp {
    constructor(game, x, y, type) {
        this.game = game;
        this.x = x;
        this.y = y;
        this.width = 30;
        this.height = 30;
        this.speedY = 2; 
        this.markedForDeletion = false;
        
        // Types: 'spread', 'laser', 'missile'
        this.type = type || 'spread';
        
        // Animation
        this.blinkTimer = 0;
        this.opacity = 1;

        // Visual properties based on type
        if (this.type === 'spread') {
            this.color = '#ffff00'; // Yellow
            this.text = 'S';
        } else if (this.type === 'laser') {
            this.color = '#00ffff'; // Cyan
            this.text = 'L';
        } else if (this.type === 'missile') {
            this.color = '#00ff00'; // Green
            this.text = 'M';
        }
    }

    update(deltaTime) {
        this.y += this.speedY * (deltaTime / 16);

        if (this.y > this.game.height) {
            this.markedForDeletion = true;
        }
        
        // Blink effect
        this.blinkTimer += deltaTime;
        this.opacity = 0.5 + Math.abs(Math.sin(this.blinkTimer / 200)) * 0.5;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;
        
        ctx.translate(this.x, this.y);
        
        // Draw box
        ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);
        
        // Draw text
        ctx.fillStyle = 'black';
        ctx.font = 'bold 20px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowBlur = 0;
        ctx.fillText(this.text, 0, 2);
        
        ctx.restore();
    }
}
