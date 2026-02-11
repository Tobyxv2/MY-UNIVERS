/* ========================================
   EDITABLE CONFIGURATION
   ======================================== */

const CONFIG = {
    name: "Hartoo 👸❤️",
    birthday: "14/02", // DD/MM format
    musicPath: "ordinary.mp3", // اسم ملف الأغنية
    loveMessage: `When you entered my life, everything changed.
    
You became the calm in my chaos, the light in my darkness.

In a universe of billions, you are the rarest star.

You are everything but ordinary.

You are my gravity, pulling me toward peace.

You are my miracle, my forever.`,
    
    // Performance settings
    particleCount: {
        desktop: 5000,
        mobile: 2000
    }
};

/* ========================================
   GLOBAL VARIABLES
   ======================================== */

let currentSection = 'gate';
let audioContext, audioElement, audioSource, gainNode;
let incorrectAttempts = 0;
let musicStarted = false;

// Device detection
const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
const particleCount = isMobile ? CONFIG.particleCount.mobile : CONFIG.particleCount.desktop;

/* ========================================
   CUSTOM CURSOR (Desktop Only)
   ======================================== */

if (!isMobile) {
    const cursor = document.querySelector('.custom-cursor');
    const cursorGlow = document.querySelector('.cursor-glow');
    
    document.addEventListener('mousemove', (e) => {
        cursor.style.left = e.clientX + 'px';
        cursor.style.top = e.clientY + 'px';
        cursorGlow.style.left = e.clientX + 'px';
        cursorGlow.style.top = e.clientY + 'px';
    });
}

/* ========================================
   AUDIO SYSTEM
   ======================================== */


function initAudio() {
    if (!CONFIG.musicPath) return;
    
    audioElement = new Audio(CONFIG.musicPath);
    audioElement.loop = true;
    audioElement.volume = 0;
    
    // Web Audio API for advanced control
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    audioSource = audioContext.createMediaElementSource(audioElement);
    gainNode = audioContext.createGain();
    
    audioSource.connect(gainNode);
    gainNode.connect(audioContext.destination);
    gainNode.gain.value = 0;
}

function startMusic() {
    if (!audioElement || musicStarted) return;
    
    audioElement.play().then(() => {
        musicStarted = true;
        document.querySelector('.audio-player').classList.remove('hidden');
        fadeInMusic(0.6, 3000);
    }).catch(err => console.log('Audio play failed:', err));
}

function fadeInMusic(targetVolume, duration) {
    if (!gainNode) return;
    const startVolume = gainNode.gain.value;
    const startTime = audioContext.currentTime;
    
    gainNode.gain.linearRampToValueAtTime(targetVolume, startTime + duration / 1000);
}

function fadeOutMusic(duration) {
    if (!gainNode) return;
    const startTime = audioContext.currentTime;
    gainNode.gain.linearRampToValueAtTime(0, startTime + duration / 1000);
}

function setMusicVolume(volume) {
    if (!gainNode) return;
    gainNode.gain.linearRampToValueAtTime(volume, audioContext.currentTime + 0.5);
}

// Audio player controls
document.querySelector('.audio-toggle')?.addEventListener('click', () => {
    if (!audioElement) return;
    
    if (audioElement.paused) {
        audioElement.play();
        document.querySelector('.play-icon').classList.add('hidden');
        document.querySelector('.pause-icon').classList.remove('hidden');
    } else {
        audioElement.pause();
        document.querySelector('.play-icon').classList.remove('hidden');
        document.querySelector('.pause-icon').classList.add('hidden');
    }
});

// Update progress bar
setInterval(() => {
    if (audioElement && !audioElement.paused) {
        const progress = (audioElement.currentTime / audioElement.duration) * 100;
        document.querySelector('.audio-progress-bar').style.width = progress + '%';
    }
}, 100);

/* ========================================
   GATE SECTION - Birthday Input
   ======================================== */


// Gate starfield canvas
const gateCanvas = document.getElementById('gate-canvas');
const gateCtx = gateCanvas.getContext('2d');
let gateStars = [];

