import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { createEnvironment } from './environment.js'
import { createAvalanche } from './avalanche.js'

const canvas = document.querySelector('#app')
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

const scene = new THREE.Scene()
scene.background = new THREE.Color(0x111111)

const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 500)
camera.position.set(-0.5, 1.4, 10.13)


const controls = new OrbitControls(camera, canvas)
controls.enableDamping = true


createEnvironment(scene)

// The avalanche starts near the top of the right-hand slope.
// The slope is a 5-sided cone (center x 9, z -14). Its flat side that faces the trail points towards
// 252 degrees around the cone, so the avalanche sits on the middle of that flat side, not on a corner line.
// Change position to move all chunks, scale to make the whole mass bigger or smaller.
const avalanche = createAvalanche()
avalanche.position.set(6.15, 6.2, -14.9)
avalanche.scale.setScalar(1)
scene.add(avalanche)



scene.add(new THREE.AmbientLight(0xffffff, 0.4))
const light = new THREE.DirectionalLight(0xffffff, 2)
light.position.set(3, 4, 2)
scene.add(light)

function resize() {
  const { innerWidth: w, innerHeight: h } = window
  renderer.setSize(w, h, false)
  camera.aspect = w / h
  camera.updateProjectionMatrix()
}
window.addEventListener('resize', resize)
resize()

renderer.setAnimationLoop(() => {
  controls.update()
  renderer.render(scene, camera)
})
