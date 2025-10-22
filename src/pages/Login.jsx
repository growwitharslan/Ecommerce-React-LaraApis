// pages/Login.jsx
import * as React from "react";
import {
  Avatar, Button, TextField, FormControlLabel, Checkbox,
  Link, Grid, Box, Typography, Container, Alert
} from "@mui/material";

import { useContext, useState } from "react";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import { AuthContext } from "../Utils/AuthContext";
import axiosInstance from "../Utils/axiosInstance";

export default function Login() {
  // AuthContext se login() milega jo token+user ko global state/localStorage me rakhega.
  const { login } = useContext(AuthContext);
  // navigate SPA routing ke liye (page refresh ke baghair route change)
  const navigate = useNavigate();

  // UI / request state
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Form submit handler (default HTML submit ko prevent karke async POST call)
  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    // FormData se values nikalna (name="email"/"password" se)
    const data = new FormData(event.currentTarget);
    const email = data.get("email");
    const password = data.get("password");

    try {
      // API hit — axiosInstance baseURL/interceptors pehle se set hon to headers auto add ho sakte
      const res = await axiosInstance.post("/login", { email, password });

      // Defensive check: API ne token + user bheja?
      const { token, user } = res.data || {};
      if (!token || !user) throw new Error("Invalid response from server");

      // Context login: token/user ko store karo (e.g., localStorage) aur app state update ho jaye
      login(token, user);

      // Success pe dashboard/home pe redirect
      navigate("/");
    } catch (err) {
      // Friendly error dikhana (server message -> generic fallback)
      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Password or Email is incorrect"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    // Container: centered fixed width (xs ~ 444px), responsive layout
    <Container component="main" maxWidth="xs">
      {/* Box: MUI ka div + sx prop se theme-based styling
          - bgcolor: "background.default" aapke theme.palette.background.default se aata hai
          - borderRadius: 2 -> theme.shape.borderRadius ko spacing scale par map karta */}
      <Box
        sx={{
          mt: 8, mb: 6, display: "flex", flexDirection: "column", alignItems: "center",
          bgcolor: "background.default", p: 3, borderRadius: 2, boxShadow: 1,
        }}
      >
        {/* Avatar: logo/brand icon placeholder. bg "primary.main" theme se aata hai */}
        <Avatar sx={{ bgcolor: "primary.main", width: 56, height: 56, mb: 1.5 }} />

        {/* Typography: heading styling theme.typography.h5 (aapke theme me h5 fontWeight:700) */}
        <Typography component="h1" variant="h5" sx={{ fontWeight: 700, mb: 2 }}>
          Sign in
        </Typography>

        {/* Server/client error -> Alert component */}
        {error && (
          <Alert severity="error" sx={{ width: "100%", mb: 2 }}>
            {error}
          </Alert>
        )}

        {/* Form: TextFields pe aapke theme ke MuiTextField defaults (fullWidth, size) auto-apply */}
        <Box component="form" onSubmit={handleSubmit} noValidate sx={{ width: "100%" }}>
          <TextField
            margin="normal"
            required
            id="email"
            label="Email Address"
            name="email"
            autoComplete="email"
            autoFocus
          />

          <TextField
            margin="normal"
            required
            name="password"
            label="Password"
            type="password"
            id="password"
            autoComplete="current-password"
          />

          {/* Remember me: yahan checkbox ki value "remember" aati hai,
              agar aap real "remember me" implement karna chaho to is value ko state me rakh kar
              token ko long-lived storage me persist kar sakte ho. */}
          <FormControlLabel
            sx={{ mt: 0.5 }}
            control={<Checkbox value="remember" color="primary" />}
            label="Remember me"
          />

          {/* Button: aapke theme ke MuiButton overrides:
              - disableElevation (defaultProps)
              - borderRadius:10, paddingBlock:12 (styleOverrides) already applied */}
          <Button type="submit" fullWidth variant="contained" disabled={submitting} sx={{ mt: 2 }}>
            {submitting ? "Signing in..." : "Sign In"}
          </Button>

          {/* Helpful links */}
          <Grid container sx={{ mt: 2 }}>
            <Grid item xs>
              {/* NOTE: yahan RouterLink to="#" placeholder hai.
                  Agar real forgot-password route ho (e.g., "/forgot-password"), to change it. */}
              <Link component={RouterLink} to="#" variant="body2">
                Forgot password?
              </Link>
            </Grid>
            <Grid item>
              <Link component={RouterLink} to="/register" variant="body2">
                {"Don't have an account? Sign Up"}
              </Link>
            </Grid>
          </Grid>
        </Box>
      </Box>
    </Container>
  );
}

/**
 * 🔎 EXAMPLES / WHAT-IFs:
 * - Agar email/password client-side validate karni ho (e.g. empty, format):
 *    if (!email) setError("Email is required");
 *    else if (!/^\S+@\S+\.\S+$/.test(email)) setError("Invalid email");
 * - Agar API rate-limit ya network error aaye:
 *    catch(e) me HTTP status check karke specific message dikhao (e.g., 429 -> "Too many attempts").
 * - Agar 2FA chahiye:
 *    successful response me "requires_2fa" aaye to navigate("/verify-otp") aur token store na karo abhi.
 */