function initGateCanvas() {
    gateCanvas.width = window.innerWidth;
    gateCanvas.height = window.innerHeight;
    
    // Create stars
    for (let i = 0; i < 200; i++) {
        gateStars.push({
            x: Math.random() * gateCanvas.width,
            y: Math.random() * gateCanvas.height,
            radius: Math.random() * 2,
            opacity: Math.random(),
            twinkleSpeed: Math.random() * 0.02
        });
    }
}

function animateGateStars() {
    if (currentSection !== 'gate') return;
    
    gateCtx.fillStyle = '#050510';
    gateCtx.fillRect(0, 0, gateCanvas.width, gateCanvas.height);
    
    gateStars.forEach(star => {
        star.opacity += star.twinkleSpeed;
        if (star.opacity > 1 || star.opacity < 0) {
            star.twinkleSpeed *= -1;
        }
        
        gateCtx.beginPath();
        gateCtx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        gateCtx.fillStyle = `rgba(255, 255, 255, ${star.opacity})`;
        gateCtx.fill();
    });
    
    requestAnimationFrame(animateGateStars);
}

// Date input formatting
const dateInput = document.getElementById('date-input');
dateInput.addEventListener('input', (e) => {
    let value = e.target.value.replace(/\D/g, '');
    
    if (value.length >= 2) {
        value = value.slice(0, 2) + '/' + value.slice(2);
    }
    if (value.length >= 5) {
        value = value.slice(0, 5) + '/' + value.slice(5, 9);
    }
    
    e.target.value = value;
    
    // Sparkle effect on correct digits
    if (value.length > 0) {
        createSparkle(e.target.getBoundingClientRect());
    }
});

function createSparkle(rect) {
    const sparkle = document.createElement('div');
    sparkle.style.position = 'fixed';
    sparkle.style.left = rect.left + Math.random() * rect.width + 'px';
    sparkle.style.top = rect.top + Math.random() * rect.height + 'px';
    sparkle.style.width = '4px';
    sparkle.style.height = '4px';
    sparkle.style.background = '#ffd700';
    sparkle.style.borderRadius = '50%';
    sparkle.style.pointerEvents = 'none';
    sparkle.style.zIndex = '1000';
    sparkle.style.boxShadow = '0 0 10px #ffd700';
    document.body.appendChild(sparkle);
    
    setTimeout(() => sparkle.remove(), 1000);
}

// Gate button validation
document.getElementById('gate-button').addEventListener('click', () => {
    const input = dateInput.value;
    const correctDate = CONFIG.birthday;
    
    if (input.startsWith(correctDate)) {
        // Correct date - magical transition
        playCosmicChime();
        transitionToWarp();
    } else {
        // Incorrect date
        incorrectAttempts++;
        showError();
        
        if (incorrectAttempts >= 5) {
            document.querySelector('.input-hint').classList.remove('hidden');
        }
    }
});


function showError() {
    const errorMsg = document.querySelector('.error-message');
    const input = dateInput;
    
    errorMsg.classList.remove('hidden');
    input.style.animation = 'shake 0.5s ease';
    
    setTimeout(() => {
        errorMsg.classList.add('hidden');
        input.style.animation = '';
    }, 2000);
}

function playCosmicChime() {
    // Simple audio feedback
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    oscillator.frequency.value = 800;
    gainNode.gain.value = 0.1;
    
    oscillator.start();
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
    oscillator.stop(audioCtx.currentTime + 0.5);
}

document.querySelector('.input-hint').addEventListener('click', () => {
    document.querySelector('.hint-text').classList.remove('hidden');
});

/* ========================================
   TRANSITION TO WARP
   ======================================== */

function transitionToWarp() {
    // Dissolve input into particles
    const input = dateInput;
    const rect = input.getBoundingClientRect();
    
    // Create particle explosion
    for (let i = 0; i < 50; i++) {
        createFloatingNumber(rect);
    }
    
    // Fade out gate section
    gsap.to('#gate .gate-content', {
        opacity: 0,
        duration: 1,
        onComplete: () => {
            document.getElementById('gate').classList.remove('active');
            document.getElementById('warp').classList.add('active');
            currentSection = 'warp';
            initWarpSpeed();
        }
    });
}

