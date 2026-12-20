import { createTheme } from "@mui/material/styles";

// Poori app ka colour, font aur roundness yahin se control hota hai
const theme = createTheme({
  palette: {
    primary: { main: "#1a73e8" }, // TaskPlanet jaisa blue
    background: { default: "#f0f2f5" },
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: "'Poppins', 'Segoe UI', sans-serif",
    button: { textTransform: "none", fontWeight: 600 },
  },
  components: {
    MuiPaper: {
      styleOverrides: { root: { boxShadow: "0 2px 12px rgba(0,0,0,0.06)" } },
    },
    MuiChip: { styleOverrides: { root: { borderRadius: 20 } } },
  },
});

export default theme;