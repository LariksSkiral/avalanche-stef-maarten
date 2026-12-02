import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { createEnvironment } from './environment.js'
import { createAvalanche, createAvalancheAnimation } from './avalanche.js'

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

// Position and path of the avalanche are set in avalancheAnimation.js (the first control point is the start).
const avalanche = createAvalanche()
avalanche.scale.setScalar(1)
scene.add(avalanche)

// Paused on purpose: scroll will control it later with avalancheTimeline.progress(0..1).
const avalancheTimeline = createAvalancheAnimation(avalanche)
// Temporary, for testing in the browser console: avalancheTimeline.play(), .reverse(), .progress(0.5)
window.avalancheTimeline = avalancheTimeline

// Temporary test control: spacebar plays the avalanche, pressing it again resets it to the start.
window.addEventListener('keydown', (event) => {
  if (event.code !== 'Space') return
  event.preventDefault() // stops the page from scrolling

  if (avalancheTimeline.progress() === 0) {
    avalancheTimeline.play()
  } else {
    // pause() first, so a running animation stops before it jumps back to the start
    avalancheTimeline.pause().progress(0)
  }
})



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