function createFloatingNumber(rect) {
    const num = document.createElement('div');
    num.textContent = Math.floor(Math.random() * 10);
    num.style.position = 'fixed';
    num.style.left = rect.left + rect.width / 2 + 'px';
    num.style.top = rect.top + rect.height / 2 + 'px';
    num.style.color = '#ffd700';
    num.style.fontSize = '24px';
    num.style.pointerEvents = 'none';
    num.style.zIndex = '1000';
    document.body.appendChild(num);
    
    gsap.to(num, {
        y: -200,
        x: (Math.random() - 0.5) * 200,
        opacity: 0,
        duration: 2,
        ease: 'power2.out',
        onComplete: () => num.remove()
    });
}

/* ========================================
   WARP SPEED SECTION
   ======================================== */

let warpScene, warpCamera, warpRenderer, warpStars;

function initWarpSpeed() {
    const canvas = document.getElementById('warp-canvas');
    
    warpScene = new THREE.Scene();
    warpCamera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    warpRenderer = new THREE.WebGLRenderer({ canvas, alpha: true });
    warpRenderer.setSize(window.innerWidth, window.innerHeight);
    
    warpCamera.position.z = 5;
    
    // Create star field
    const geometry = new THREE.BufferGeometry();
    const vertices = [];
    
    for (let i = 0; i < 2000; i++) {
        vertices.push(
            (Math.random() - 0.5) * 2000,
            (Math.random() - 0.5) * 2000,
            (Math.random() - 0.5) * 2000
        );
    }
    
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    
    const material = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 2
    });
    
    warpStars = new THREE.Points(geometry, material);
    warpScene.add(warpStars);
    
    animateWarp();
}


let warpSpeed = 0;

function animateWarp() {
    if (currentSection !== 'warp') return;
    
    warpSpeed += 0.5;
    
    const positions = warpStars.geometry.attributes.position.array;
    for (let i = 0; i < positions.length; i += 3) {
        positions[i + 2] += warpSpeed;
        
        if (positions[i + 2] > 1000) {
            positions[i + 2] = -1000;
        }
    }
    warpStars.geometry.attributes.position.needsUpdate = true;
    
    warpRenderer.render(warpScene, warpCamera);
    requestAnimationFrame(animateWarp);
    
    // After 3 seconds, transition to galaxy
    if (warpSpeed > 150) {
        transitionToGalaxy();
    }
}

function transitionToGalaxy() {
    gsap.to('.whisper-text', {
        opacity: 1,
        duration: 2,
        onComplete: () => {
            setTimeout(() => {
                document.getElementById('warp').classList.remove('active');
                document.getElementById('galaxy').classList.add('active');
                currentSection = 'galaxy';
                initGalaxy();
            }, 2000);
        }
    });
}

/* ========================================
   GALAXY SECTION - Main Scene
   ======================================== */

let galaxyScene, galaxyCamera, galaxyRenderer, galaxyParticles;
let mouseX = 0, mouseY = 0;

function initGalaxy() {
    const canvas = document.getElementById('galaxy-canvas');
    
    galaxyScene = new THREE.Scene();
    galaxyCamera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    galaxyRenderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    galaxyRenderer.setSize(window.innerWidth, window.innerHeight);
    
    galaxyCamera.position.z = 50;
    
    // Create galaxy particles
    const geometry = new THREE.BufferGeometry();
    const vertices = [];
    const colors = [];
    
    for (let i = 0; i < particleCount; i++) {
        const radius = Math.random() * 50;
        const angle = Math.random() * Math.PI * 2;
        const height = (Math.random() - 0.5) * 20;
        
        vertices.push(
            Math.cos(angle) * radius,
            height,
            Math.sin(angle) * radius
        );
        
        // Color gradient
        const color = new THREE.Color();
        color.setHSL(Math.random() * 0.2 + 0.8, 1, 0.5);
        colors.push(color.r, color.g, color.b);
    }
    
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    
    const material = new THREE.PointsMaterial({
        size: isMobile ? 0.5 : 0.3,
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
    });
    
    galaxyParticles = new THREE.Points(geometry, material);
    galaxyScene.add(galaxyParticles);
    
    // Mouse/touch interaction
    if (isMobile) {
        document.addEventListener('touchmove', onTouchMove);
    } else {
        document.addEventListener('mousemove', onMouseMove);
    }
    
    animateGalaxy();
    
    // Start music on first interaction
    document.addEventListener('click', startMusic, { once: true });
    document.addEventListener('touchstart', startMusic, { once: true });
}

