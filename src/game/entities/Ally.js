export default class Ally {
    constructor(game) {
        this.game = game;
        this.width = 40;
        this.height = 40;
        this.hitboxWidth = 60; // Bigger hitbox for easier rescue
        this.hitboxHeight = 60;
        this.y = Math.random() * (this.game.height * 0.5); // Top half
        
        // Randomly spawn left or right
        if (Math.random() < 0.5) {
            this.x = -this.width;
            this.speedX = 2; // Move right
        } else {
            this.x = this.game.width + this.width;
            this.speedX = -2; // Move left
        }
        
        this.speedY = Math.sin(0) * 0.5; // Slight hover
        this.angle = 0;
        
        this.markedForDeletion = false;
        this.color = '#00ff00';
    }

    update(deltaTime) {
        // Magnet Logic
        if (this.game.player && !this.game.player.markedForDeletion) {
            const dx = this.game.player.x - this.x;
            const dy = this.game.player.y - this.y;
            const dist = Math.sqrt(dx*dx + dy*dy);
            
            if (dist < 250) { // Magnet range
                this.x += dx * 0.05; // Lerp towards player
                this.y += dy * 0.05;
                
                // Also shrink slightly to look like being absorbed? Optional.
                // Just moving fast is enough.
                return; // Skip normal movement
            }
        }

        this.x += this.speedX;
        this.y += Math.sin(this.angle) * 0.5;
        this.angle += 0.05;

        // Bounds check
        if (this.x > this.game.width + 100 || this.x < -100) {
            this.markedForDeletion = true;
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        
        // Draw Friendly Ship (Green Arrowish)
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.moveTo(0, -20);
        ctx.lineTo(15, 10);
        ctx.lineTo(0, 5);
        ctx.lineTo(-15, 10);
        ctx.closePath();
        ctx.fill();
        
        // Engine
        ctx.fillStyle = '#00ffff';
        ctx.fillRect(-5, 10, 10, 5);
        
        // SOS Text
        ctx.fillStyle = 'white';
        ctx.font = '10px Arial';
        ctx.textAlign = 'center';
        ctx.fillText("HELP", 0, -25);
        
        ctx.restore();
    }
}
