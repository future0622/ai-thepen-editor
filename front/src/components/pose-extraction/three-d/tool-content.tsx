import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { alpha } from "@mui/material/styles";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useSetRecoilState } from "recoil";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { operationHistoriesState } from "../../../states/global-state";
import { EditorMenu } from "../../../types/const";
import DebugControls from "./debug-controls";
import { applyShaderToModel, centerMeshes, SceneRefs, setupScene } from "./utils";

export interface ThreeDViewProps {
  onLoadModel?: (loadFn: (url: string) => void) => void;
  exposeSaveImage?: (saveFn: () => void) => void;
  showGrid: boolean;
}
export const ThreeDView: React.FC<ThreeDViewProps> = ({ onLoadModel, exposeSaveImage, showGrid }: ThreeDViewProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRefs = useRef<SceneRefs>({
    scene: null,
    camera: null,
    renderer: null,
    controls: null,
    currentModel: null,
    gridHelper: null,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const setOperationHistories = useSetRecoilState(operationHistoriesState);

  // 画像保存機能
  const handleSaveImage = useCallback(async () => {
    if (!sceneRefs.current.renderer) return;

    // 現在のビューを描画
    if (sceneRefs.current.scene && sceneRefs.current.camera) {
      sceneRefs.current.renderer?.render(sceneRefs.current.scene, sceneRefs.current.camera);
    }

    // canvasから画像データを取得
    const canvas = sceneRefs.current.renderer.domElement;

    try {
      // Canvas データを Blob に変換
      const dataUrl = canvas.toDataURL("image/png");
      const blobData = await (await fetch(dataUrl)).blob();

      // File オブジェクトを作成
      const file = new File([blobData], "3d-view.png", { type: "image/png" });

      // 画像URLを作成
      const imageUrl = URL.createObjectURL(file);
      setOperationHistories((prev) => [
        {
          id: (prev.length + 1).toString(),
          contentUrl: imageUrl,
          file: file,
          isSelecting: false,
          operation: EditorMenu.poseExtraction,
          croppedArea: null,
          originalSize: null,
          createdAt: new Date().toISOString(),
          config: null,
          filledImage: null,
        },
        ...prev.map((history) => history),
      ]);
    } catch (error) {
      console.error("Error saving image:", error);
    }
  }, []);

  useEffect(() => {
    if (!containerRef.current) return;

    const backgroundColor = "#FFFFFF";
    const refs = setupScene(containerRef.current, backgroundColor);
    sceneRefs.current = refs;
    console.log("sceneRefs.current", sceneRefs.current);

    const loadModel = (url: string) => {
      setIsLoading(true);
      setError(null);

      const loader = new GLTFLoader();

      loader.load(
        url,
        (model) => {
          if (!sceneRefs.current.scene) return;

          if (sceneRefs.current.currentModel) {
            sceneRefs.current.scene.remove(sceneRefs.current.currentModel);
          }
          const object = model.scene;
          object.scale.set(100, 100, 100);

          sceneRefs.current.currentModel = object;

          applyShaderToModel(object);

          const scale = 2;
          object.scale.multiplyScalar(scale);

          // すべてのメッシュを取得
          const meshes: THREE.Mesh[] = [];
          object.traverse((child) => {
            if (child instanceof THREE.Mesh) {
              meshes.push(child);
            }
          });

          // すべてのメッシュを含むバウンディングボックスを計算
          const meshBoundingBox = new THREE.Box3();
          meshes.forEach((mesh) => {
            mesh.geometry.computeBoundingBox();
            const bbox = mesh.geometry.boundingBox!.clone();
            bbox.applyMatrix4(mesh.matrixWorld);
            meshBoundingBox.union(bbox);
          });

          sceneRefs.current.scene.add(object);

          setTimeout(() => {
            if (sceneRefs.current.scene && sceneRefs.current.currentModel) {
              centerMeshes(sceneRefs.current.currentModel);
              centerMeshes(sceneRefs.current.currentModel); // 2回呼び出して確実に中心を合わせる
            }
            setIsLoading(false);
          }, 1000);
        },
        (xhr) => {
          console.log((xhr.loaded / xhr.total) * 100 + "% loaded");
        },
        (error) => {
          console.error("Error loading Pose Model:", error);
          setError("Failed to load model");
          setIsLoading(false);
        },
      );
    };

    if (onLoadModel) {
      onLoadModel(loadModel);
    }

    const animate = () => {
      if (!sceneRefs.current.scene || !sceneRefs.current.camera) return;

      requestAnimationFrame(animate);
      sceneRefs.current.controls?.update();
      sceneRefs.current.renderer?.render(sceneRefs.current.scene, sceneRefs.current.camera);
    };
    animate();

    const handleResize = () => {
      if (!containerRef.current) return;
      const size = Math.min(containerRef.current.clientWidth, containerRef.current.clientHeight);
      sceneRefs.current.camera!.aspect = 1;
      sceneRefs.current.camera!.updateProjectionMatrix();
      sceneRefs.current.renderer!.setSize(size, size);
    };

    window.addEventListener("resize", handleResize);
    handleResize(); // 初期サイズを設定

    return () => {
      window.removeEventListener("resize", handleResize);
      sceneRefs.current.renderer?.dispose();
      containerRef.current?.removeChild(sceneRefs.current.renderer!.domElement);
    };
  }, [onLoadModel]);

  useEffect(() => {
    if (sceneRefs.current.gridHelper) {
      sceneRefs.current.gridHelper.visible = showGrid;
    }
  }, [showGrid]);

  useEffect(() => {
    if (exposeSaveImage) {
      exposeSaveImage(handleSaveImage);
    }
  }, [exposeSaveImage, handleSaveImage]);

  return (
    <Box
      sx={{
        width: "100%",
        bgcolor: (theme) => alpha(theme.palette.primary.main, 0.05),
        position: "relative",
        border: "1px solid #aaa",
      }}
    >
      <Box
        ref={containerRef}
        sx={{
          width: "100%",
          aspectRatio: "1 / 1",
        }}
      />
      {isLoading && (
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            bgcolor: "rgba(0, 0, 0, 0.6)",
          }}
        >
          <Typography sx={{ color: "common.white" }}>Loading...</Typography>
        </Box>
      )}
      {error && (
        <Box
          sx={{
            position: "absolute",
            top: 16,
            left: 16,
            bgcolor: "error.main",
            color: "common.white",
            px: 2,
            py: 1,
            borderRadius: (theme) => theme.shape.borderRadius,
          }}
        >
          {error}
        </Box>
      )}
    </Box>
  );
};

const ThreeDToolContent: React.FC<{ url: string }> = ({ url }) => {
  const [loadModel, setLoadModel] = useState<((url: string) => void) | null>(null);
  const [saveImage, setSaveImage] = useState<(() => void) | null>(null);
  const [showGrid, setShowGrid] = useState(false);

  const handleLoadModel = useCallback(
    (loadFn: (url: string) => void) => {
      setLoadModel(() => loadFn);
      if (url) loadFn(url);
    },
    [url],
  );

  const handleSetSaveImage = useCallback((saveFn: () => void) => {
    setSaveImage(() => saveFn);
  }, []);

  const handleToggleGrid = useCallback(() => {
    setShowGrid((prevShowGrid) => !prevShowGrid);
  }, []);

  return (
    <Box>
      <DebugControls
        onFileSelect={(url) => {
          loadModel?.(url);
        }}
        onSaveImage={() => saveImage?.()}
        showGrid={showGrid}
        onToggleGrid={handleToggleGrid}
      />
      <ThreeDView onLoadModel={handleLoadModel} exposeSaveImage={handleSetSaveImage} showGrid={showGrid} />
    </Box>
  );
};

export default ThreeDToolContent;
