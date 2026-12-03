import * as THREE from 'three'

// World-space points follow the existing trail; the curve smooths the turns between them.
const WALKING_PATH = [
  [-0.7, 0, 7],
  [-0.5, 0, -2.8],
  [-0.7, 0, -12.6],
  [-1, 0, -22.5],
  [-1.2, 0, -32.4],
  [-1.6, 0, -42.3],
]

// Camera offsets and footprint spacing are measured in Three.js world units.
const CAMERA_TRAIL_DISTANCE = 7.5
const CAMERA_HEIGHT = 1.75
const CAMERA_LOOK_AHEAD_DISTANCE = 10
const CAMERA_FOLLOW_SPEED = 6
const CAMERA_BOB_HEIGHT = 0.035
const FOOTPRINT_SPACING = 1.25
const FIRST_FOOTPRINT_DISTANCE = 0.85
const FOOTPRINT_LEAD = 0.7
const FOOTPRINT_WIDTH = 0.22
const FOOTPRINT_LENGTH = 0.48

function createFootprintGeometry() {
  // Draw the sole in 2D; the narrower end is the heel and the rounded end is the toe.
  const shape = new THREE.Shape()
  shape.moveTo(-0.08, -0.22)
  shape.quadraticCurveTo(-0.12, -0.2, -0.12, -0.12)
  shape.lineTo(-0.1, 0.13)
  shape.quadraticCurveTo(-0.09, 0.23, 0, 0.24)
  shape.quadraticCurveTo(0.09, 0.23, 0.1, 0.13)
  shape.lineTo(0.12, -0.12)
  shape.quadraticCurveTo(0.12, -0.2, 0.08, -0.22)
  shape.quadraticCurveTo(0, -0.26, -0.08, -0.22)

  // ShapeGeometry starts in XY; rotate it onto the snow plane (XZ).
  const geometry = new THREE.ShapeGeometry(shape)
  geometry.rotateX(-Math.PI / 2)
  // Scale the outline's 0.24-by-0.5 size to the configured footprint dimensions.
  geometry.scale(FOOTPRINT_WIDTH / 0.24, 1, FOOTPRINT_LENGTH / 0.5)
  return geometry
}