function onMouseMove(event) {
    mouseX = (event.clientX / window.innerWidth) * 2 - 1;
    mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
}

function onTouchMove(event) {
    if (event.touches.length > 0) {
        mouseX = (event.touches[0].clientX / window.innerWidth) * 2 - 1;
        mouseY = -(event.touches[0].clientY / window.innerHeight) * 2 + 1;
    }
}


function animateGalaxy() {
    if (currentSection !== 'galaxy') return;
    
    galaxyParticles.rotation.y += 0.001;
    
    // Gravity effect - particles orbit around center
    const positions = galaxyParticles.geometry.attributes.position.array;
    for (let i = 0; i < positions.length; i += 3) {
        const x = positions[i];
        const z = positions[i + 2];
        const angle = Math.atan2(z, x);
        const radius = Math.sqrt(x * x + z * z);
        
        positions[i] = Math.cos(angle + 0.001) * radius;
        positions[i + 2] = Math.sin(angle + 0.001) * radius;
    }
    galaxyParticles.geometry.attributes.position.needsUpdate = true;
    
    // Mouse interaction
    galaxyCamera.position.x += (mouseX * 5 - galaxyCamera.position.x) * 0.05;
    galaxyCamera.position.y += (mouseY * 5 - galaxyCamera.position.y) * 0.05;
    galaxyCamera.lookAt(galaxyScene.position);
    
    galaxyRenderer.render(galaxyScene, galaxyCamera);
    requestAnimationFrame(animateGalaxy);
}

/* ========================================
   HEART SECTION
   ======================================== */

let heartScene, heartCamera, heartRenderer, heartParticles;

function initHeart() {
    const canvas = document.getElementById('heart-canvas');
    
    heartScene = new THREE.Scene();
    heartCamera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    heartRenderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    heartRenderer.setSize(window.innerWidth, window.innerHeight);
    
    heartCamera.position.z = 50;
    
    // Create heart shape particles
    const geometry = new THREE.BufferGeometry();
    const vertices = [];
    const colors = [];
    
    for (let i = 0; i < particleCount / 2; i++) {
        const t = Math.random() * Math.PI * 2;
        const x = 16 * Math.pow(Math.sin(t), 3);
        const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        const z = (Math.random() - 0.5) * 10;
        
        vertices.push(x, y, z);
        
        const color = new THREE.Color(0xff006e);
        colors.push(color.r, color.g, color.b);
    }
    
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    
    const material = new THREE.PointsMaterial({
        size: isMobile ? 0.8 : 0.5,
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending
    });
    
    heartParticles = new THREE.Points(geometry, material);
    heartScene.add(heartParticles);
    
    animateHeart();
    
    // Increase music volume
    setMusicVolume(0.8);
}

function animateHeart() {
    if (currentSection !== 'heart-section') return;
    
    heartParticles.rotation.y += 0.005;
    
    // Pulse effect
    const scale = 1 + Math.sin(Date.now() * 0.002) * 0.1;
    heartParticles.scale.set(scale, scale, scale);
    
    heartRenderer.render(heartScene, heartCamera);
    requestAnimationFrame(animateHeart);
}

/* ========================================
   RING SECTION
   ======================================== */

let ringScene, ringCamera, ringRenderer, ring, ringClicked = false;

function initRing() {
    const canvas = document.getElementById('ring-canvas');
    
    ringScene = new THREE.Scene();
    ringCamera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    ringRenderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    ringRenderer.setSize(window.innerWidth, window.innerHeight);
    
    ringCamera.position.z = 5;
    
    // Create ring
    const geometry = new THREE.TorusGeometry(1, 0.1, 16, 100);
    const material = new THREE.MeshStandardMaterial({
        color: 0xffd700,
        metalness: 0.9,
        roughness: 0.1,
        emissive: 0xffd700,
        emissiveIntensity: 0.5
    });
    
    ring = new THREE.Mesh(geometry, material);
    ringScene.add(ring);
    
    // Add lights
    const light1 = new THREE.PointLight(0xffffff, 1, 100);
    light1.position.set(5, 5, 5);
    ringScene.add(light1);
    
    const light2 = new THREE.PointLight(0xff006e, 0.5, 100);
    light2.position.set(-5, -5, 5);
    ringScene.add(light2);
    
    // Add sparkles
    createRingSparkles();
    
    animateRing();
    
    // Click interaction
    canvas.addEventListener('click', onRingClick);
    canvas.addEventListener('touchstart', onRingClick);
}


