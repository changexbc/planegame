export default class Boss {
    constructor(game) {
        this.game = game;
        this.width = 160; // Bigger size
        this.height = 140;
        this.x = game.width / 2;
        this.y = -this.height;
        this.speedY = 0.5; // Entry speed
        this.speedX = 1;   // Horizontal patrol speed
        
        this.markedForDeletion = false;
        this.lives = 500; // Tanky
        this.maxLives = 500;
        this.score = 5000;
        this.color = '#ff0000';
        this.raged = false;
        
        // State
        this.entered = false; // Has fully entered the screen?
        this.angle = 0; // For sine wave movement
        
        // Attack Phases
        this.phases = ['spread', 'nova', 'spiral', 'beam', 'targeted'];
        this.currentPhase = 'spread';
        this.phaseTimer = 0;
        this.phaseDuration = 4000;  
        
        // Shooting
        this.shootTimer = 0;
        this.currentAngle = 0; 
        
        // Charging
        this.isCharging = false;
        this.chargeCurrent = 0;
        this.chargeDuration = 1500; // 1.5s warning
    }

    update(deltaTime) {
        // Rage Trigger (Half Health)
        if (!this.raged && this.lives <= this.maxLives * 0.5) {
            this.raged = true;
            this.currentPhase = 'beam';
            this.phaseTimer = 0;
            this.shootTimer = 0;
            this.isCharging = false; 
            this.beamFireTimer = 0;
            this.game.createExplosion(this.x, this.y, '#ff0000');
        }

        // Entry phase
        if (!this.entered) {
            this.y += this.speedY * deltaTime;
            if (this.y >= 100) { 
                this.entered = true;
            }
        } else {
            // Patrol phase 
            if (!this.isCharging) {
                this.angle += 0.001 * deltaTime;
                this.x = (this.game.width / 2) + Math.sin(this.angle) * (this.game.width / 2 - 120);
                // Move up and down significantly (amplitude 100px, centering at y=150)
                this.y = 150 + Math.sin(this.angle * 1.3) * 100; 
            } else {
                // Vibrate
                this.x += (Math.random() - 0.5) * 4;
                this.y += (Math.random() - 0.5) * 4;
            }
        }

        // Phase Logic
        this.phaseTimer += deltaTime;
        let currentDuration = this.phaseDuration;
        if (this.currentPhase === 'beam') currentDuration = 5000; 
        
        if (this.phaseTimer > currentDuration) {
            this.phaseTimer = 0;
            const nextIndex = (this.phases.indexOf(this.currentPhase) + 1) % this.phases.length;
            this.currentPhase = this.phases[nextIndex];
            
            this.isCharging = false;
            this.chargeCurrent = 0;
            this.currentAngle = 0;
        }

        // Shooting / Action Logic
        this.shootTimer += deltaTime;
        
        if (this.currentPhase === 'spread') {
             if (this.shootTimer > 800) { 
                 this.shootSpread();
                 this.shootTimer = 0;
             }
        } else if (this.currentPhase === 'nova') {
             if (this.shootTimer > 1500) {
                 this.shootNova();
                 this.shootTimer = 0;
             }
        } else if (this.currentPhase === 'spiral') {
            if (this.shootTimer > 100) {
                this.shootSpiral();
                this.shootTimer = 0;
            }
        } else if (this.currentPhase === 'targeted') {
             if (this.shootTimer > 800) {
                 this.shootTargeted();
                 this.shootTimer = 0;
             }
        } else if (this.currentPhase === 'beam') {
            // Beam Logic: Charge -> Sustain Fire
            if (this.shootTimer < this.chargeDuration) {
                // Charging
                this.isCharging = true;
                this.chargeCurrent = this.shootTimer; 
            } else if (this.shootTimer < this.chargeDuration + 3000) {
                // Firing Sustain
                this.isCharging = false;
                
                if (!this.beamFireTimer) this.beamFireTimer = 0;
                this.beamFireTimer += deltaTime;
                
                if (this.beamFireTimer > 50) { // Fire every 50ms
                    this.shootBeam();
                    this.beamFireTimer = 0;
                }
            }
        }
    }

    draw(ctx) {
        if (this.game.images.boss) {
            ctx.save();
            ctx.translate(this.x, this.y);
            // Draw image centered
            ctx.drawImage(this.game.images.boss, -this.width / 2, -this.height / 2, this.width, this.height);
            
            // Draw Charging Effect
            if (this.isCharging) {
                const ratio = this.chargeCurrent / this.chargeDuration;
                ctx.fillStyle = `rgba(255, 0, 0, ${ratio * 0.8})`;
                ctx.beginPath();
                ctx.arc(0, 0, 20 + ratio * 40, 0, Math.PI*2); // Growing sphere
                ctx.fill();
                
                // Gathering particles
                // Simplified drawing directly here
                for(let i=0; i<5; i++) {
                     const ang = Math.random() * Math.PI * 2;
                     const rad = 60 * (1-ratio) + 20;
                     ctx.fillStyle = '#ffffff';
                     ctx.fillRect(Math.cos(ang)*rad, Math.sin(ang)*rad, 4, 4);
                }
            }
            
            ctx.restore();
        } else {
             // Fallback
            ctx.fillStyle = this.color;
            ctx.fillRect(this.x - this.width/2, this.y - this.height/2, this.width, this.height);
        }
        
        // Health bar
        // Fix: Use maxLives for percentage, reduce width
        const hpPercent = this.lives / this.maxLives;
        const barWidth = 60; // Shorter
        ctx.fillStyle = 'gray';
        ctx.fillRect(this.x - barWidth/2, this.y - this.height/2 - 20, barWidth, 6);
        ctx.fillStyle = '#ff0000';
        ctx.fillRect(this.x - barWidth/2, this.y - this.height/2 - 20, barWidth * hpPercent, 6);
    }
    
    shootSpread() {
        const startX = this.x;
        const startY = this.y + this.height/2;
        
        // 11-way spread (Very Dense)
        [-0.5, -0.4, -0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3, 0.4, 0.5].forEach(angle => {
            this.game.createProjectile(startX, startY, true, angle, 'bullet');
        });
    }

    shootNova() {
        // Ring of fire - Denser
        const count = 24;
        for (let i = 0; i < count; i++) {
            // ... (unused loop in current impl)
        }
        
        // Revised Nova: Denser wide spray of ORBS
        [-1.2, -1, -0.8, -0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.8, 1, 1.2].forEach(vx => {
             this.game.createProjectile(this.x, this.y + this.height/2, true, vx, 'enemy_orb');
        });
    }
    
    shootSpiral() {
        this.currentAngle += 0.5; // Rotate
        const vx = Math.cos(this.currentAngle) * 0.3;
        const vy = Math.sin(this.currentAngle) * 0.3; // Allow firing upwards/sideways too?
        // Game only handles enemy vy > 0 usually, but let's see. 
        // Projectile.js update logic for enemy uses 'speed' and 'vy=0' by default.
        // We need to pass custom VX/VY if possible.
        // Currently createProjectile only takes VX. 
        // Let's hack it: Standard enemy bullets only use VY=speed.
        // We might need to upgrade createProjectile to support full vector for enemies too.
        // For now, let's just do a wide fan downwards to simulate "spiral-like" or just waviness.
        
        const wave = Math.sin(this.currentAngle) * 0.5;
        this.game.createProjectile(this.x, this.y + this.height/2, true, wave, 'bullet');
    }
    
    shootTargeted() {
         if (!this.game.player) return;
         
         const dx = this.game.player.x - this.x;
         const dy = this.game.player.y - this.y;
         const angle = Math.atan2(dy, dx); // Angle to player
         
         const aimVx = (dx / dy) * 0.4; 
         
         this.game.createProjectile(this.x, this.y + this.height/2, true, aimVx, 'bullet');
    }
    
    shootBeam() {
        // Fire huge beam
        this.game.createProjectile(this.x, this.y + this.height/2, true, 0, 'boss_beam');
        
        // Screen shake
        this.game.shakeTime = 300;
    }
}
