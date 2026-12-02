import * as THREE from 'three'

// Shared materials, so every mesh of the same kind reuses one material.
const materials = {
  snow: new THREE.MeshStandardMaterial({ color: 0xeaf2fa, flatShading: true }),
  trail: new THREE.MeshStandardMaterial({ color: 0xb9c3cf, flatShading: true }),
  slope: new THREE.MeshStandardMaterial({ color: 0xcddbe8, flatShading: true }),
  pine: new THREE.MeshStandardMaterial({ color: 0x2f5d50, flatShading: true }),
  trunk: new THREE.MeshStandardMaterial({ color: 0x5a4332, flatShading: true }),
  // The far row is lighter and bluer than the near row: distant things look hazier, which adds depth.
  rockNear: new THREE.MeshStandardMaterial({ color: 0x6f819a, flatShading: true }),
  rockFar: new THREE.MeshStandardMaterial({ color: 0x95a6bd, flatShading: true }),
  peakSnow: new THREE.MeshStandardMaterial({ color: 0xf4f8fc, flatShading: true }),
}

// Foreground: a big flat snowy ground.
function createGround() {
  const geometry = new THREE.PlaneGeometry(400, 400)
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

// Each slope is a low hill: where it stands (x, z), how wide (radius) and how high (height).
// Negative x is left of the trail, positive x is right. Negative z is further away.
const slopes = [
  { x: -10, z: -8, radius: 6, height: 4 },
  { x: -16, z: -20, radius: 9, height: 6 },
  { x: -11, z: -32, radius: 7, height: 4.5 },
  { x: -18, z: -46, radius: 10, height: 7 },
  // Avalanche slope: tall and wide enough that its left foot reaches the trail edge (x ~ 0).
  { x: 9, z: -14, radius: 9, height: 10 },
  { x: 15, z: -24, radius: 9, height: 6 },
  { x: 10, z: -38, radius: 7, height: 4.5 },
  { x: 17, z: -52, radius: 10, height: 7 },
]

// Midground: nearby hills on both sides of the trail.
function createSlopes() {
  const group = new THREE.Group()
  group.name = 'slopes'

  slopes.forEach((slope) => {
    // A cone with only 5 sides looks like an angular, low-poly hill.
    // The geometry is made 1 high and 1 wide, then stretched with scale.
    const geometry = new THREE.ConeGeometry(1, 1, 5)
    const hill = new THREE.Mesh(geometry, materials.slope)
    hill.scale.set(slope.radius, slope.height, slope.radius)
    // A cone is centered on its middle, so lift it by half its height to rest on the ground.
    hill.position.set(slope.x, slope.height / 2, slope.z)
    group.add(hill)
  })

  return group
}

// Each tree: where it stands (x, z) and how big it is (scale, 1 = normal).
const trees = [
  { x: -5, z: 2, scale: 1 },
  { x: -6.5, z: -4, scale: 1.2 },
  { x: -8.5, z: -8, scale: 0.9 },
  { x: -4.8, z: -10, scale: 1.1 },
  { x: -7, z: -15, scale: 1.3 },
  { x: -5.5, z: -21, scale: 1 },
  { x: -8, z: -27, scale: 1.2 },
  { x: -5, z: -33, scale: 0.9 },
  { x: -7.5, z: -39, scale: 1.3 },
  { x: -6, z: -45, scale: 1.1 },
  { x: 4, z: 0, scale: 1.1 },
  { x: 8.5, z: -3, scale: 0.9 },
  { x: 5.5, z: -6, scale: 1.2 },
  { x: 4.5, z: -13, scale: 1 },
  { x: 7, z: -18, scale: 1.3 },
  { x: 5, z: -24, scale: 1.1 },
  { x: 8, z: -30, scale: 1 },
  { x: 4.8, z: -36, scale: 1.2 },
  { x: 7, z: -42, scale: 0.9 },
  { x: 5.5, z: -48, scale: 1.3 },
]

// Midground: pine forest along the trail. A tree is a trunk with two cones stacked on top.
function createForest() {
  const forest = new THREE.Group()
  forest.name = 'forest'

  // These shapes are created once and shared by every tree.
  const trunkGeometry = new THREE.CylinderGeometry(0.15, 0.2, 1, 5)
  const lowerGeometry = new THREE.ConeGeometry(1.1, 2.2, 6)
  const upperGeometry = new THREE.ConeGeometry(0.8, 1.8, 6)

  trees.forEach((treeData) => {
    const tree = new THREE.Group()

    const trunk = new THREE.Mesh(trunkGeometry, materials.trunk)
    trunk.position.y = 0.5

    const lower = new THREE.Mesh(lowerGeometry, materials.pine)
    lower.position.y = 2

    const upper = new THREE.Mesh(upperGeometry, materials.pine)
    upper.position.y = 3.2

    tree.add(trunk, lower, upper)
    // Scaling the group scales trunk and cones together.
    tree.scale.setScalar(treeData.scale)
    tree.position.set(treeData.x, 0, treeData.z)
    forest.add(tree)
  })

  return forest
}

function createMidground() {
  const midground = new THREE.Group()
  midground.name = 'midground'
  midground.add(createSlopes(), createForest())
  return midground
}

function createForeground() {
  const foreground = new THREE.Group()
  foreground.name = 'foreground'
  foreground.add(createGround(), createTrail())
  return foreground
}

// One mountain: a big 5-sided cone (the rock) with a smaller cone on top (the snowy peak).
function createMountain(data, rockMaterial) {
  const mountain = new THREE.Group()

  const rock = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 5), rockMaterial)
  rock.scale.set(data.radius, data.height, data.radius)
  rock.position.y = data.height / 2

  // The snow cap is the top 35% of the mountain: the same cone shape, just smaller.
  const capShare = 0.35
  const cap = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 5), materials.peakSnow)
  // The cap is 3% wider than the rock, so it sits just outside it and doesn't flicker (z-fighting).
  cap.scale.set(data.radius * capShare * 1.03, data.height * capShare, data.radius * capShare * 1.03)
  // Place the cap so its tip is exactly at the tip of the rock.
  cap.position.y = data.height - (data.height * capShare) / 2

  mountain.add(rock, cap)
  mountain.position.set(data.x, 0, data.z)
  // Turning each mountain differently stops the row from looking copy-pasted.
  mountain.rotation.y = THREE.MathUtils.degToRad(data.angle)
  return mountain
}