function createRingSparkles() {
    const geometry = new THREE.BufferGeometry();
    const vertices = [];
    
    for (let i = 0; i < 100; i++) {
        const angle = Math.random() * Math.PI * 2;
        const radius = 1.2 + Math.random() * 0.5;
        
        vertices.push(
            Math.cos(angle) * radius,
            (Math.random() - 0.5) * 0.5,
            Math.sin(angle) * radius
        );
    }
    
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    
    const material = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.1,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
    });
    
    const sparkles = new THREE.Points(geometry, material);
    ringScene.add(sparkles);
}

function animateRing() {
    if (currentSection !== 'ring-section') return;
    
    ring.rotation.x += 0.01;
    ring.rotation.y += 0.02;
    
    ringRenderer.render(ringScene, ringCamera);
    requestAnimationFrame(animateRing);
}

function onRingClick() {
    if (ringClicked) return;
    ringClicked = true;
    
    // Golden particle burst
    createGoldenBurst();
    
    // Transition to letter
    setTimeout(() => {
        currentSection = 'letter-section';
        document.getElementById('ring-section').style.display = 'none';
        document.getElementById('letter-section').classList.add('active');
        initLetter();
    }, 2000);
}

function createGoldenBurst() {
    for (let i = 0; i < 100; i++) {
        const particle = document.createElement('div');
        particle.style.position = 'fixed';
        particle.style.left = '50%';
        particle.style.top = '50%';
        particle.style.width = '4px';
        particle.style.height = '4px';
        particle.style.background = '#ffd700';
        particle.style.borderRadius = '50%';
        particle.style.pointerEvents = 'none';
        particle.style.zIndex = '1000';
        particle.style.boxShadow = '0 0 10px #ffd700';
        document.body.appendChild(particle);
        
        const angle = (Math.PI * 2 * i) / 100;
        const velocity = 200 + Math.random() * 200;
        
        gsap.to(particle, {
            x: Math.cos(angle) * velocity,
            y: Math.sin(angle) * velocity,
            opacity: 0,
            duration: 2,
            ease: 'power2.out',
            onComplete: () => particle.remove()
        });
    }
}

/* ========================================
   LETTER SECTION - Typewriter Effect
   ======================================== */

function initLetter() {
    const letterText = document.getElementById('letter-text');
    const message = CONFIG.loveMessage;
    let index = 0;
    
    // Nebula background
    initLetterBackground();
    
    // Typewriter effect
    function typeWriter() {
        if (index < message.length) {
            letterText.textContent += message.charAt(index);
            index++;
            setTimeout(typeWriter, 50);
        }
    }
    
    setTimeout(typeWriter, 500);
    
    // Peak music volume
    setMusicVolume(1.0);
}

