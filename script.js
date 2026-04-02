const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');

// 게임 상태 변수
let score = 0;
let startTime = Date.now();
let lastZombieTime = Date.now();
let isGameOver = false;

// 캐릭터 (파란 원)
const player = {
    x: 300,
    y: 200,
    radius: 15,
    color: '#3498db'
};

// 좀비 목록 (빨간 사각형)
let zombies = [];
const zombieSize = 30;
const zombieSpeed = 1.5;

// 마우스 위치 업데이트
canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    player.x = e.clientX - rect.left;
    player.y = e.clientY - rect.top;
});

// 좀비 생성 함수
function spawnZombie() {
    let zX, zY;
    // 플레이어와 너무 가깝지 않은 곳에 생성
    do {
        zX = Math.random() * (canvas.width - zombieSize);
        zY = Math.random() * (canvas.height - zombieSize);
    } while (Math.hypot(zX - player.x, zY - player.y) < 150);

    zombies.push({ x: zX, y: zY });
}

// 초기 좀비 1개 생성
spawnZombie();

function update() {
    if (isGameOver) return;

    const currentTime = Date.now();
    score = Math.floor((currentTime - startTime) / 1000);
    scoreElement.innerText = `버틴 시간: ${score}초`;

    // 10초마다 좀비 추가
    if (currentTime - lastZombieTime >= 10000) {
        spawnZombie();
        lastZombieTime = currentTime;
    }

    // 좀비 이동 로직
    zombies.forEach(zombie => {
        const dx = player.x - (zombie.x + zombieSize / 2);
        const dy = player.y - (zombie.y + zombieSize / 2);
        const distance = Math.sqrt(dx * dx + dy * dy);

        // 플레이어를 향해 서서히 이동
        if (distance > 0) {
            zombie.x += (dx / distance) * zombieSpeed;
            zombie.y += (dy / distance) * zombieSpeed;
        }

        // 충돌 판정 (원과 사각형의 충돌)
        const closestX = Math.max(zombie.x, Math.min(player.x, zombie.x + zombieSize));
        const closestY = Math.max(zombie.y, Math.min(player.y, zombie.y + zombieSize));
        const distToCollision = Math.hypot(player.x - closestX, player.y - closestY);

        if (distToCollision < player.radius) {
            gameOver();
        }
    });

    draw();
    requestAnimationFrame(update);
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 플레이어 그리기
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
    ctx.fillStyle = player.color;
    ctx.fill();
    ctx.closePath();

    // 좀비들 그리기
    ctx.fillStyle = '#e74c3c';
    zombies.forEach(zombie => {
        ctx.fillRect(zombie.x, zombie.y, zombieSize, zombieSize);
    });
}

function gameOver() {
    isGameOver = true;
    alert(`게임 오버! 총 ${score}초 동안 버텼습니다.`);
    location.reload(); // 페이지 새로고침으로 게임 재시작
}

// 게임 루프 시작
update();