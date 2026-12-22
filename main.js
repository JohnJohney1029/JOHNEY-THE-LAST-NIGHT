import * as THREE from 'three';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import '../style.css';

// Put your two FBX files in the exact folders shown in README.md.
const ASSETS = {
  city: '/assets/environments/Sydney_City Skyline.fbx',
  character: '/assets/characters/Survival_Character.fbx'
};

// If an FBX appears too large/small or faces the wrong way, adjust these values.
const SETTINGS = {
  cityScale: 0.01,
  characterScale: 0.01,
  characterY: 0,
  cameraHeight: 4,
  cameraDistance: 8
};

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9aa9b8);
scene.fog = new THREE.Fog(0x9aa9b8, 90, 450);

const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 1500);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xddeaff, 0x34313a, 2.0));
const sun = new THREE.DirectionalLight(0xffe2c2, 2.5);
sun.position.set(80, 120, 45);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
scene.add(sun);

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(2000, 2000),
  new THREE.MeshStandardMaterial({ color: 0x343b40, roughness: 1 })
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.05;
ground.receiveShadow = true;
scene.add(ground);

const player = new THREE.Group();
scene.add(player);
let characterModel = null;
let mixer = null;
let walkAction = null;
let cityModel = null;
let cityReady = false;

const status = document.querySelector('#status');
const loading = document.querySelector('#loading');
const loader = new FBXLoader();

function loadFBX(path, label, onSuccess, onFailure) {
  loader.load(path, onSuccess, undefined, (error) => {
    console.error(`${label} could not be loaded:`, error);
    onFailure?.(error);
  });
}

loadFBX(ASSETS.city, 'City', (object) => {
  cityModel = object;
  cityModel.scale.setScalar(SETTINGS.cityScale);
  cityModel.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      if (child.material) {
        child.material.side = THREE.DoubleSide;
      }
    }
  });
  scene.add(cityModel);
  cityReady = true;
  status.textContent = 'City loaded. Add the character file if it is not visible.';
  loading.classList.add('hidden');
}, () => {
  status.textContent = 'City FBX missing. Check the assets folder paths in README.md.';
  loading.classList.add('hidden');
});

loadFBX(ASSETS.character, 'Johney character', (object) => {
  characterModel = object;
  characterModel.scale.setScalar(SETTINGS.characterScale);
  characterModel.position.y = SETTINGS.characterY;
  characterModel.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  player.add(characterModel);

  if (object.animations?.length) {
    mixer = new THREE.AnimationMixer(characterModel);
    walkAction = mixer.clipAction(object.animations[0]);
  }
  status.textContent = cityReady ? 'Johney is ready. Use WASD to move.' : 'Johney loaded. Waiting for city...';
}, () => {
  status.textContent = 'Character FBX missing. Check the assets folder paths in README.md.';
});

const keys = {};
addEventListener('keydown', (e) => { keys[e.key.toLowerCase()] = true; });
addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

let yaw = Math.PI;
let pitch = 0.22;
let dragging = false;
let lastMouse = { x: 0, y: 0 };

renderer.domElement.addEventListener('mousedown', (e) => {
  dragging = true;
  lastMouse = { x: e.clientX, y: e.clientY };
});
addEventListener('mouseup', () => dragging = false);
addEventListener('mousemove', (e) => {
  if (!dragging) return;
  yaw -= (e.clientX - lastMouse.x) * 0.004;
  pitch = THREE.MathUtils.clamp(pitch + (e.clientY - lastMouse.y) * 0.003, -0.1, 0.8);
  lastMouse = { x: e.clientX, y: e.clientY };
});

const clock = new THREE.Clock();
const moveDirection = new THREE.Vector3();
const cameraTarget = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);
  if (mixer) mixer.update(delta);

  const forward = (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0);
  const side = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0);
  moveDirection.set(side, 0, forward);
  const moving = moveDirection.lengthSq() > 0;
  if (moving) {
    moveDirection.normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
    const speed = (keys.shift ? 12 : 5) * delta;
    player.position.addScaledVector(moveDirection, speed);
    player.rotation.y = Math.atan2(moveDirection.x, moveDirection.z);
  }
  if (walkAction) {
    if (moving) walkAction.play();
    else walkAction.stop();
  }

  const horizontal = SETTINGS.cameraDistance * Math.cos(pitch);
  camera.position.set(
    player.position.x + Math.sin(yaw) * horizontal,
    player.position.y + SETTINGS.cameraHeight + Math.sin(pitch) * SETTINGS.cameraDistance,
    player.position.z + Math.cos(yaw) * horizontal
  );
  cameraTarget.set(player.position.x, player.position.y + 2, player.position.z);
  camera.lookAt(cameraTarget);

  renderer.render(scene, camera);
}
animate();

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
