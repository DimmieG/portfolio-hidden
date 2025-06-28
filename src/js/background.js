import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { setActiveButton, menuBtns, current as menuCurrent } from './menu.js';

// CANVAS
const canvas = document.querySelector('canvas.webgl');

// SCENE
const scene = new THREE.Scene();

// CAMERA
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 4;
scene.add(camera);

// MOUSE PARALLAX VARIABLES
let mouse = { x: 0, y: 0 };
let cameraOffset = new THREE.Vector3();
window.addEventListener('mousemove', (event) => {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
});

// GRADIENT BACKGROUND
const gradientVertexShader = `
    varying vec2 vUv;
    void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
`;
const gradientFragmentShader = `
    varying vec2 vUv;

    uniform vec3 topColor;
    uniform vec3 bottomColor;

    void main() {
        vec3 color = mix(bottomColor, topColor, vUv.y);
        gl_FragColor = vec4(color, 1.0);
    }
`;
const backgroundGradientArr = [
    [new THREE.Color(0x101010), new THREE.Color(0x101010)],
    [new THREE.Color(0x101117), new THREE.Color(0x101010)],
    [new THREE.Color(0x091224), new THREE.Color(0x101010)],
    [new THREE.Color(0x091229), new THREE.Color(0x101010)]
];
const gradientMaterial = new THREE.ShaderMaterial({
    vertexShader: gradientVertexShader,
    fragmentShader: gradientFragmentShader,
    uniforms: {
        topColor: { value: backgroundGradientArr[0][0] },
        bottomColor: { value: backgroundGradientArr[0][1] }
    },
    depthWrite: false,
    side: THREE.DoubleSide
});
const backgroundPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(2 * window.innerWidth / window.innerHeight, 2),
    gradientMaterial
);
camera.add(backgroundPlane);
backgroundPlane.position.z = -1;
window.addEventListener('resize', () => {
    const aspect = window.innerWidth / window.innerHeight;

    // Обновляем камеру
    camera.aspect = aspect;
    camera.updateProjectionMatrix();

    // Обновляем размеры рендерера и композера
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);

    // Обновляем геометрию фоновой плоскости
    backgroundPlane.geometry.dispose(); // удаляем старую
    backgroundPlane.geometry = new THREE.PlaneGeometry(2 * aspect, 2);
});

// SCENE RENDER
const renderer = new THREE.WebGLRenderer({ canvas, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0x000000, 0);

// PARTICLE GLOW EFFECT
const renderScene = new RenderPass(scene, camera);
const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    1.5,
    0.5,
    0.0
);
const composer = new EffectComposer(renderer);
composer.addPass(renderScene);
composer.addPass(bloomPass);

// PARTICLES & PLACEMENT
const particlesGeometry = new THREE.BufferGeometry;
const particlesCnt = 700;
const posArray = new Float32Array(particlesCnt * 3);
for (let i = 0; i < particlesCnt * 3; i++) {
    posArray[i] = (Math.random() - 0.5) * (Math.random() * 30);
}
particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

// PARTICLES TO CIRCLES
function createCircleTexture() {
    const size = 64;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, size, size);
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.fillStyle = 'white';
    ctx.fill();
    const texture = new THREE.Texture(canvas);
    texture.needsUpdate = true;
    return texture;
}

// PARTICLES MATERIAL
const particlesMaterial = new THREE.PointsMaterial({
    size: 0.02,
    color: 0xffffff,
    map: createCircleTexture(),
    transparent: true,
    opacity: 0.7,
    alphaTest: 0.01,
    blending: THREE.AdditiveBlending,
    depthWrite: false
});

// PARTICLES MESH
const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
scene.add(particlesMesh);