function initLetterBackground() {
    const canvas = document.getElementById('letter-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    function drawNebula() {
        if (currentSection !== 'letter-section') return;
        
        ctx.fillStyle = 'rgba(5, 5, 16, 0.1)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Nebula clouds
        for (let i = 0; i < 3; i++) {
            const x = Math.sin(Date.now() * 0.0001 + i) * 200 + canvas.width / 2;
            const y = Math.cos(Date.now() * 0.0001 + i) * 100 + canvas.height / 2;
            
            const gradient = ctx.createRadialGradient(x, y, 0, x, y, 200);
            gradient.addColorStop(0, 'rgba(139, 92, 246, 0.1)');
            gradient.addColorStop(0.5, 'rgba(255, 0, 110, 0.05)');
            gradient.addColorStop(1, 'transparent');
            
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        
        requestAnimationFrame(drawNebula);
    }
    
    drawNebula();
}

/* ========================================
   UNLOCK SECTION
   ======================================== */

function initUnlock() {
    const canvas = document.getElementById('unlock-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    // Spinning galaxy background
    let rotation = 0;
    
    function drawSpinningGalaxy() {
        if (currentSection !== 'unlock-section') return;
        
        ctx.fillStyle = 'rgba(5, 5, 16, 0.1)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.save();
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate(rotation);
        
        for (let i = 0; i < 100; i++) {
            const angle = (Math.PI * 2 * i) / 100;
            const radius = 100 + i * 2;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            
            ctx.fillStyle = `rgba(139, 92, 246, ${1 - i / 100})`;
            ctx.beginPath();
            ctx.arc(x, y, 2, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.restore();
        rotation += 0.001;
        
        requestAnimationFrame(drawSpinningGalaxy);
    }
    
    drawSpinningGalaxy();
}


document.getElementById('unlock-button')?.addEventListener('click', () => {
    // Create floating hearts
    createFloatingHearts();
    
    // Nebula fill effect
    createNebulaFill();
    
    // Transition to final
    setTimeout(() => {
        currentSection = 'final-section';
        document.getElementById('unlock-section').style.display = 'none';
        document.getElementById('final-section').classList.remove('hidden');
        document.getElementById('final-section').classList.add('active');
        initFinal();
    }, 3000);
});

function createFloatingHearts() {
    for (let i = 0; i < 50; i++) {
        setTimeout(() => {
            const heart = document.createElement('div');
            heart.textContent = '❤️';
            heart.style.position = 'fixed';
            heart.style.left = Math.random() * window.innerWidth + 'px';
            heart.style.top = window.innerHeight + 'px';
            heart.style.fontSize = (20 + Math.random() * 30) + 'px';
            heart.style.pointerEvents = 'none';
            heart.style.zIndex = '1000';
            document.body.appendChild(heart);
            
            gsap.to(heart, {
                y: -window.innerHeight - 100,
                x: (Math.random() - 0.5) * 200,
                rotation: Math.random() * 360,
                opacity: 0,
                duration: 4 + Math.random() * 2,
                ease: 'power1.out',
                onComplete: () => heart.remove()
            });
        }, i * 50);
    }
}

function createNebulaFill() {
    const overlay = document.createElement('div');
    overlay.style.position = 'fixed';
    overlay.style.top = '0';
    overlay.style.left = '0';
    overlay.style.width = '100%';
    overlay.style.height = '100%';
    overlay.style.background = 'radial-gradient(circle, rgba(139, 92, 246, 0.3), rgba(255, 0, 110, 0.2))';
    overlay.style.pointerEvents = 'none';
    overlay.style.zIndex = '999';
    overlay.style.opacity = '0';
    document.body.appendChild(overlay);
    
    gsap.to(overlay, {
        opacity: 1,
        duration: 2,
        onComplete: () => {
            setTimeout(() => {
                gsap.to(overlay, {
                    opacity: 0,
                    duration: 1,
                    onComplete: () => overlay.remove()
                });
            }, 1000);
        }
    });
}

/* ========================================
   FINAL SECTION
   ======================================== */

function initFinal() {
    const canvas = document.getElementById('final-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    let particles = [];
    
    // Create particles
    for (let i = 0; i < 100; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 0.5,
            vy: (Math.random() - 0.5) * 0.5,
            radius: Math.random() * 2,
            color: Math.random() > 0.5 ? '#8b5cf6' : '#ff006e'
        });
    }
    
    function animateFinal() {
        if (currentSection !== 'final-section') return;
        
        ctx.fillStyle = 'rgba(5, 5, 16, 0.1)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        particles.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            
            if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
            if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
            
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.fill();
        });
        
        requestAnimationFrame(animateFinal);
    }
    
    animateFinal();
    
    // Golden shimmer effect
    setTimeout(() => {
        createGoldenShimmer();
    }, 2000);
    
    // Fade out music
    setTimeout(() => {
        fadeOutMusic(5000);
    }, 10000);
    
    // Final fade to black
    setTimeout(() => {
        gsap.to('#final-section', {
            opacity: 0,
            duration: 3
        });
    }, 15000);
}

function createGoldenShimmer() {
    const shimmer = document.createElement('div');
    shimmer.style.position = 'fixed';
    shimmer.style.top = '0';
    shimmer.style.left = '-100%';
    shimmer.style.width = '100%';
    shimmer.style.height = '100%';
    shimmer.style.background = 'linear-gradient(90deg, transparent, rgba(255, 215, 0, 0.5), transparent)';
    shimmer.style.pointerEvents = 'none';
    shimmer.style.zIndex = '1001';
    document.body.appendChild(shimmer);
    
    gsap.to(shimmer, {
        left: '100%',
        duration: 2,
        ease: 'power2.inOut',
        onComplete: () => shimmer.remove()
    });
}

/* ========================================
   SCROLL NAVIGATION
   ======================================== */

let scrollTimeout;
let canScroll = true;

window.addEventListener('wheel', (e) => {
    if (!canScroll) return;
    
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
        if (e.deltaY > 0) {
            navigateNext();
        }
    }, 100);
});

