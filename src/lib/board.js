import * as THREE from 'three';

const GRID = 4; // 4x4 grid
const CUBE_SIZE = 1; // cube edge length
const GAP = 0.16; // gap between cubes
const SHUFFLE_DURATION = 900; // ms — shuffle animation length

// Draw one letter onto a canvas and use it as a face texture. Flat cream
// face with the letter only — no baked-in border/shading.
function makeLetterTexture(letter) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // face background
  ctx.fillStyle = '#f6efdd';
  ctx.fillRect(0, 0, size, size);

  // letter — starts large and shrinks to fit the flat part of the face, so
  // the two-letter "Qu" ends up smaller (slightly cramped is fine)
  ctx.fillStyle = '#22262b';
  let fontSize = letter.length > 1 ? 118 : 158;
  ctx.font = `700 ${fontSize}px Georgia, "Times New Roman", serif`;
  const maxWidth = size * (letter.length > 1 ? 0.62 : 0.72);
  const letterWidth = ctx.measureText(letter).width;
  if (letterWidth > maxWidth) {
    fontSize = Math.floor((fontSize * maxWidth) / letterWidth);
    ctx.font = `700 ${fontSize}px Georgia, "Times New Roman", serif`;
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, size / 2, size / 2 + 10);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

// Creates the 3D board inside `container`. `dice` is an array of 16 arrays
// of 6 letters. Renders on demand — a frame is drawn after shuffle(),
// setDice() and resize(), plus during a shuffle animation.
export function createBoard(container, dice) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#20262e');

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.domElement.style.display = 'block'; // no inline baseline gap
  container.appendChild(renderer.domElement);

  // Top-down orthographic camera looking straight down.
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  camera.position.set(0, 10, 0);
  camera.up.set(0, 0, -1); // world -z points up on screen
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.AmbientLight(0xffffff, 1.4));

  // key light from above-right-front: tops brightest, front/right sides
  // mid-bright
  const dirLight = new THREE.DirectionalLight(0xffffff, 2.2);
  dirLight.position.set(4, 10, 6);
  scene.add(dirLight);

  // weak fill from the opposite side so the shaded edges aren't dead black
  const fillLight = new THREE.DirectionalLight(0xffffff, 0.5);
  fillLight.position.set(-6, 8, -4);
  scene.add(fillLight);

  // Plain cubes: BoxGeometry keeps six material groups — one letter texture
  // per face.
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
        (letter) =>
          new THREE.MeshLambertMaterial({ map: makeLetterTexture(letter) })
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

  // Shuffle animation state (cancelled if a new shuffle starts mid-flight
  // or the board is destroyed).
  let animation = null;

  // `entries`: one {mesh, pos, quat} per cube — the mesh's animation target.
  function animateTo(entries) {
    if (animation) cancelAnimationFrame(animation);
    const start = performance.now();
    entries.forEach((entry) => {
      entry.fromPos = entry.mesh.position.clone();
      entry.fromQuat = entry.mesh.quaternion.clone();
    });

    function frame(now) {
      const t = Math.min((now - start) / SHUFFLE_DURATION, 1);
      const e = 1 - (1 - t) ** 3; // ease-out cubic
      // Mid-animation "lift": cubes grow a little while travelling (the
      // camera is top-down, so a scale pulse reads like a hop and makes
      // position swaps obvious).
      const lift = 1 + 0.25 * Math.sin(Math.PI * t);
      entries.forEach(({ mesh, fromPos, fromQuat, pos, quat }) => {
        mesh.position.lerpVectors(fromPos, pos, e);
        mesh.quaternion.slerpQuaternions(fromQuat, quat, e);
        mesh.scale.setScalar(lift);
      });
      render();
      animation = t < 1 ? requestAnimationFrame(frame) : null;
    }

    animation = requestAnimationFrame(frame);
  }

  // Shuffle: permute cube positions (Fisher-Yates) and give every cube a
  // random orientation (quarter turns, so exactly one face points up).
  // The change is animated: cubes slide to their new spots and tumble to
  // their new orientations. `animated=false` applies instantly (used for
  // the initial shuffle on load).
  function shuffle(animated = true) {
    const order = [...cubes];
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }

    const quarter = Math.PI / 2;
    // Each entry binds a cube (mesh) to its new slot — order[i] is the cube
    // that lands in slot i, so the target must travel with the mesh, not
    // with the slot index.
    const entries = order.map((mesh, slot) => {
      const row = Math.floor(slot / GRID);
      const col = slot % GRID;
      return {
        mesh,
        pos: new THREE.Vector3(col * step - half, CUBE_SIZE / 2, row * step - half),
        quat: new THREE.Quaternion().setFromEuler(
          new THREE.Euler(
            quarter * Math.floor(Math.random() * 4),
            quarter * Math.floor(Math.random() * 4),
            quarter * Math.floor(Math.random() * 4)
          )
        ),
      };
    });

    if (animated) {
      animateTo(entries);
    } else {
      entries.forEach(({ mesh, pos, quat }) => {
        mesh.position.copy(pos);
        mesh.quaternion.copy(quat);
      });
      render();
    }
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

  shuffle(false); // instant initial layout
  resize();

  return {
    shuffle,
    setDice,
    destroy() {
      observer.disconnect();
      if (animation) cancelAnimationFrame(animation);
      geometry.dispose();
      clearCubes();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}