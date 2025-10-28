import { useAuth0 } from "@auth0/auth0-react";
import RefreshIcon from "@mui/icons-material/Refresh";
import Box from "@mui/material/Box/Box";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import IconButton from "@mui/material/IconButton";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import TextField from "@mui/material/TextField/TextField";
import Typography from "@mui/material/Typography";
import { useEffect, useRef, useState } from "react";
import { Fragment } from "react/jsx-runtime";
import { useRecoilState, useRecoilValue } from "recoil";
import { AIProcessRequest } from "../../requests/ai-process-request";
import {
    accessTokenState,
    charaTrainingParamsState,
    charaTrainingProcessState,
} from "../../states/global-state";
import {
    CANVAS_BACKGROUND_COLOR,
    DEFAULT_MAX_PROGRESS,
    LAYOUT_HOVER_COLOR,
    RIGHT_SIDEBAR_SELECTED_LINE_COLOR,
} from "../../types/const";
import type { JobOrderDBSchema } from "../../types/jobTypes";
import ExecuteButtonContainer from "../common/execute-button-container";
import LinerProgressBar from "../common/liner-progress-bar";

const CharaTrainingToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const { user } = useAuth0();
  const charaTrainingRequestParams = useRecoilValue(charaTrainingParamsState);
  const [selectedImageFileName, setSelectedImageFileName] = useState<
    string | null
  >(null);
  const [captionContent, setCaptionContent] = useState<string>("");
  const [jobStatus, setJobStatus] = useState<JobOrderDBSchema[]>([]);
  const [viewMode, setViewMode] = useState<"training" | "history">("training");
  const [charaTrainingProcess, setCharaTrainingProcess] = useRecoilState(
    charaTrainingProcessState,
  );
  const isCanceledRef = useRef(false);

  useEffect(() => {
    const loadCaptionContent = async () => {
      if (selectedImageFileName !== null) {
        const content = await getCaptionContent(selectedImageFileName);
        setCaptionContent(content);
      } else {
        setCaptionContent("");
      }
    };

    loadCaptionContent();
  }, [selectedImageFileName, charaTrainingRequestParams.captionFiles]);

  // 選択されたファイルが存在するかチェック
  useEffect(() => {
    if (selectedImageFileName !== null) {
      const fileExists = charaTrainingRequestParams.imageFiles.some(
        (file) => file.name === selectedImageFileName,
      );
      if (!fileExists) {
        setSelectedImageFileName(null);
      }
    }
  }, [charaTrainingRequestParams.imageFiles, selectedImageFileName]);

  // 初回描画時にジョブ状態取得
  useEffect(() => {
    const fetchInitialJobStatus = async () => {
      if (!user?.email || !accessToken) return;

      try {
        const response = await AIProcessRequest.getJobStatus(
          accessToken,
          user.email,
        );
        setJobStatus(response.jobs);
      } catch (error) {
        console.error("Failed to fetch initial job status:", error);
      }
    };

    fetchInitialJobStatus();
  }, [user?.email, accessToken]);

  const refreshJobStatus = async () => {
    if (!user?.email || !accessToken) return;

    try {
      const response = await AIProcessRequest.getJobStatus(
        accessToken,
        user.email,
      );
      setJobStatus(response.jobs);
    } catch (error) {
      console.error("Failed to refresh job status:", error);
    }
  };

  const setProgress = (nextProgress: number) => {
    setCharaTrainingProcess((prev) => ({
      ...prev,
      progress: nextProgress,
    }));
  };
  const cancelProcess = () => {
    isCanceledRef.current = true;
    setCharaTrainingProcess((prev) => ({
      ...prev,
      isSubmitting: false,
    }));
  };

  const hasMatchingCaption = (imageFile: File): boolean => {
    const imageBaseName = imageFile.name.replace(/\.[^/.]+$/, "");
    return charaTrainingRequestParams.captionFiles.some((captionFile) => {
      const captionBaseName = captionFile.name.replace(/\.[^/.]+$/, "");
      return imageBaseName === captionBaseName;
    });
  };

  const handleOperateTraining = async () => {
    if (charaTrainingRequestParams.imageFiles.length === 0) {
      alert("画像ファイルがアップロードされていません。");
      return;
    }
    if (!charaTrainingRequestParams.trainingBaseModel) {
      alert("ベースモデルが選択されていません。");
      return;
    }
    if (!charaTrainingRequestParams.outputName) {
      alert("出力ファイル名が入力されていません。");
      return;
    }
    if (!user?.email || !accessToken) {
      alert("ユーザー情報の取得に失敗しました。再度ログインしてください。");

      return;
    }

    setCharaTrainingProcess((prev) => ({
      ...prev,
      progress: 0,
      isSubmitting: true,
    }));
    try {
      await AIProcessRequest.executeLoraTraining(
        accessToken,
        user.email,
        charaTrainingRequestParams,
      );
      if (isCanceledRef.current === true) {
        isCanceledRef.current = false;
        setCharaTrainingProcess((prev) => ({
          ...prev,
          isSubmitting: false,
        }));
        return;
      }
      alert(
        "学習処理のリクエストが完了しました。ジョブ履歴タブから進捗を確認できます。",
      );
      const response = await AIProcessRequest.getJobStatus(
        accessToken,
        user.email,
      );
      setJobStatus(response.jobs);
    } catch (error: any) {
      console.error(error);
      if (isCanceledRef.current === false) {
        const errorMessage =
          error.response?.data?.detail?.message ||
          error.response?.data?.message ||
          error.message ||
          "学習処理のリクエストに失敗しました。";
        alert(errorMessage);
      }
    }
    setCharaTrainingProcess((prev) => ({
      ...prev,
      isSubmitting: false,
    }));
  };

  const getCaptionContent = async (selectedImageFileName: string | null) => {
    if (selectedImageFileName === null) return "画像が選択されていません";

    const captionFile = charaTrainingRequestParams.captionFiles.find((file) => {
      const fileNameWithoutExt = file.name.replace(/\.[^/.]+$/, "");
      const imageNameWithoutExt = selectedImageFileName.replace(
        /\.[^/.]+$/,
        "",
      );
      return fileNameWithoutExt === imageNameWithoutExt;
    });

    if (!captionFile) return "対応するキャプションファイルがありません";

    // Fileのテキストの中身取り出し
    const reader = new FileReader();
    const fileContent = await new Promise<string>((resolve, reject) => {
      reader.onload = () => {
        if (typeof reader.result === "string") {
          resolve(reader.result);
        } else {
          reject("ファイルの内容が文字列ではありません");
        }
      };
      reader.onerror = () => {
        reject("ファイルの読み込みに失敗しました");
      };
      reader.readAsText(captionFile);
    });

    return fileContent;
  };

  return (
    <Fragment>
      {/* ビュー切り替えタブ */}
      <Tabs
        value={viewMode}
        onChange={(_, newValue) => setViewMode(newValue)}
        sx={{
          borderBottom: 1,
          borderColor: "divider",
          mb: 2,
          "& .MuiTab-root": {
            color: LAYOUT_HOVER_COLOR,
            "&.Mui-selected": {
              color: RIGHT_SIDEBAR_SELECTED_LINE_COLOR,
            },
          },
        }}
      >
        <Tab value="training" label="学習実行" />
        <Tab value="history" label="履歴確認" />
      </Tabs>

      {viewMode === "training" ? (
        // 学習実行ビュー
        <Fragment>
          <Grid container>
            <Grid item>
              <Typography width={"100%"}>キャラクター学習を行います</Typography>
            </Grid>
          </Grid>
          <Grid item xs={12}>
            <Typography>対象画像</Typography>
            <ExecuteButtonContainer
              executeButton={
                charaTrainingProcess.isSubmitting ? (
                  <LinerProgressBar
                    currentProgress={charaTrainingProcess.progress}
                    maxProgress={DEFAULT_MAX_PROGRESS}
                    progressMilSec={1000}
                    cancelProcess={cancelProcess}
                    setProgress={setProgress}
                  />
                ) : (
                  <Button
                    onClick={handleOperateTraining}
                    variant="contained"
                    color="primary"
                    tabIndex={-1}
                  >
                    実行
                  </Button>
                )
              }
            >
              <Grid container spacing={1} pt={4}>
                {charaTrainingRequestParams.imageFiles.map((file) => {
                  const hasCaptionMatch = hasMatchingCaption(file);
                  return (
                    <Grid
                      item
                      key={file.name}
                      xs={12 / 5}
                      sm={12 / 5}
                      md={12 / 5}
                    >
                      <Box
                        position="relative"
                        onClick={() => {
                          setSelectedImageFileName(file.name);
                        }}
                      >
                        <img
                          src={URL.createObjectURL(file)}
                          alt={`${file.name.replace(/\.[^/.]+$/, "")} preview`}
                          style={{
                            width: "100%",
                            objectFit: "cover",
                            borderRadius: "4px",
                            border: "1px solid #ddd",
                          }}
                        />
                        {!hasCaptionMatch && (
                          <Box
                            sx={{
                              position: "absolute",
                              top: 0,
                              left: 0,
                              width: "100%",
                              height: "100%",
                              opacity: 0.6,
                              backgroundColor: "lightgray",
                              borderRadius: "4px",
                            }}
                          />
                        )}
                      </Box>
                    </Grid>
                  );
                })}
                {charaTrainingRequestParams.imageFiles.length === 0 && (
                  <Grid item xs={12}>
                    <Typography variant="body2" color="textSecondary">
                      画像がアップロードされていません
                    </Typography>
                  </Grid>
                )}
              </Grid>
            </ExecuteButtonContainer>
          </Grid>
          {selectedImageFileName !== null &&
            (() => {
              const selectedFile = charaTrainingRequestParams.imageFiles.find(
                (file) => file.name === selectedImageFileName,
              );
              if (!selectedFile) return null;

              return (
                <Grid container spacing={2} mt={0}>
                  <Grid item xs={6}>
                    <Box
                      textAlign={"center"}
                      height={"70vh"}
                      paddingX={2}
                      paddingY={4}
                      sx={{ background: CANVAS_BACKGROUND_COLOR }}
                    >
                      <img
                        src={URL.createObjectURL(selectedFile)}
                        alt="Preview"
                        style={{
                          maxWidth: "100%",
                          maxHeight: "100%",
                          objectFit: "contain",
                        }}
                      />
                    </Box>
                  </Grid>

                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      multiline
                      rows={20}
                      label="タグ"
                      value={captionContent}
                      variant="outlined"
                    />
                  </Grid>
                </Grid>
              );
            })()}
        </Fragment>
      ) : (
        // 履歴確認ビュー
        <Fragment>
          <Box display="flex" alignItems="center" gap={1} mb={2}>
            <Typography variant="h6">学習ジョブ履歴</Typography>
            <IconButton onClick={refreshJobStatus} title="履歴を更新">
              <RefreshIcon />
            </IconButton>
          </Box>
          {jobStatus.length === 0 ? (
            <Typography variant="body2" color="textSecondary">
              履歴がありません
            </Typography>
          ) : (
            <Grid container spacing={2}>
              {[...jobStatus]
                .sort((a, b) => {
                  const dateA = new Date(a.created_at || "");
                  const dateB = new Date(b.created_at || "");
                  return dateB.getTime() - dateA.getTime(); // 新しい順
                })
                .map((job, index) => (
                  <Grid item xs={12} key={job.job_order_id || index}>
                    <Box
                      sx={{
                        p: 2,
                        border: 1,
                        borderColor: "divider",
                        borderRadius: 3,
                        backgroundColor: "#f9f9f9",
                      }}
                    >
                      <Typography variant="subtitle1" gutterBottom>
                        ジョブ：{job.job_order_id || "N/A"}
                      </Typography>
                      <Grid container spacing={1}>
                        <Grid item xs={12}>
                          <Typography variant="body2">
                            <strong>作成日時:</strong> {job.created_at || "N/A"}
                          </Typography>
                        </Grid>
                        <Grid item xs={12}>
                          <Typography variant="body2">
                            <strong>更新日時:</strong> {job.updated_at || "N/A"}
                          </Typography>
                        </Grid>
                        <Grid item xs={12}>
                          <Typography variant="body2">
                            <strong>ジョブタイプ:</strong>{" "}
                            {job.job_type || "N/A"}
                          </Typography>
                        </Grid>
                        <Grid item xs={12}>
                          <Typography variant="body2">
                            <strong>ステータス:</strong> {job.status || "N/A"}
                          </Typography>
                        </Grid>
                        <Grid item xs={12}>
                          <Typography variant="body2">
                            <strong>実行ユーザー:</strong>{" "}
                            {job.execute_user_id || "N/A"}
                          </Typography>
                        </Grid>
                        <Grid item xs={12}>
                          <Typography variant="body2">
                            <strong>メッセージ:</strong> {job.message || "null"}
                          </Typography>
                        </Grid>
                        <Grid item xs={12}>
                          <Typography variant="body2">
                            <strong>詳細:</strong>
                          </Typography>
                          <Box
                            component="pre"
                            sx={{
                              fontSize: "0.75rem",
                              backgroundColor: "#f0f0f0",
                              p: 1,
                              borderRadius: 1,
                              overflow: "auto",
                              maxHeight: "200px",
                            }}
                          >
                            {job.details
                              ? JSON.stringify(job.details, null, 2)
                              : "null"}
                          </Box>
                        </Grid>
                      </Grid>
                    </Box>
                  </Grid>
                ))}
            </Grid>
          )}
        </Fragment>
      )}
    </Fragment>
  );
};

export default CharaTrainingToolContent;
