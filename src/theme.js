// src/theme.js
import { createTheme, responsiveFontSizes } from "@mui/material/styles";

// 1) Base theme create karein.
//    Yeh aapki design tokens (colors, radius, typography, component overrides) define karta hai.
let theme = createTheme({
  palette: {
    // Light mode palette (dark mode chahiye ho to 'dark' kardo)
    mode: "light",

    // Brand colors — in components me "primary.main" / "secondary.main" use hoga
    primary: { main: "#7c4dff" },   // Purple-ish
    secondary: { main: "#ff6d00" }, // Orange

    // Backgrounds — Container/Box me "background.default" use kar rahe the
    background: { default: "#f8f9fb" },
  },

  // Global shape — components ka default borderRadius
  shape: {
    borderRadius: 10, // Buttons + other surfaces ke liye rounded feel
  },

  typography: {
    // NOTE: Agar custom font use karni ho (Inter), ensure index.html me font load ho.
    // fontFamily ko yahan add kar sakte ho:
    // fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',

    h5: { fontWeight: 700 }, // Login/Register headings ko bold
    button: { textTransform: "none", fontWeight: 600 }, // Buttons: NO CAPS + semi-bold
  },

  components: {
    // Component-level defaults/overrides:
    MuiButton: {
      // Har Button pe default elevation band
      defaultProps: { disableElevation: true },
      // Consistent radius + vertical padding across app
      styleOverrides: {
        root: { borderRadius: 10, paddingBlock: 12 },
      },
    },

    MuiTextField: {
      // Har TextField by default fullWidth + size="medium"
      defaultProps: { fullWidth: true, size: "medium" },
    },

    // (EXAMPLE) Agar aapko Links ka underline hamesha hover par hi chahiye:
    // MuiLink: {
    //   defaultProps: { underline: "hover" },
    // },

    // (EXAMPLE) Agar Container ki default maxWidth ko tweak karna ho:
    // MuiContainer: {
    //   defaultProps: { maxWidth: "md" },
    // },

    // (EXAMPLE) Agar CssBaseline ke through global body bg/color set karna ho:
    // MuiCssBaseline: {
    //   styleOverrides: {
    //     body: { backgroundColor: "#f8f9fb" },
    //   },
    // },
  },
});

// 2) Typography ko responsive banana (breakpoints par font-size scale smoothly).
theme = responsiveFontSizes(theme);

// 3) Export ek single shared instance — isko app root me <ThemeProvider theme={theme}> me use karo
export default theme;

/**
 * 🔎 EXAMPLES / WHAT-IFs:
 * - Agar Dark mode toggle chahiye ho:
 *    theme ko stateful bana kar ThemeProvider me pass karo:
 *    const [mode, setMode] = useState("light");
 *    const theme = useMemo(() => createTheme({ palette: { mode } }), [mode]);
 *
 * - Agar component-specific variants add karni ho (e.g., Button "soft" variant):
 *    components.MuiButton.variants = [{ props: { variant: "soft" }, style: { background: "#eee" } }]
 *
 * - Agar spacing system tune karna ho:
 *    createTheme({ spacing: 6 }) -> sx={{ p: 2 }} becomes 12px instead of 16px (default 8px scale).
 */
