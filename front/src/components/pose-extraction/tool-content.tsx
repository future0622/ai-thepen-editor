import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import { OrbitControls, useFBX } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import React, { Suspense, useCallback, useRef, useState } from 'react';
import { Fragment } from "react/jsx-runtime";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import * as THREE from 'three';
import { AIProcessRequest } from "../../requests/ai-process-request";
import {
  accessTokenState,
  currentInputImageState,
  operationHistoriesState,
  poseExtractionParamsState,
  poseExtractionProcessState,
  rightSideMenuState
} from "../../states/global-state";
import { DEFAULT_MAX_PROGRESS, EditorMenu } from "../../types/const";
import ImageCanvas from "../common/input-image-canvas-v2";
import LinerProgressBar from "../common/liner-progress-bar";


const PoseExtractionToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const currentInputImage = useRecoilValue(currentInputImageState);
  const [poseExtractionProcess, setPoseExtractionProcess] = useRecoilState(poseExtractionProcessState);
  const poseExtractionRequestParams = useRecoilValue(poseExtractionParamsState);
  const isCanceledRef = useRef(false);
  const [isFetchedFbx, setIsFetchedFbx] = useState(false);
  const [fbxContentUrl, setFbxContentUrl] = useState<string | null>(null);
  
  

  const handleOperatePoseExtraction = async () => {
    if (!currentInputImage?.file) return;
    setPoseExtractionProcess((prev) => ({
      ...prev,
      progress: 0,
      isSubmitting: true,
    }));
    try {
      const outputContent = await AIProcessRequest.poseExtraction(
        accessToken,
        currentInputImage.file,
        poseExtractionRequestParams
      );
      console.log('outputContent')
      console.log(outputContent)
      if (isCanceledRef.current === true) {
        isCanceledRef.current = false;
        setPoseExtractionProcess((prev) => ({
          ...prev,
          isSubmitting: false,
        }));
        return;
      }

      const confirmedContent = outputContent
      const contentUrl = URL.createObjectURL(confirmedContent);
      setFbxContentUrl(contentUrl);
      setIsFetchedFbx(true); 
    } catch (error) {
      console.error(error);
      if (isCanceledRef.current === false) {
        alert("ポーズ抽出処理に失敗しました。");
      }
    }
    setPoseExtractionProcess((prev) => ({
      ...prev,
      isSubmitting: false,
    }));
  };


  const setProgress = (nextProgress: number) => {
    setPoseExtractionProcess((prev) => ({
      ...prev,
      progress: nextProgress,
    }));
  };
  const cancelProcess = () => {
    isCanceledRef.current = true;
    setPoseExtractionProcess((prev) => ({
      ...prev,
      isSubmitting: false,
    }));
  };

  return (
    <>
    {isFetchedFbx && fbxContentUrl? (
      <ThreeDToolContent url={fbxContentUrl} />
    ):(
      <Fragment>
        <Grid container>
          <Grid item>
            <Typography width={"100%"}>ポーズ抽出を行います</Typography>
          </Grid>
          <Grid item flex={1} />
          <Grid item>
            {poseExtractionProcess.isSubmitting ? (
              <LinerProgressBar
                currentProgress={poseExtractionProcess.progress}
                maxProgress={DEFAULT_MAX_PROGRESS}
                progressMilSec={1000}
                cancelProcess={cancelProcess}
                setProgress={setProgress}
              />
            ) : (
              <Button
                sx={{ mx: 1 }}
                onClick={handleOperatePoseExtraction}
                variant="contained"
                color="primary"
                tabIndex={-1}
              >
                ポーズ抽出を実行
              </Button>
            )}
          </Grid>
        </Grid>
        <Grid container spacing={2} mt={1}>
          <Grid item xs={6}>
            <Typography>対象画像</Typography>
            {currentInputImage?.url && (
              <ImageCanvas
                imageUrl={currentInputImage.url}
                mouseDownAction={() => {}}
                mouseMoveAction={() => {}}
                mouseUpAction={() => {}}
              />
            )}
          </Grid>
        </Grid>
      </Fragment>
    )}
    </>
  );
};

export default PoseExtractionToolContent;


const ThreeDToolContent:React.FC<{url:string}> = ({url}) => {
  const setOperationHistories = useSetRecoilState(operationHistoriesState);
  const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const captureRef = useRef(null);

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

  const handleOperateConfirmPose = async () => {
    if (!captureRef.current) return;
    
    try {
      // キャプチャを実行（1280x720サイズで取得）
      const blob = await captureRef.current.captureAsBlob(1280, 720);
      
      const imageUrl = URL.createObjectURL(blob);
      const file = new File([blob], 'pose.jpeg', { type: blob.type });
      setOperationHistories((prev) => [
        {
          id: (prev.length + 1).toString(),
          contentUrl: imageUrl,
          file: file,
          isSelecting: false,
          operation: EditorMenu.poseExtraction,
          createdAt: new Date().toISOString(),
          croppedArea: null,
          config: null,
          filledImage: null,
        },
        ...prev.map((history) => history),
      ]);
      setIsOpenRightSideMenu(true);
      
    } catch (error) {
      console.error('キャプチャに失敗しました:', error);
    }
  }
 
  return (
    <>
     <Grid container>
        <Grid item>
          <Typography width={"100%"}>素体調整を行います</Typography>
        </Grid>
        <Grid item flex={1} />
        <Grid item>
            <Button
              sx={{ mx: 1 }}
              onClick={handleOperateConfirmPose}
              variant="contained"
              color="primary"
              tabIndex={-1}
            >
              調整完了
            </Button>
        </Grid>
      </Grid>
    <div style={{ width: "50vw", height: "75vh" }}>
      <Canvas style={{ width: '100%', height: '100vh' }}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} />
      <Suspense fallback={<LoadingFallback />}>
        <FBXModel url={url} />
        <CaptureHelper ref={captureRef} />
      </Suspense>
      <OrbitControls />
    </Canvas>
    </div>
    </>
  );
}

const CaptureHelper = React.forwardRef((props, ref) => {
  const { gl, scene, camera } = useThree();
  
  // 指定サイズで画面をキャプチャする関数
  const captureScreenshot = useCallback((width = 1920, height = 1080) => {
    // 元のサイズを保存
    const originalSize = {
      width: gl.domElement.width,
      height: gl.domElement.height
    };
    
    const originalBgColor = scene.background ? scene.background.clone() : null;

    scene.background = new THREE.Color(0xffffff);
    // キャプチャ用にサイズ変更
    gl.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    
    // 現在のシーンをレンダリング
    gl.render(scene, camera);
    
    // 画像データとして取得
    const dataUrl = gl.domElement.toDataURL('image/jpeg', 0.9);

    
    // 元のサイズに戻す
    gl.setSize(originalSize.width, originalSize.height);
    scene.background = originalBgColor;
    camera.aspect = originalSize.width / originalSize.height;
    camera.updateProjectionMatrix();
    gl.render(scene, camera);
    
    return dataUrl;
  }, [gl, scene, camera]);
  
  // Blob形式で画像を取得
  const captureAsBlob = useCallback(async (width = 1920, height = 1080) => {
    const dataUrl = captureScreenshot(width, height);
    return fetch(dataUrl).then(res => res.blob());
  }, [captureScreenshot]);
  
  // 外部から呼び出せるように関数を公開
  React.useImperativeHandle(ref, () => ({
    captureScreenshot,
    captureAsBlob
  }));
  
  return null;
});