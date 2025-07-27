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
          "& .MuiInputLabel-root": {
            color: "#cccccc",
            "&.Mui-focused": {
              color: "#ffffff",
            },
          },
          "& .MuiInputLabel-root.MuiInputLabel-shrink": {
            // With the smaller font size, the shrink effect
            // shouldn't go quite as high ("-6px" instead of "-9px")
            // in order for it to look correct.
            transform: "translate(14px, -6px) scale(0.75)",
          },
          "& .MuiOutlinedInput-root": {
            "& fieldset": {
              borderColor: "#666666",
            },
            "&:hover fieldset": {
              borderColor: "#888888",
            },
            "&.Mui-focused fieldset": {
              borderColor: "#aaaaaa",
            },
          },
        },
      },
    },
    MuiInputBase: {
      styleOverrides: {
        root: {
          backgroundColor: "#262626",
          color: "#ffffff",
          "&.Mui-disabled": {
            backgroundColor: "#1a1a1a",
            color: "#999999",
            "-webkit-text-fill-color": "#999999",
          },
        },
      },
    },
    MuiSelect: {
      defaultProps: {
        size: "small",
      },
      styleOverrides: {
        root: {
          "&.Mui-disabled": {
            "& .MuiSelect-select": {
              color: "#999999",
              "-webkit-text-fill-color": "#999999",
            },
          },
        },
        icon: {
          color: "#ffffff",
        },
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
    MuiAccordionSummary: {
      styleOverrides: {
        expandIconWrapper: {
          color: "#ffffff",
        },
      },
    },
    MuiFormControlLabel: {
      styleOverrides: {
        label: {
          color: "#ffffff",
          "&.Mui-disabled": {
            color: "#999999",
          },
        },
      },
    },
    MuiCheckbox: {
      styleOverrides: {
        root: {
          color: "#ffffff",
          "&.Mui-checked": {
            color: "#ffffff",
          },
          "&.Mui-disabled": {
            color: "#666666",
          },
        },
      },
    },
  },
  palette: {
    primary: {
      main: "#808080", // グレー系のプライマリーカラー
      light: "#a0a0a0",
      dark: "#606060",
      contrastText: "#ffffff",
    },
    secondary: {
      main: "#505050",
      light: "#707070",
      dark: "#303030",
      contrastText: "#ffffff",
    },
    background: {
      default: "#1a1a1a",
      paper: "#262626",
    },
    text: {
      primary: "#ffffff",
      secondary: "#cccccc",
    },
  },
};

const theme = createTheme(themeOptions);

export default theme;
