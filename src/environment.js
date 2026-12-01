import * as THREE from 'three'

// Shared materials, so every mesh of the same kind reuses one material.
const materials = {
  snow: new THREE.MeshStandardMaterial({ color: 0xeaf2fa, flatShading: true }),
  trail: new THREE.MeshStandardMaterial({ color: 0xb9c3cf, flatShading: true }),
}

// Foreground: a big flat snowy ground.
function createGround() {
  const geometry = new THREE.PlaneGeometry(200, 200)
  // PlaneGeometry is vertical (XY) by default; rotate it so it lies flat (XZ).
  geometry.rotateX(-Math.PI / 2)

  const ground = new THREE.Mesh(geometry, materials.snow)
  ground.name = 'ground'
  return ground
}

// Every piece of the trail is one flat box: where it stands (x, z) and how much it is turned (angle, in degrees).
// Together the pieces form a trail that zigzags from the camera into the distance (-z).
// Change a number and look at the result to see what it does.
const trailPieces = [
  { x: -0.7, z: 7.0, angle: 8 },
  { x: -0.5, z: -2.8, angle: -10 },
  { x: -0.7, z: -12.6, angle: 12 },
  { x: -1.0, z: -22.5, angle: -8 },
  { x: -1.2, z: -32.4, angle: 10 },
  { x: -1.6, z: -42.3, angle: -6 },
]

// Foreground: the hiking trail, built from flat boxes.
function createTrail() {
  const trail = new THREE.Group()
  trail.name = 'trail'

  // One box shape (width, height, length), reused by every piece.
  // It is a bit longer than the spacing between pieces, so they overlap and leave no gaps.
  const geometry = new THREE.BoxGeometry(1.8, 0.04, 10.5)

  trailPieces.forEach((piece, index) => {
    const box = new THREE.Mesh(geometry, materials.trail)
    // Each box is a tiny bit higher than the previous one, so overlapping boxes never flicker (z-fighting).
    box.position.set(piece.x, 0.02 + index * 0.002, piece.z)
    // Three.js rotates in radians, so we convert from degrees.
    box.rotation.y = THREE.MathUtils.degToRad(piece.angle)
    trail.add(box)
  })

  return trail
}

function createForeground() {
  const foreground = new THREE.Group()
  foreground.name = 'foreground'
  foreground.add(createGround(), createTrail())
  return foreground
}

// Adds the environment to the existing scene. Midground and background follow in later phases.
export function createEnvironment(scene) {
  scene.add(createForeground())
}