// Touch navigation for mobile
let touchStartY = 0;

window.addEventListener('touchstart', (e) => {
    touchStartY = e.touches[0].clientY;
});

window.addEventListener('touchend', (e) => {
    if (!canScroll) return;
    
    const touchEndY = e.changedTouches[0].clientY;
    const diff = touchStartY - touchEndY;
    
    if (diff > 50) {
        navigateNext();
    }
});


function navigateNext() {
    canScroll = false;
    
    if (currentSection === 'galaxy') {
        document.getElementById('galaxy').style.display = 'none';
        document.getElementById('heart-section').classList.add('active');
        currentSection = 'heart-section';
        initHeart();
    } else if (currentSection === 'heart-section') {
        document.getElementById('heart-section').style.display = 'none';
        document.getElementById('ring-section').classList.add('active');
        currentSection = 'ring-section';
        initRing();
    } else if (currentSection === 'letter-section') {
        document.getElementById('letter-section').style.display = 'none';
        document.getElementById('unlock-section').classList.add('active');
        currentSection = 'unlock-section';
        initUnlock();
    }
    
    setTimeout(() => {
        canScroll = true;
    }, 1000);
}

/* ========================================
   RESPONSIVE HANDLING
   ======================================== */

window.addEventListener('resize', () => {
    // Update all canvas sizes
    if (gateCanvas) {
        gateCanvas.width = window.innerWidth;
        gateCanvas.height = window.innerHeight;
    }
    
    if (warpRenderer) {
        warpRenderer.setSize(window.innerWidth, window.innerHeight);
        warpCamera.aspect = window.innerWidth / window.innerHeight;
        warpCamera.updateProjectionMatrix();
    }
    
    if (galaxyRenderer) {
        galaxyRenderer.setSize(window.innerWidth, window.innerHeight);
        galaxyCamera.aspect = window.innerWidth / window.innerHeight;
        galaxyCamera.updateProjectionMatrix();
    }
    
    if (heartRenderer) {
        heartRenderer.setSize(window.innerWidth, window.innerHeight);
        heartCamera.aspect = window.innerWidth / window.innerHeight;
        heartCamera.updateProjectionMatrix();
    }
    
    if (ringRenderer) {
        ringRenderer.setSize(window.innerWidth, window.innerHeight);
        ringCamera.aspect = window.innerWidth / window.innerHeight;
        ringCamera.updateProjectionMatrix();
    }
});

/* ========================================
   INITIALIZATION
   ======================================== */

window.addEventListener('DOMContentLoaded', () => {
    initAudio();
    initGateCanvas();
    animateGateStars();
});

// Prevent default touch behaviors on mobile
document.addEventListener('touchmove', (e) => {
    if (e.target.tagName !== 'INPUT') {
        e.preventDefault();
    }
}, { passive: false });

// Performance optimization
if (isMobile) {
    // Reduce animation complexity on mobile
    document.body.classList.add('mobile-optimized');
}

console.log('%c💖 Made with love for Hartoo 👸❤️', 'color: #ff006e; font-size: 20px; font-weight: bold;');
console.log('%c🌌 You are my universe', 'color: #8b5cf6; font-size: 16px;');
