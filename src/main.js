import './style.css';
import Game from './game/Game.js';

window.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('game-canvas');
    const startBtn = document.getElementById('start-btn');
    const restartBtn = document.getElementById('restart-btn');
    const scoreEl = document.getElementById('score');
    const finalScoreEl = document.getElementById('final-score');
    const startScreen = document.getElementById('start-screen');
    const gameOverScreen = document.getElementById('game-over-screen');
    const ultBtn = document.getElementById('ultimate-btn');
    const ultFill = ultBtn.querySelector('.fill');

    // Remove hidden class from start screen initially
    startScreen.classList.remove('hidden');
    gameOverScreen.classList.add('hidden');

    const game = new Game(canvas, {
        onScoreUpdate: (score) => {
            scoreEl.textContent = score;
        },
        onGameOver: (finalScore) => {
            finalScoreEl.textContent = finalScore;
            gameOverScreen.classList.remove('hidden');
            ultBtn.classList.remove('ready');
            ultFill.style.height = '0%';
        },
        onEnergyUpdate: (energy) => {
            ultFill.style.height = `${energy}%`;
            if (energy >= 100) {
                ultBtn.classList.add('ready');
            } else {
                ultBtn.classList.remove('ready');
            }
        }
    });

    startBtn.addEventListener('click', () => {
        startScreen.classList.add('hidden');
        game.start();
    });

    ultBtn.addEventListener('click', () => {
        if (ultBtn.classList.contains('ready')) {
            game.activateUltimate();
        }
    });

    restartBtn.addEventListener('click', () => {
        gameOverScreen.classList.add('hidden');
        game.start();
    });
});
