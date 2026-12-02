import * as THREE from 'three'
import gsap from 'gsap'

// Placeholder: slightly whiter than the slope so the avalanche stands out against it.
const snowMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, flatShading: true })

// Each snow chunk: where it sits inside the avalanche (x, y, z), its size (radius),
// how much it is stretched per axis (stretch) and how much it is turned (turn, in degrees).
// The first chunk is the big central mass; the rest are smaller masses around it.
const avalancheChunks = [
  { x: 0, y: 0, z: 0, radius: 1.7, stretch: [1.3, 0.9, 1.1], turn: [10, 25, 0] },
  { x: -1.6, y: -0.3, z: 0.9, radius: 1.0, stretch: [1.2, 0.8, 1], turn: [30, 70, 15] },
  { x: 1.7, y: -0.2, z: -0.6, radius: 1.1, stretch: [1, 0.9, 1.3], turn: [0, 40, 25] },
  { x: 0.4, y: 0.6, z: 1.5, radius: 0.9, stretch: [1.1, 1, 0.9], turn: [45, 10, 30] },
  { x: -0.5, y: 0.5, z: -1.5, radius: 1.0, stretch: [0.9, 1, 1.2], turn: [15, 55, 5] },
  { x: 2.6, y: -0.5, z: 0.7, radius: 0.6, stretch: [1, 0.8, 1], turn: [60, 20, 40] },
  { x: -2.6, y: -0.5, z: -0.5, radius: 0.65, stretch: [1.2, 0.8, 1], turn: [20, 80, 10] },
  { x: 1.0, y: -0.6, z: 2.3, radius: 0.55, stretch: [1, 0.9, 1.1], turn: [35, 15, 50] },
  { x: -1.0, y: -0.6, z: -2.4, radius: 0.5, stretch: [1.1, 0.8, 1], turn: [5, 65, 20] },
  { x: 0.2, y: 1.1, z: 0, radius: 0.7, stretch: [1, 1, 1], turn: [50, 35, 0] },
]

// The avalanche: a group of low-poly snow chunks that together form one irregular mass.
// Because it is a group, you can move or scale all chunks at once.
export function createAvalanche() {
  const avalanche = new THREE.Group()
  avalanche.name = 'avalanche'

  // Detail 0 is the plain 20-faced icosahedron: the most low-poly version of a rounded lump.
  // One geometry is shared by all chunks; each chunk gets its own size and shape through scale.
  const geometry = new THREE.IcosahedronGeometry(1, 0)

  avalancheChunks.forEach((chunk) => {
    const mesh = new THREE.Mesh(geometry, snowMaterial)
    mesh.scale.set(
      chunk.radius * chunk.stretch[0],
      chunk.radius * chunk.stretch[1],
      chunk.radius * chunk.stretch[2],
    )
    mesh.position.set(chunk.x, chunk.y, chunk.z)
    // Three.js rotates in radians, so we convert from degrees.
    mesh.rotation.set(
      THREE.MathUtils.degToRad(chunk.turn[0]),
      THREE.MathUtils.degToRad(chunk.turn[1]),
      THREE.MathUtils.degToRad(chunk.turn[2]),
    )
    avalanche.add(mesh)
  })

  return avalanche
}

// How long the whole slide takes, in seconds. Change this to make the avalanche faster or slower.
const DURATION = 6

// Easing curve: 'power2.in' starts slow and keeps speeding up. Other options: 'power1.in' (gentler),
// 'power3.in' (more dramatic), 'none' (constant speed).
const EASE = 'power2.in'

// The path the avalanche follows, as [x, y, z] points. Together they form the trajectory.
// The right-hand slope is a cone with its center at (x 9, z -14), and the flat side facing the trail
// runs in the direction (-0.951, -0.309). The first four points follow that flat side downhill,
// lying on the surface (height = 10 * (1 - distance / 7.28)) with 0.3 added so the snow rests on top of it.
// The last points cross the flat ground to the trail. Change a point to bend the path.
const controlPoints = [
  [6.15, 6.2, -14.93], // top of the slope: where the avalanche starts
  [4.72, 4.1, -15.39],
  [3.29, 2.1, -15.85],
  [2.08, 0.9, -16.25], // foot of the slope: the snow now rests on the ground (y 0.9 = about half a chunk)
  [0.6, 0.9, -16.7],
  [-0.7, 0.9, -17.4], // the trail
]

// Moves the avalanche along a curve with a GSAP timeline.
// The timeline starts paused, so it can be controlled later with timeline.progress(0..1) (for example by scroll).
export function createAvalancheAnimation(avalanche) {
  // CatmullRomCurve3 draws a smooth curve that passes through every control point,
  // so the avalanche does not move in sharp zigzags between points.
  const curve = new THREE.CatmullRomCurve3(
    controlPoints.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
  )

  // GSAP animates this plain number. The curve turns it into a position.
  const state = { progress: 0 }

  function updatePosition() {
    // getPointAt spreads the points by distance along the curve, so equal progress steps
    // are equal distances. (getPoint would speed up and slow down depending on point spacing.)
    avalanche.position.copy(curve.getPointAt(state.progress))
  }

  const timeline = gsap.timeline({ paused: true })
  timeline.to(state, {
    progress: 1,
    duration: DURATION,
    ease: EASE,
    onUpdate: updatePosition,
  })

  // Place the avalanche at the start of the curve before anything plays.
  updatePosition()

  return timeline
}