export function createWalkingSystem(scene, camera) {
  // Catmull-Rom smooths the control points; getPointAt samples equal distances along the curve.
  // Its tension setting below controls how tightly the curve follows those points.
  const path = new THREE.CatmullRomCurve3(
    WALKING_PATH.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
    false,
    'catmullrom',
    0.5,
  )
  const pathLength = path.getLength()
  const cameraTargetPosition = new THREE.Vector3()
  const lookTargetPosition = new THREE.Vector3()
  const smoothedLookTarget = new THREE.Vector3()
  let cameraInitialized = false

  function getPathPositionAtDistance(distance) {
    // Convert world distance to getPointAt's normalized arc-length parameter.
    const progress = THREE.MathUtils.clamp(distance / pathLength, 0, 1)
    const position = path.getPointAt(progress)

    // Extend endpoint tangents so the camera can stay behind the start and look beyond the finish.
    if (distance < 0) {
      position.addScaledVector(path.getTangentAt(0).normalize(), distance)
    } else if (distance > pathLength) {
      position.addScaledVector(
        path.getTangentAt(1).normalize(),
        distance - pathLength,
      )
    }

    return position
  }

  const surfaceMeshes = []

  // Only the ground and trail are walkable; exclude the nearby hills from surface queries.
  scene.traverse((object) => {
    if (
      object.isMesh &&
      (object.name === 'ground' || (object.parent && object.parent.name === 'trail'))
    ) {
      surfaceMeshes.push(object)
    }
  })
  // Raycasts use world matrices, so update the transformed trail boxes before sampling them.
  scene.updateMatrixWorld(true)

  const raycaster = new THREE.Raycaster()
  const down = new THREE.Vector3(0, -1, 0)

  function getSurfaceHeight(x, z) {
    // Cast down from above the scene; Three.js sorts hits nearest-first, giving the snow surface.
    raycaster.set(new THREE.Vector3(x, 100, z), down)
    const intersections = raycaster.intersectObjects(surfaceMeshes, false)
    if (intersections.length === 0) {
      throw new Error(`Walking path has no snow surface at x=${x}, z=${z}`)
    }
    return intersections[0].point.y
  }

  // Reserve one instance per step location; footprints.count later controls which are visible.
  const maxFootprints = Math.floor(
    (pathLength - FOOTPRINT_LEAD - FIRST_FOOTPRINT_DISTANCE) / FOOTPRINT_SPACING,
  ) + 1
  // Instancing reuses one shape and material for every step.
  const footprints = new THREE.InstancedMesh(
    createFootprintGeometry(),
    new THREE.MeshStandardMaterial({ color: 0x8798a7, roughness: 1 }),
    maxFootprints,
  )
  footprints.name = 'footprints'

  const dummy = new THREE.Object3D()
  // Prebuild at equal path distances, alternating feet so steps follow the walking rhythm.
  for (let index = 0; index < maxFootprints; index += 1) {
    const distance = FIRST_FOOTPRINT_DISTANCE + index * FOOTPRINT_SPACING
    const progress = distance / pathLength
    const position = path.getPointAt(progress)
    const tangent = path.getTangentAt(progress).normalize()
    const leftFoot = index % 2 === 0
    const side = leftFoot ? 1 : -1

    // The sole faces -Z; yaw follows the path tangent and a perpendicular offset places each foot.
    const yaw = Math.atan2(-tangent.x, -tangent.z)
    position.x += tangent.z * side * 0.17
    position.z -= tangent.x * side * 0.17
    position.y = getSurfaceHeight(position.x, position.z) + 0.025

    dummy.position.copy(position)
    dummy.rotation.set(0, yaw, 0)
    dummy.updateMatrix()
    // InstancedMesh stores each sole's position and rotation in this transform matrix.
    footprints.setMatrixAt(index, dummy.matrix)
  }

  footprints.instanceMatrix.needsUpdate = true
  // Compute frustum bounds with every instance active, then hide them until scroll reveals each step.
  footprints.count = maxFootprints
  footprints.computeBoundingSphere()
  footprints.count = 0
  scene.add(footprints)

  function setProgress(progress) {
    // Shared path distance synchronizes the invisible walker, camera targets, and visible steps.
    const walkDistance = THREE.MathUtils.clamp(progress, 0, 1) * pathLength

    // Sample by path distance so the camera follows bends instead of cutting across them.
    const cameraPosition = getPathPositionAtDistance(walkDistance - CAMERA_TRAIL_DISTANCE)
    // One bob cycle per step keeps the motion tied to walking, not elapsed time.
    const bob = Math.sin((walkDistance / FOOTPRINT_SPACING) * Math.PI * 2) * CAMERA_BOB_HEIGHT
    cameraPosition.y = getSurfaceHeight(cameraPosition.x, cameraPosition.z) + CAMERA_HEIGHT + bob
    cameraTargetPosition.copy(cameraPosition)

    // Aim ahead along the same curve so the view follows turns and stays on walkable terrain.
    const lookAhead = getPathPositionAtDistance(walkDistance + CAMERA_LOOK_AHEAD_DISTANCE)
    lookTargetPosition.copy(lookAhead)
    lookTargetPosition.y = getSurfaceHeight(lookAhead.x, lookAhead.z) + 0.2

    const footprintsBehindWalker = walkDistance - FOOTPRINT_LEAD
    // Reveal each prebuilt step only after the walker passes it; lowering count reverses cleanly.
    footprints.count = footprintsBehindWalker < FIRST_FOOTPRINT_DISTANCE
      ? 0
      : Math.min(
        maxFootprints,
        Math.floor(
          (footprintsBehindWalker - FIRST_FOOTPRINT_DISTANCE) / FOOTPRINT_SPACING,
        ) + 1,
      )
  }

  function update(deltaSeconds) {
    if (!cameraInitialized) {
      // Start at the first scroll target instead of easing in from the camera's origin.
      camera.position.copy(cameraTargetPosition)
      smoothedLookTarget.copy(lookTargetPosition)
      cameraInitialized = true
    } else {
      // Exponential damping uses frame delta, keeping camera smoothing consistent at any frame rate.
      const alpha = 1 - Math.exp(-CAMERA_FOLLOW_SPEED * Math.max(0, deltaSeconds))
      camera.position.lerp(cameraTargetPosition, alpha)
      smoothedLookTarget.lerp(lookTargetPosition, alpha)
    }

    camera.lookAt(smoothedLookTarget)
  }

  return { setProgress, update }
}
