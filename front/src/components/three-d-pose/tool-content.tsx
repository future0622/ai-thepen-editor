
import { OrbitControls, useFBX } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import React, { Suspense, useRef } from 'react'
import * as THREE from 'three'

// FBXモデルをロードするコンポーネント
function FBXModel({ url }) {
  const fbx = useFBX(url)
  const modelRef = useRef()
  
  // 初期設定
  React.useEffect(() => {
    if (fbx) {
      // スケール調整
      fbx.scale.set(0.01, 0.01, 0.01)
      
      // モデルの位置を調整
      fbx.position.set(0, 0, 0)
      
      // アニメーションの設定（必要な場合）
      if (fbx.animations && fbx.animations.length > 0) {
        fbx.mixer = new THREE.AnimationMixer(fbx)
        fbx.action = fbx.mixer.clipAction(fbx.animations[0])
        fbx.action.play()
      }
      
      // refにモデルを設定
      modelRef.current = fbx
    }
  }, [fbx])
  
  // アニメーションの更新
  useFrame((state, delta) => {
    if (modelRef.current?.mixer) {
      modelRef.current.mixer.update(delta)
    }
  })
  
  // クローンを作成して返す（レンダリング時の問題を防ぐため）
  return fbx ? <primitive object={fbx} ref={modelRef} /> : null
}
// ローディング中に表示するコンポーネント
function LoadingFallback() {
  return (
    <mesh>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="hotpink" />
    </mesh>
  )
}
const ThreeDToolContent = () => {
 
  return (
    <div style={{ width: "50vw", height: "75vh" }}>
      <Canvas style={{ width: '100%', height: '100vh' }}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} />
      <Suspense fallback={<LoadingFallback />}>
        <FBXModel url="pose_model.fbx" />
      </Suspense>
      <OrbitControls />
    </Canvas>
    </div>
  );
}

export default ThreeDToolContent;