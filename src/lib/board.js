import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const GRID = 4; // 4x4 grid
const CUBE_SIZE = 1; // cube edge length
const GAP = 0.22; // gap between cubes
const CORNER_RADIUS = 0.11; // rounded dice edges

// Draw one letter onto a canvas and use it as a face texture. The face is
// cream with a subtle vignette (edges read slightly darker, which sells the
// rounded shape once mapped onto the rounded corners) and the letter gets a
// faint offset shadow so it looks pressed into the die.
function makeLetterTexture(letter) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // face background: cream with a soft vignette towards the edges
  const grad = ctx.createRadialGradient(
    size / 2, size / 2, size * 0.18,
    size / 2, size / 2, size * 0.72
  );
  grad.addColorStop(0, '#f9f3e4');
  grad.addColorStop(1, '#e6dbc1');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // letter (smaller for the two-character "Qu" die)
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${letter.length > 1 ? 118 : 158}px Georgia, "Times New Roman", serif`;

  // pressed-in effect: faint dark copy offset down-right
  ctx.fillStyle = 'rgba(60, 50, 30, 0.25)';
  ctx.fillText(letter, size / 2 + 4, size / 2 + 14);

  ctx.fillStyle = '#232830';
  ctx.fillText(letter, size / 2, size / 2 + 10);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

// Creates the 3D board inside `container`. `dice` is an array of 16 arrays
// of 6 letters. Renders on demand only (no animation loop) — a frame is drawn
// after shuffle(), setDice() and resize().
export function createBoard(container, dice) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#20262e');

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = 'block'; // no inline baseline gap
  container.appendChild(renderer.domElement);

  // Top-down orthographic camera looking straight down.
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  camera.position.set(0, 10, 0);
  camera.up.set(0, 0, -1); // world -z points up on screen
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.AmbientLight(0xffffff, 1.4));

  // key light: casts the soft shadows that make the dice sit on the board
  const dirLight = new THREE.DirectionalLight(0xffffff, 2.2);
  dirLight.position.set(4, 10, 6);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.set(1024, 1024);
  const shadowExtent = ((GRID - 1) * (CUBE_SIZE + GAP)) / 2 + CUBE_SIZE; // board + margin
  dirLight.shadow.camera.left = -shadowExtent;
  dirLight.shadow.camera.right = shadowExtent;
  dirLight.shadow.camera.top = shadowExtent;
  dirLight.shadow.camera.bottom = -shadowExtent;
  dirLight.shadow.normalBias = 0.02;
  dirLight.shadow.camera.updateProjectionMatrix();
  scene.add(dirLight);

  // weak fill from the opposite side so shadowed edges aren't dead black
  const fillLight = new THREE.DirectionalLight(0xffffff, 0.5);
  fillLight.position.set(-6, 8, -4);
  scene.add(fillLight);

  // board surface: invisible except where dice shadow it
  const boardPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 60),
    new THREE.ShadowMaterial({ opacity: 0.3 })
  );
  boardPlane.rotation.x = -Math.PI / 2;
  boardPlane.position.y = -0.001; // just below the dice' bottom faces
  boardPlane.receiveShadow = true;
  scene.add(boardPlane);

  // Rounded dice: RoundedBoxGeometry extends BoxGeometry, so it keeps the
  // six material groups — one letter texture per face still works.
  const geometry = new RoundedBoxGeometry(
    CUBE_SIZE, CUBE_SIZE, CUBE_SIZE,
    4, // segments (higher = smoother corners)
    CORNER_RADIUS
  );
  const step = CUBE_SIZE + GAP;
  const half = ((GRID - 1) * step) / 2;

  // One mesh per die; 6 materials, one letter texture per face.
  let cubes = [];

  function clearCubes() {
    cubes.forEach((cube) =>
      cube.material.forEach((material) => {
        material.map?.dispose();
        material.dispose();
      })
    );
    cubes = [];
  }

  function buildCubes(newDice) {
    clearCubes();
    cubes = newDice.map((letters) => {
      const materials = letters.map(
        (letter) =>
          new THREE.MeshStandardMaterial({
            map: makeLetterTexture(letter),
            roughness: 0.5,
            metalness: 0,
          })
      );
      const mesh = new THREE.Mesh(geometry, materials);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);
      return mesh;
    });
  }

  // Replace the dice letters live (keeps current positions/orientations of
  // nothing — positions are re-applied on the next shuffle; here we just
  // rebuild the meshes at their current grid spots).
  function setDice(newDice) {
    const positions = cubes.map((cube) => cube.position.clone());
    buildCubes(newDice);
    cubes.forEach((cube, idx) => {
      if (positions[idx]) cube.position.copy(positions[idx]);
    });
    render();
  }

  buildCubes(dice);

  function render() {
    renderer.render(scene, camera);
  }

  // Shuffle: permute cube positions (Fisher-Yates) and give every cube a
  // random orientation (quarter turns, so exactly one face points up).
  function shuffle() {
    const order = [...cubes];
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }

    const quarter = Math.PI / 2;
    order.forEach((mesh, idx) => {
      const row = Math.floor(idx / GRID);
      const col = idx % GRID;
      mesh.position.set(col * step - half, CUBE_SIZE / 2, row * step - half);
      mesh.rotation.set(
        quarter * Math.floor(Math.random() * 4),
        quarter * Math.floor(Math.random() * 4),
        quarter * Math.floor(Math.random() * 4)
      );
    });

    render();
  }

  function resize() {
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    renderer.setSize(w, h);

    // Board half-extent in world units: cube centres + half a cube.
    const boardHalf = half + CUBE_SIZE / 2;
    const aspect = w / h;

    if (aspect < 1) {
      // Portrait (narrow phones): the board fills the width edge to edge;
      // leftover vertical space just shows the background.
      camera.left = -boardHalf;
      camera.right = boardHalf;
      camera.top = boardHalf / aspect;
      camera.bottom = -boardHalf / aspect;
    } else {
      // Landscape: fit the whole board with a small margin on all sides.
      const extent = boardHalf + 0.5;
      camera.left = -extent * aspect;
      camera.right = extent * aspect;
      camera.top = extent;
      camera.bottom = -extent;
    }
    camera.updateProjectionMatrix();

    render();
  }

  const observer = new ResizeObserver(resize);
  observer.observe(container);

  shuffle();
  resize();

  return {
    shuffle,
    setDice,
    destroy() {
      observer.disconnect();
      geometry.dispose();
      boardPlane.geometry.dispose();
      boardPlane.material.dispose();
      clearCubes();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}