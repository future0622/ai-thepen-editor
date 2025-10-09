import { ThreeSixty, ZoomIn, ZoomOut } from "@mui/icons-material";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useRecoilState } from "recoil";
import { changeBackgroundAngleParamsState } from "../../states/global-state";
import { EditorMenu, EditorMenuLabel } from "../../types/const";
import BaseImageUploadButton from "../common/base-image-upload-button";

const ChangeBackgroundAngleParamPanel = () => {
  const [params, setParams] = useRecoilState(changeBackgroundAngleParamsState);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const target = event.target as HTMLInputElement;
    const value = target.value;
    const name = target.name;

    if (name === "num") {
      const numValue = parseInt(value) || 1;
      setParams((prev) => ({ ...prev, [name]: Math.max(1, Math.min(4, numValue)) }));
    } else {
      setParams((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleAngleTypeChange = (
    angleType:
      | "move_up"
      | "move_down"
      | "move_left"
      | "move_right"
      | "rotate_up"
      | "rotate_down"
      | "rotate_left"
      | "rotate_right"
      | "zoom_in"
      | "zoom_out",
  ) => {
    setParams((prev) => {
      const currentAngleTypes = prev.angleTypes;
      const isSelected = currentAngleTypes.includes(angleType);

      if (isSelected) {
        return {
          ...prev,
          angleTypes: currentAngleTypes.filter((type) => type !== angleType),
        };
      } else {
        return {
          ...prev,
          angleTypes: [...currentAngleTypes, angleType],
        };
      }
    });
  };

  return (
    <>
      <Box p={2}>
        <Typography width={"100%"} textAlign={"center"}>
          {EditorMenuLabel.get(EditorMenu.changeBackgroundAngle)}
        </Typography>
        <Typography mt={1} width={"100%"} textAlign={"left"}>
          背景画像のアングルを変更します
        </Typography>

        <Box mt={3}>
          <BaseImageUploadButton />
        </Box>

        <Grid container rowSpacing={2} columnSpacing={1} mt={2}>
          <Grid item xs={12}>
            <Typography variant="subtitle2" gutterBottom>
              アングル変更タイプ
            </Typography>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              {/* Move buttons */}
              <Typography variant="subtitle2" sx={{ fontSize: "0.8rem", fontWeight: "bold", mb: 1 }}>
                移動 (Move)
              </Typography>
              <Box display="flex" justifyContent="center">
                <Box
                  position="relative"
                  width={220}
                  height={150}
                  display="flex"
                  justifyContent="center"
                  alignItems="center"
                >
                  <ArrowIcon />
                  <Button
                    variant={params.angleTypes.includes("move_up") ? "contained" : "outlined"}
                    sx={{
                      position: "absolute",
                      top: 0,
                      left: "50%",
                      transform: "translateX(-50%)",
                    }}
                    onClick={() => handleAngleTypeChange("move_up")}
                  >
                    上へ
                  </Button>
                  <Button
                    variant={params.angleTypes.includes("move_down") ? "contained" : "outlined"}
                    sx={{
                      position: "absolute",
                      bottom: 0,
                      left: "50%",
                      transform: "translateX(-50%)",
                    }}
                    onClick={() => handleAngleTypeChange("move_down")}
                  >
                    下へ
                  </Button>
                  <Button
                    variant={params.angleTypes.includes("move_left") ? "contained" : "outlined"}
                    sx={{
                      position: "absolute",
                      left: 0,
                      top: "50%",
                      transform: "translateY(-50%)",
                    }}
                    onClick={() => handleAngleTypeChange("move_left")}
                  >
                    左へ
                  </Button>
                  <Button
                    variant={params.angleTypes.includes("move_right") ? "contained" : "outlined"}
                    sx={{
                      position: "absolute",
                      right: 0,
                      top: "50%",
                      transform: "translateY(-50%)",
                    }}
                    onClick={() => handleAngleTypeChange("move_right")}
                  >
                    右へ
                  </Button>
                </Box>
              </Box>

              {/* Rotate buttons */}
              <Typography variant="subtitle2" sx={{ fontSize: "0.8rem", fontWeight: "bold", mb: 1, mt: 2 }}>
                回転 (Rotate)
              </Typography>
              <Box display="flex" justifyContent="center">
                <Box position="relative" width={220} height={150}>
                  <Button
                    variant={params.angleTypes.includes("rotate_up") ? "contained" : "outlined"}
                    onClick={() => handleAngleTypeChange("rotate_up")}
                    sx={{
                      position: "absolute",
                      top: 0,
                      left: "50%",
                      transform: "translateX(-50%)",
                    }}
                    startIcon={<ThreeSixty sx={{ transform: "rotate(270deg)" }} />}
                  >
                    上へ
                  </Button>
                  <Button
                    variant={params.angleTypes.includes("rotate_down") ? "contained" : "outlined"}
                    onClick={() => handleAngleTypeChange("rotate_down")}
                    sx={{
                      position: "absolute",
                      bottom: 0,
                      left: "50%",
                      transform: "translateX(-50%)",
                    }}
                    startIcon={<ThreeSixty sx={{ transform: "rotate(270deg) scaleX(-1)" }} />}
                  >
                    下へ
                  </Button>
                  <Button
                    variant={params.angleTypes.includes("rotate_left") ? "contained" : "outlined"}
                    onClick={() => handleAngleTypeChange("rotate_left")}
                    sx={{
                      position: "absolute",
                      left: 0,
                      top: "50%",
                      transform: "translateY(-50%)",
                    }}
                    startIcon={<ThreeSixty sx={{ transform: "scale(-1)" }} />}
                  >
                    左へ
                  </Button>
                  <Button
                    variant={params.angleTypes.includes("rotate_right") ? "contained" : "outlined"}
                    onClick={() => handleAngleTypeChange("rotate_right")}
                    sx={{
                      position: "absolute",
                      right: 0,
                      top: "50%",
                      transform: "translateY(-50%)",
                    }}
                    startIcon={<ThreeSixty sx={{ transform: "scaleY(-1)" }} />}
                  >
                    右へ
                  </Button>
                </Box>
              </Box>

              {/* Zoom buttons */}
              <Typography variant="subtitle2" sx={{ fontSize: "0.8rem", fontWeight: "bold", mb: 1, mt: 2 }}>
                ズーム (Zoom)
              </Typography>
              <Box display="flex" gap={1}>
                <Button
                  variant={params.angleTypes.includes("zoom_in") ? "contained" : "outlined"}
                  onClick={() => handleAngleTypeChange("zoom_in")}
                  startIcon={<ZoomIn />}
                >
                  拡大
                </Button>
                <Button
                  variant={params.angleTypes.includes("zoom_out") ? "contained" : "outlined"}
                  onClick={() => handleAngleTypeChange("zoom_out")}
                  startIcon={<ZoomOut />}
                >
                  縮小
                </Button>
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12}>
            <Typography variant="subtitle2" gutterBottom>
              生成枚数
            </Typography>
            <TextField
              fullWidth
              onChange={handleInputChange}
              name="num"
              label="生成枚数"
              type="number"
              InputProps={{ inputProps: { min: 1, max: 4 } }}
              value={params.num}
              variant="outlined"
            />
          </Grid>
          <Grid item xs={12}>
            <Box display="flex" flexDirection="column" alignItems="end">
              <TextField
                fullWidth
                onChange={handleInputChange}
                multiline
                rows={6}
                name="prompt"
                label="追加リクエスト"
                value={params.prompt}
                variant="outlined"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={params.NL_mode}
                    onChange={(e) => setParams((prev) => ({ ...prev, NL_mode: e.target.checked }))}
                    name="NL_mode"
                  />
                }
                label="日本語モード"
              />
            </Box>
          </Grid>
        </Grid>
      </Box>
    </>
  );
};

export default ChangeBackgroundAngleParamPanel;

const ArrowIcon = () => (
  <svg width="80" height="80" viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" fill="none">
    <defs>
      <marker
        id="arrow"
        viewBox="0 0 6 6"
        refX="3"
        refY="3"
        markerWidth="2.5"
        markerHeight="2.5"
        orient="auto-start-reverse"
      >
        <path d="M0,0 L6,3 L0,6 Z" fill="currentColor" />
      </marker>
    </defs>
    <line
      x1="40"
      y1="40"
      x2="40"
      y2="10"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      markerEnd="url(#arrow)"
    />
    <line
      x1="40"
      y1="40"
      x2="40"
      y2="70"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      markerEnd="url(#arrow)"
    />
    <line
      x1="40"
      y1="40"
      x2="10"
      y2="40"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      markerEnd="url(#arrow)"
    />
    <line
      x1="40"
      y1="40"
      x2="70"
      y2="40"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      markerEnd="url(#arrow)"
    />
    <circle cx="40" cy="40" r="2" fill="currentColor" />
  </svg>
);
