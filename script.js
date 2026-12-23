
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const coinText = document.getElementById("coins");
const fuelText = document.getElementById("fuel");
const distanceText = document.getElementById("distance");

let car = {
    x: 150,
    y: 250,
    speed: 0,
    angle: 0
};

let camera = 0;
let coins = 0;
let fuel = 100;
let distance = 0;
let gameOver = false;

let gas = false;
let brake = false;

let coinPositions = [];

for (let i = 0; i < 100; i++) {
    coinPositions.push({
        x: 400 + i * 180,
        collected: false
    });
}

function terrain(x) {
    return 340
        + Math.sin(x * 0.008) * 45
        + Math.sin(x * 0.018) * 20
        + Math.sin(x * 0.003) * 35;
}

function drawBackground() {
    ctx.fillStyle = "#87CEEB";
    ctx.fillRect(0, 0, 900, 450);

    // Sun
    ctx.fillStyle = "#FFD700";
    ctx.beginPath();
    ctx.arc(750, 75, 35, 0, Math.PI * 2);
    ctx.fill();

    // Mountains
    ctx.fillStyle = "#78909C";

    for (let i = 0; i < 8; i++) {
        let x = i * 180 - (camera * 0.3) % 180;

        ctx.beginPath();
        ctx.moveTo(x, 300);
        ctx.lineTo(x + 90, 120);
        ctx.lineTo(x + 180, 300);
        ctx.fill();
    }
}

function drawTerrain() {
    ctx.beginPath();
    ctx.moveTo(0, 450);

    for (let x = 0; x <= 900; x += 5) {
        let worldX = x + camera;
        ctx.lineTo(x, terrain(worldX));
    }

    ctx.lineTo(900, 450);
    ctx.closePath();

    ctx.fillStyle = "#4caf50";
    ctx.fill();

    ctx.strokeStyle = "#245c24";
    ctx.lineWidth = 5;
    ctx.stroke();
}

function drawCar() {
    let ground = terrain(car.x);

    car.y = ground - 28;

    let slope = terrain(car.x + 10) -
                terrain(car.x - 10);

    car.angle = Math.atan2(slope, 20);

    ctx.save();

    ctx.translate(150, car.y - 10);
    ctx.rotate(car.angle);

    // Car body
    ctx.fillStyle = "#e63946";
    ctx.fillRect(-35, -18, 75, 22);

    // Car roof
    ctx.fillStyle = "#ffb703";
    ctx.fillRect(-18, -35, 32, 20);

    // Window
    ctx.fillStyle = "#caf0f8";
    ctx.fillRect(-13, -31, 22, 12);

    // Wheels
    for (let x of [-22, 25]) {
        ctx.fillStyle = "#111";
        ctx.beginPath();
        ctx.arc(x, 7, 12, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#aaa";
        ctx.beginPath();
        ctx.arc(x, 7, 5, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.restore();
}

function drawCoins() {
    coinPositions.forEach(coin => {
        if (coin.collected) return;

        let x = coin.x - camera;

        if (x > -20 && x < 920) {
            let y = terrain(coin.x) - 65;

            ctx.fillStyle = "#FFD700";
            ctx.beginPath();
            ctx.arc(x, y, 10, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = "#b8860b";
            ctx.lineWidth = 3;
            ctx.stroke();
        }

        if (Math.abs(coin.x - car.x) < 22) {
            coin.collected = true;
            coins++;
        }
    });
}

function update() {
    if (gameOver) return;

    if (gas && fuel > 0) {
        car.speed += 0.12;
        fuel -= 0.025;
    }

    if (brake) {
        car.speed -= 0.15;
    }

    car.speed *= 0.99;
    car.speed = Math.max(-2, Math.min(car.speed, 7));

    car.x += car.speed;

    camera = Math.max(0, car.x - 150);

    distance = Math.floor(car.x / 10);

    if (fuel <= 0 || car.y < -100) {
        gameOver = true;
    }

    coinText.textContent = coins;
    fuelText.textContent = Math.max(0, Math.floor(fuel));
    distanceText.textContent = distance;
}

function draw() {
    drawBackground();
    drawTerrain();
    drawCoins();
    drawCar();

    if (gameOver) {
        ctx.fillStyle = "rgba(0,0,0,0.7)";
        ctx.fillRect(0, 0, 900, 450);

        ctx.fillStyle = "white";
        ctx.font = "bold 45px Arial";
        ctx.textAlign = "center";
        ctx.fillText("GAME OVER!", 450, 200);

        ctx.font = "25px Arial";
        ctx.fillText("Press RESTART to play again", 450, 250);
    }
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// Keyboard controls
document.addEventListener("keydown", e => {
    if (e.key === "ArrowRight") gas = true;
    if (e.key === "ArrowLeft") brake = true;
});

document.addEventListener("keyup", e => {
    if (e.key === "ArrowRight") gas = false;
    if (e.key === "ArrowLeft") brake = false;
});

// Button controls
const gasButton = document.getElementById("gas");
const brakeButton = document.getElementById("brake");

gasButton.addEventListener("pointerdown", () => gas = true);
gasButton.addEventListener("pointerup", () => gas = false);
gasButton.addEventListener("pointerleave", () => gas = false);
gasButton.addEventListener("pointercancel", () => gas = false);

brakeButton.addEventListener("pointerdown", () => brake = true);
brakeButton.addEventListener("pointerup", () => brake = false);
brakeButton.addEventListener("pointerleave", () => brake = false);
brakeButton.addEventListener("pointercancel", () => brake = false);

function restartGame() {
    car = {
        x: 150,
        y: 250,
        speed: 0,
        angle: 0
    };

    camera = 0;
    coins = 0;
    fuel = 100;
    distance = 0;
    gameOver = false;
    gas = false;
    brake = false;

    coinPositions.forEach(coin => coin.collected = false);
}

document.getElementById("restart")
    .addEventListener("click", restartGame);

gameLoop();
