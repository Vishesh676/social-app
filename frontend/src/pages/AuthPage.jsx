import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Box, Paper, TextField, Button, Typography, Alert } from "@mui/material";
import API from "../api";
import { useAuth } from "../context/AuthContext";


export default function AuthPage({ mode }) {
  const isSignup = mode === "signup";
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await API.post(
        `/auth/${isSignup ? "signup" : "login"}`,
        form
      );
      login(data); // token + user save
      navigate("/"); 
    } catch (err) {
      setError(err.response?.data?.message || "Kuch galat ho gaya");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #1a73e8 0%, #6ec6ff 100%)",
        p: 2,
      }}
    >
      <Paper sx={{ p: 4, width: "100%", maxWidth: 380, borderRadius: 4 }} elevation={6}>
        <Typography variant="h4" fontWeight={800} color="primary" textAlign="center">
          Social
        </Typography>
        <Typography variant="body1" mb={2} textAlign="center" color="text.secondary">
          {isSignup ? "Account banao" : "Wapas aao"}
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <form onSubmit={handleSubmit}>
          {isSignup && (
            <TextField label="Username" name="username" fullWidth margin="normal" value={form.username} onChange={handleChange} required />
          )}
          <TextField label="Email" name="email" type="email" fullWidth margin="normal" value={form.email} onChange={handleChange} required />
          <TextField label="Password" name="password" type="password" fullWidth margin="normal" value={form.password} onChange={handleChange} required />

          <Button type="submit" variant="contained" fullWidth size="large" disabled={loading} sx={{ mt: 2, py: 1.2 }}>
            {loading ? "Ruko..." : isSignup ? "Signup" : "Login"}
          </Button>
        </form>

        <Typography variant="body2" mt={2} textAlign="center">
          {isSignup ? "Pehle se account hai? " : "Naya user? "}
          <Link to={isSignup ? "/login" : "/signup"}>
            {isSignup ? "Login" : "Signup"}
          </Link>
        </Typography>
      </Paper>
    </Box>
  );
}