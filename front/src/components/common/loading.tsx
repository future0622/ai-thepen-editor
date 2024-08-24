import CircularProgress from "@mui/material/CircularProgress";
import Grid from "@mui/material/Grid";

const Loading = () => {
  return (
    <Grid container justifyContent="center" alignItems="center" width="100%" height="100%">
      <Grid item>
        <CircularProgress />
      </Grid>
    </Grid>
  );
};

export default Loading;
