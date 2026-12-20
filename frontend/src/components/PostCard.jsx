import { useState } from "react";
import { Paper, Box, Avatar, Typography, IconButton, TextField, Button, Divider } from "@mui/material";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import ChatBubbleOutlineIcon from "@mui/icons-material/ModeCommentOutlined";
import API from "../api";
import { useAuth } from "../context/AuthContext";
import timeAgo from "../utils/timeAgo";

// naam se ek fixed colour banata hai, har user ka avatar alag rang ka
const COLORS = ["#1a73e8", "#e91e63", "#9c27b0", "#ff9800", "#009688", "#f44336"];
const colorFor = (name) => COLORS[name.charCodeAt(0) % COLORS.length];

export default function PostCard({ post, onUpdate }) {
  const { user } = useAuth();
  const [showComments, setShowComments] = useState(false);
  const [comment, setComment] = useState("");

  const liked = post.likes.some((l) => l.userId === user.id);

  
  const handleLike = async () => {
    const optimistic = {
      ...post,
      likes: liked
        ? post.likes.filter((l) => l.userId !== user.id)
        : [...post.likes, { userId: user.id, username: user.username }],
    };
    onUpdate(optimistic);
    try {
      const { data } = await API.put(`/posts/${post._id}/like`);
      onUpdate(data);
    } catch {
      onUpdate(post); // 
    }
  };

  const handleComment = async () => {
    if (!comment.trim()) return;
    try {
      const { data } = await API.post(`/posts/${post._id}/comment`, { text: comment });
      onUpdate(data);
      setComment("");
    } catch (err) {
      alert(err.response?.data?.message || "Comment nahi hua");
    }
  };

  return (
    <Paper sx={{ p: 2, borderRadius: 4, mb: 2 }} elevation={0}>
      {/* Header: avatar,  time */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
        <Avatar sx={{ bgcolor: colorFor(post.username), width: 46, height: 46 }}>
          {post.username[0].toUpperCase()}
        </Avatar>
        <Box>
          <Typography fontWeight={700}>{post.username}</Typography>
          <Typography variant="caption" color="text.secondary">
            @{post.username.toLowerCase().replace(/\s/g, "")} · {timeAgo(post.createdAt)}
          </Typography>
        </Box>
      </Box>

      {/* Content */}
      {post.text && <Typography mt={1.5} sx={{ whiteSpace: "pre-wrap" }}>{post.text}</Typography>}
      {post.image && (
        <img src={post.image} alt="post" style={{ width: "100%", borderRadius: 12, marginTop: 12 }} />
      )}

      {/* Like / Comment counts */}
      <Divider sx={{ my: 1.5 }} />
      <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
        <Box sx={{ display: "flex", alignItems: "center" }}>
          <IconButton onClick={handleLike} color={liked ? "error" : "default"}>
            {liked ? <FavoriteIcon /> : <FavoriteBorderIcon />}
          </IconButton>
          <Typography variant="body2">{post.likes.length}</Typography>
        </Box>
        <Box sx={{ display: "flex", alignItems: "center" }}>
          <IconButton onClick={() => setShowComments(!showComments)}>
            <ChatBubbleOutlineIcon />
          </IconButton>
          <Typography variant="body2">{post.comments.length}</Typography>
        </Box>
      </Box>

      {/* Comments section */}
      {showComments && (
        <Box mt={1}>
          {post.comments.map((c, i) => (
            <Box key={i} sx={{ bgcolor: "#f5f6f8", borderRadius: 2, p: 1, mb: 1 }}>
              <Typography variant="body2" fontWeight={700}>{c.username}</Typography>
              <Typography variant="body2">{c.text}</Typography>
            </Box>
          ))}
          <Box sx={{ display: "flex", gap: 1, mt: 1 }}>
            <TextField
              size="small"
              fullWidth
              placeholder="Comment likho..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleComment()}
            />
            <Button variant="contained" onClick={handleComment}>Send</Button>
          </Box>
        </Box>
      )}
    </Paper>
  );
}