// Each mountain: where it stands (x, z), how wide (radius), how high (height) and how much it is turned (angle).
// The coordinates are spread out unevenly on purpose, so the mountains look natural.
// They cover the front and both sides of the scene, but not behind the camera.
const nearMountains = [
  { x: -95, z: -10, radius: 28, height: 32, angle: 0 },
  { x: -85, z: -45, radius: 30, height: 36, angle: 20 },
  { x: -62, z: -80, radius: 32, height: 30, angle: 40 },
  { x: -35, z: -92, radius: 26, height: 38, angle: 10 },
  { x: -8, z: -85, radius: 30, height: 34, angle: 30 },
  { x: 28, z: -98, radius: 28, height: 40, angle: 50 },
  { x: 58, z: -82, radius: 32, height: 32, angle: 15 },
  { x: 82, z: -50, radius: 30, height: 36, angle: 35 },
  { x: 98, z: -12, radius: 28, height: 30, angle: 5 },
]

// The far mountains are bigger and further away.
const farMountains = [
  { x: -120, z: -60, radius: 44, height: 58, angle: 15 },
  { x: -100, z: -105, radius: 46, height: 62, angle: 35 },
  { x: -62, z: -130, radius: 42, height: 66, angle: 0 },
  { x: -22, z: -142, radius: 46, height: 56, angle: 25 },
  { x: 20, z: -135, radius: 44, height: 62, angle: 45 },
  { x: 58, z: -148, radius: 42, height: 58, angle: 10 },
  { x: 95, z: -118, radius: 46, height: 64, angle: 30 },
  { x: 122, z: -70, radius: 44, height: 56, angle: 20 },
]

// Background: two groups of big mountains behind and beside the trail.
function createBackground() {
  const background = new THREE.Group()
  background.name = 'background'

  nearMountains.forEach((data) => background.add(createMountain(data, materials.rockNear)))
  farMountains.forEach((data) => background.add(createMountain(data, materials.rockFar)))

  return background
}

// Adds the environment to the existing scene.
export function createEnvironment(scene) {
  scene.add(createForeground())
  scene.add(createMidground())
  scene.add(createBackground())
}
