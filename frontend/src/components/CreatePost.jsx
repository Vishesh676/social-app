import { useState, useRef } from "react";
import { Paper, Typography, TextField, Button, IconButton, Box } from "@mui/material";
import PhotoCameraOutlinedIcon from "@mui/icons-material/PhotoCameraOutlined";
import SendIcon from "@mui/icons-material/Send";
import CloseIcon from "@mui/icons-material/Close";
import API from "../api";

export default function CreatePost({ onCreated }) {
  const [text, setText] = useState("");
  const [image, setImage] = useState("");
  const [loading, setLoading] = useState(false);
  const fileRef = useRef();

  // image ko base64 string me badal kar state me rakhte hain
  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return alert("Image is less than  2MB ");
    const reader = new FileReader();
    reader.onload = () => setImage(reader.result);
    reader.readAsDataURL(file);
  };

  const handlePost = async () => {
    setLoading(true);
    try {
      const { data } = await API.post("/posts", { text, image });
      onCreated(data); // feed ke top par turant dikhao
      setText("");
      setImage("");
    } catch (err) {
      alert(err.response?.data?.message || "Post nahi ho paya");
    } finally {
      setLoading(false);
    }
  };

  const canPost = text.trim() || image; // dono me se ek kaafi hai

  return (
    <Paper sx={{ p: 2, borderRadius: 4, mb: 2 }} elevation={0}>
      <Typography variant="h6" fontWeight={700} mb={1}>Create Post</Typography>

      <TextField
        placeholder="What's on your mind?"
        multiline minRows={2} fullWidth variant="standard"
        InputProps={{ disableUnderline: true }}
        value={text} onChange={(e) => setText(e.target.value)}
      />

      {image && (
        <Box sx={{ position: "relative", mt: 1 }}>
          <img src={image} alt="preview" style={{ width: "100%", borderRadius: 12, maxHeight: 250, objectFit: "cover" }} />
          <IconButton size="small" onClick={() => setImage("")}
            sx={{ position: "absolute", top: 6, right: 6, bgcolor: "rgba(0,0,0,.5)", color: "#fff" }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
      )}

      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mt: 1, borderTop: "1px solid #eee", pt: 1 }}>
        <input type="file" accept="image/*" hidden ref={fileRef} onChange={handleImage} />
        <IconButton color="primary" onClick={() => fileRef.current.click()}>
          <PhotoCameraOutlinedIcon />
        </IconButton>

        <Button variant="contained" endIcon={<SendIcon />} disabled={!canPost || loading}
          onClick={handlePost} sx={{ borderRadius: 3, px: 3, textTransform: "none", fontWeight: 600 }}>
          {loading ? "Posting..." : "Post"}
        </Button>
      </Box>
    </Paper>
  );
}