import type { ThemeOptions } from "@mui/material/styles";
import createTheme from "@mui/material/styles/createTheme";

const themeOptions: ThemeOptions = {
  typography: {
    fontFamily: "Inter",
    button: { textTransform: "none" },
  },
  components: {
    MuiPaper: {
      defaultProps: {
        variant: "outlined",
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: "outlined",
        size: "small",
      },
      styleOverrides: {
        root: {
          "& .MuiInputBase-root, & .MuiInputLabel-root": {
            fontSize: "0.875rem",
          },
          "& .MuiInputLabel-root.MuiInputLabel-shrink": {
            // With the smaller font size, the shrink effect
            // shouldn't go quite as high ("-6px" instead of "-9px")
            // in order for it to look correct.
            transform: "translate(14px, -6px) scale(0.75)",
          },
        },
      },
    },
    MuiInputBase: {
      styleOverrides: {
        root: {
          backgroundColor: "#FFFFFF",
        },
      },
    },
    MuiSelect: {
      defaultProps: {
        size: "small",
      },
    },
    MuiButton: {
      defaultProps: {
        size: "small",
        variant: "contained",
        color: "inherit",
        disableElevation: true,
      },
    },
    MuiChip: {
      defaultProps: {
        size: "small",
      },
    },
    MuiPagination: {
      styleOverrides: {
        ul: {
          justifyContent: "center",
        },
      },
    },
  },
  palette: {
    // primary: {
    //   main: "#0055ff",
    // },
    // secondary: {
    //   main: "#0beeff",
    // },
  },
};

const theme = createTheme(themeOptions);

export default theme;
