import * as THREE from 'three';

const GRID = 4; // 4x4 grid
const CUBE_SIZE = 1; // cube edge length
const GAP = 0.22; // gap between cubes

// Draw one letter onto a canvas and use it as a face texture.
function makeLetterTexture(letter) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // face background
  ctx.fillStyle = '#f6efdd';
  ctx.fillRect(0, 0, size, size);

  // subtle border
  ctx.strokeStyle = '#d9cdb2';
  ctx.lineWidth = 12;
  ctx.strokeRect(6, 6, size - 12, size - 12);

  // letter
  ctx.fillStyle = '#22262b';
  ctx.font = '700 150px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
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
  container.appendChild(renderer.domElement);

  // Top-down orthographic camera looking straight down.
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  camera.position.set(0, 10, 0);
  camera.up.set(0, 0, -1); // world -z points up on screen
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.AmbientLight(0xffffff, 1.8));
  const dirLight = new THREE.DirectionalLight(0xffffff, 2.0);
  dirLight.position.set(4, 10, 6);
  scene.add(dirLight);

  const geometry = new THREE.BoxGeometry(CUBE_SIZE, CUBE_SIZE, CUBE_SIZE);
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
        (letter) => new THREE.MeshLambertMaterial({ map: makeLetterTexture(letter) })
      );
      const mesh = new THREE.Mesh(geometry, materials);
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

    // Keep the square board fully visible in any container aspect ratio.
    const aspect = w / h;
    const extent = half + step / 2 + 0.5; // board half-size + margin
    const hw = aspect >= 1 ? extent * aspect : extent;
    const hh = aspect >= 1 ? extent : extent / aspect;
    camera.left = -hw;
    camera.right = hw;
    camera.top = hh;
    camera.bottom = -hh;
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
      clearCubes();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}