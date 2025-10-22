// pages/Register.jsx
import { useContext, useState } from "react";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import { AuthContext } from "../Utils/AuthContext";
import axiosInstance from "../Utils/axiosInstance";

import {
  Container,
  Box,
  Typography,
  TextField,
  Button,
  Alert,
  Avatar,
  Grid,
  Link,
} from "@mui/material";

export default function Register() {
  // Context + navigation, same as Login
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  // Controlled inputs: React state se form ko control karna (value + onChange)
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [image, setImage] = useState(null); // File object
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // UI feedback: helperText ke liye live mismatch check
  const passwordsMismatch = confirmPassword.length > 0 && password !== confirmPassword;

  const handleRegister = async (e) => {
    e.preventDefault();
    setError(null);

    // Basic client-side validation
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    // Multipart form: image upload + other fields
    const formData = new FormData();
    formData.append("name", name);
    formData.append("email", email);
    formData.append("password", password);
    formData.append("password_confirmation", confirmPassword);
    if (image) formData.append("image", image);

    try {
      setIsSubmitting(true);

      // API call (multipart header)
      const res = await axiosInstance.post("/register", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // Defensive parsing
      const { token, user } = res.data || {};
      if (!token || !user) throw new Error("Invalid response from server");

      // Auto-login after register (common UX)
      login(token, user);
      navigate("/");
    } catch (err) {
      console.error("Registration Error:", err);
      setError(
        err?.response?.data?.message || err.message || "Registration failed"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Container component="main" maxWidth="xs">
      <Box
        sx={{
          mt: 8,
          mb: 6,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          bgcolor: "background.default",
          p: 3,
          borderRadius: 2,
          boxShadow: 1,
        }}
      >
        {/* Orange avatar from theme.secondary.main for visual diff from Login */}
        <Avatar
          sx={{ bgcolor: "secondary.main", width: 56, height: 56, mb: 1.5 }}
        />
        <Typography component="h1" variant="h5" sx={{ fontWeight: 700, mb: 2 }}>
          Register
        </Typography>

        {/* Error banner (server/client) */}
        {error && (
          <Alert severity="error" sx={{ width: "100%", mb: 2 }}>
            {error}
          </Alert>
        )}

        {/* Form body */}
        <Box
          component="form"
          onSubmit={handleRegister}
          noValidate
          sx={{ width: "100%" }}
        >
          <TextField
            margin="normal"
            required
            label="Name"
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
          />

          {/* File input ko visually MUI Button se control kar rahe.
              Real <input type="file" /> hidden hai, label htmlFor se button click par open hota. */}
          <Box sx={{ mt: 1, mb: 1 }}>
            <input
              accept="image/*"
              id="profile-image"
              type="file"
              style={{ display: "none" }}
              onChange={(e) => setImage(e.target.files?.[0] || null)}
            />
            <label htmlFor="profile-image">
              <Button variant="outlined" component="span">
                {image ? "Change Profile Picture" : "Upload Profile Picture"}
              </Button>
            </label>
            {image && (
              <Typography variant="caption" sx={{ ml: 1 }}>
                {image.name}
              </Typography>
            )}
          </Box>

          <TextField
            margin="normal"
            required
            type="email"
            label="Email address"
            name="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <TextField
            margin="normal"
            required
            type="password"
            label="Password"
            name="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <TextField
            margin="normal"
            required
            type="password"
            label="Confirm Password"
            name="confirmPassword"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            error={passwordsMismatch}
            helperText={passwordsMismatch ? "Passwords do not match" : " "}
          />

          {/* Theme overrides for Button automatically apply (radius, padding) */}
          <Button
            type="submit"
            fullWidth
            variant="contained"
            disabled={isSubmitting}
            sx={{ mt: 1 }}
          >
            {isSubmitting ? "Registering..." : "Submit"}
          </Button>

          {/* Optional nav link back to login */}
          <Grid container sx={{ mt: 2 }}>
            <Grid item>
              <Link component={RouterLink} to="/login" variant="body2">
                Already have an account? Sign in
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
 * - Agar image ka preview dikhana ho:
 *    const [preview, setPreview] = useState(null);
 *    onChange me: const f = e.target.files?.[0]; setImage(f); setPreview(URL.createObjectURL(f));
 *    phir <Avatar src={preview} .../> ya <Box component="img" src={preview} .../>
 *
 * - Agar server separate "verify email" flow deta ho:
 *    token na do; res.data.meVerificationRequired === true ho to navigate("/verify-email")
 *
 * - Agar strong password policy enforce karni ho:
 *    if (!/(?=.{8,})(?=.*\d)(?=.*[A-Z])/.test(password)) setError("Weak password");
 *
 * - Agar form reset chahiye on success:
 *    login ke baad states ko empty set karo (ya navigate ke baad page unmount ho jayega, so okay).
 */