// SECTION CHANGE LOGIC
const sections = document.querySelectorAll('.section');
let current = 0;
let isAnimating = false;
function showSection(index) {
    if (isAnimating || index < 0 || index >= sections.length) return;
    isAnimating = true;

    // Удаляем active у секции
    sections[current].classList.remove('active');
    current = index;
    sections[current].classList.add('active');

    setActiveButton(current);

    setTimeout(() => {
        isAnimating = false;
    }, 300);

    // Добавляем/удаляем active-btn у меню-кнопок
    Array.from(menuBtn).forEach((btn, idx) => {
        if (idx === current) {
            btn.classList.add('active-btn');
        } else {
            btn.classList.remove('active-btn');
        }
    }); 

    setTimeout(() => {
        isAnimating = false;
    }, 275);
}

// SCROLLWHEEL SECTION CHANGE
window.addEventListener('wheel', (e) => {
    if (e.deltaY > 0) {
        showSection(current + 1);
        targetCameraPosition = cameraPositions[current];
        targetGradient = current;
    } else {
        showSection(current - 1);
        targetCameraPosition = cameraPositions[current];
        targetGradient = current;
    }
});

// TOUCH SCROLL SECTION CHANGE
let touchStartY = 0;
let touchEndY = 0;
window.addEventListener('touchstart', (e) => {
    touchStartY = e.changedTouches[0].clientY;
}, { passive: true });
window.addEventListener('touchend', (e) => {
    touchEndY = e.changedTouches[0].clientY;
    handleSwipe();
}, { passive: true });

function handleSwipe() {
    const threshold = 100;

    if (isAnimating) return;

    if (touchStartY - touchEndY > threshold) {
        showSection(current + 1);
        targetCameraPosition = cameraPositions[current];
        targetGradient = current;
    } else if (touchEndY - touchStartY > threshold) {
        showSection(current - 1);
        targetCameraPosition = cameraPositions[current];
        targetGradient = current;
    }
}

// MENU BAR & LOGO SECTION CHANGE
const menuBtn = document.getElementsByClassName("menu-btn");
menuBtn[0].classList.add('active-btn');
Array.from(menuBtn).forEach((btn, index) => {
    btn.addEventListener("click", () => {
        showSection(index);
        targetCameraPosition = cameraPositions[current];
        targetGradient = current;
    });
});
const logoBtn = document.getElementById("logo");
logoBtn.addEventListener("click", () => {
    showSection(0);
    targetCameraPosition = cameraPositions[0];
    targetGradient = current;
});

// CAMERA ANIMATION
const cameraPositions = [
    new THREE.Vector3(0, 0, 4),
    new THREE.Vector3(-1, -2, 2),
    new THREE.Vector3(1, 2, 3),
    new THREE.Vector3(0, 0, 6)
];

let targetCameraPosition = cameraPositions[current];

function animateCamera() {
    camera.position.lerp(targetCameraPosition, 0.09);

    const parallaxStrength = 0.5;
    cameraOffset.x = mouse.x * parallaxStrength;
    cameraOffset.y = mouse.y * parallaxStrength;

    camera.position.x += (cameraOffset.x - camera.position.x) * 0.05;
    camera.position.y += (cameraOffset.y - camera.position.y) * 0.05;
}

// GRADIENT ANIMATION
let currentGradient = 0;
let targetGradient = currentGradient;
function lerpColors(startColor, endColor, t) {
    return startColor.clone().lerp(endColor, t);
}
function animateGradient() {
    const startTopColor = gradientMaterial.uniforms.topColor.value;
    const startBottomColor = gradientMaterial.uniforms.bottomColor.value;
    const targetTopColor = backgroundGradientArr[targetGradient][0];
    const targetBottomColor = backgroundGradientArr[targetGradient][1];
    const t = 0.05;
    gradientMaterial.uniforms.topColor.value = lerpColors(startTopColor, targetTopColor, t);
    gradientMaterial.uniforms.bottomColor.value = lerpColors(startBottomColor, targetBottomColor, t);
}

// 3D ANIMATION RENDER
function animate() {
    requestAnimationFrame(animate);
    particlesMesh.rotation.y += 0.0005;
    animateCamera();
    animateGradient();
    composer.render();
}
animate();