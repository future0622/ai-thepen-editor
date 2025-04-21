import * as THREE from 'three';
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { fragmentShader, vertexShader } from './shaders';

export interface SceneRefs {
  scene: THREE.Scene | null;
  camera: THREE.PerspectiveCamera | null;
  renderer: THREE.WebGLRenderer | null;
  controls: OrbitControls | null;
  currentModel: THREE.Group | null;
  gridHelper: THREE.GridHelper | null;
}

declare module 'three' {
  interface Mesh {
    applyOutline?: boolean;
  }
}

export const setupScene = (
  container: HTMLDivElement,
  backgroundColor: string,
): SceneRefs => {

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(backgroundColor);

  const camera = new THREE.PerspectiveCamera(
    75,
    1,
    0.1,
    1000
  );
  camera.position.set(0, 50, 300);

  camera.lookAt(scene.position);
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    // alpha: true,
    premultipliedAlpha: false
  });

  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.minDistance = 0.1;
  controls.maxDistance = 10000;
  
  var light = new THREE.DirectionalLight(0xffffff, 1);
  light.position.setScalar(10);
  scene.add(light);
  scene.add(new THREE.DirectionalLight(0xffffff, 0.5));

  const gridHelper = new THREE.GridHelper(400, 10);
  scene.add(gridHelper);

  setupLighting(scene);

  return {
    scene,
    camera,
    renderer,
    controls,
    currentModel: null,
    gridHelper,
  };
}

function setupLighting(scene: THREE.Scene) {
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambientLight);

  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
  directionalLight.position.set(5, 10, 7.5);
  scene.add(directionalLight);
}

export function createCustomMaterial(originalMaterial: THREE.Material) {
  let textureMap = null;
  if ('map' in originalMaterial && originalMaterial.map instanceof THREE.Texture) {
    textureMap = originalMaterial.map;
  }

  const uniforms = {
    textureMap: { value: textureMap },
    time: { value: 1.0 },
    ...originalMaterial.userData.uniforms
  };

  const shaderMaterial = new THREE.ShaderMaterial();
  shaderMaterial.onBeforeCompile = (shader) => {
    shader.uniforms = {
      ...shader.uniforms,
      ...uniforms,
    };
    shader.vertexShader = vertexShader;
    shader.fragmentShader = fragmentShader;
    shader.glslVersion = THREE.GLSL1;
  };

  shaderMaterial.transparent = originalMaterial.transparent;
  shaderMaterial.side = originalMaterial.side;
  shaderMaterial.blending = originalMaterial.blending;
  shaderMaterial.opacity = originalMaterial.opacity;

  if (originalMaterial.name) {
    shaderMaterial.name = originalMaterial.name;
  }

  return shaderMaterial;
}

export function centerMeshes(currentModel: THREE.Group) {
  const modelBoundingBox = new THREE.Box3().setFromObject(currentModel);

  if (modelBoundingBox.isEmpty()) {
      console.warn('Cannot center model: Bounding box is empty.');
      return;
  }
  const modelCenter = modelBoundingBox.getCenter(new THREE.Vector3());

  currentModel.position.sub(modelCenter);
  console.log('Model centered relative to its bounding box.');
}

export const applyShaderToModel = (model: THREE.Group) => {
  model.traverse((child) => {
      if (child instanceof THREE.SkinnedMesh || child instanceof THREE.Mesh) {
          if (Array.isArray(child.material)) {
              const materials = child.material.map(mat => {
                  return createCustomMaterial(mat);
              });
              child.material = materials;

          } else {
              child.material = createCustomMaterial(child.material);
          }
      }
  });
};
