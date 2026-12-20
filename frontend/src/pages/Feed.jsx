import { useEffect, useState, useCallback } from "react";
import { Box, Container, Typography, Chip, Button, IconButton, CircularProgress, Avatar } from "@mui/material";
import LogoutIcon from "@mui/icons-material/Logout";
import API from "../api";
import { useAuth } from "../context/AuthContext";
import CreatePost from "../components/CreatePost";
import PostCard from "../components/PostCard";

// Filter chips 
const FILTERS = [
  { label: "All Post", value: "" },
  { label: "Most Liked", value: "liked" },
  { label: "Most Commented", value: "commented" },
];

export default function Feed() {
  const { user, logout } = useAuth();
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [sort, setSort] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchPosts = useCallback(async (pageNo, sortType) => {
    setLoading(true);
    try {
      const { data } = await API.get(`/posts?page=${pageNo}&limit=5&sort=${sortType}`);
      
      setPosts((prev) => (pageNo === 1 ? data.posts : [...prev, ...data.posts]));
      setHasMore(data.hasMore);
      setPage(pageNo);
    } finally {
      setLoading(false);
    }
  }, []);

  
  useEffect(() => {
    fetchPosts(1, sort);
  }, [sort, fetchPosts]);

  const handleNewPost = (post) => setPosts((prev) => [post, ...prev]);
  const handleUpdate = (updated) =>
    setPosts((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));

  return (
    <Box sx={{ bgcolor: "#f0f2f5", minHeight: "100vh", pb: 4 }}>
      <Container maxWidth="sm" sx={{ pt: 1 }}>
        {/* */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 2,
            position: "sticky",
            top: 0,
            zIndex: 10,
            bgcolor: "#f0f2f5",
            py: 1,
          }}
        >
          <Typography variant="h4" fontWeight={800} color="primary">Social</Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Avatar sx={{ bgcolor: "primary.main", width: 36, height: 36 }}>
              {user.username[0].toUpperCase()}
            </Avatar>
            <IconButton onClick={logout}><LogoutIcon /></IconButton>
          </Box>
        </Box>

        <CreatePost onCreated={handleNewPost} />

        <Box sx={{ display: "flex", gap: 1, mb: 2, overflowX: "auto" }}>
          {FILTERS.map((f) => (
            <Chip
              key={f.label}
              label={f.label}
              clickable
              color={sort === f.value ? "primary" : "default"}
              variant={sort === f.value ? "filled" : "outlined"}
              onClick={() => setSort(f.value)}
              sx={{ bgcolor: sort === f.value ? undefined : "#fff", fontWeight: 600 }}
            />
          ))}
        </Box>

        {posts.map((p) => (
          <PostCard key={p._id} post={p} onUpdate={handleUpdate} />
        ))}

        {loading && <Box textAlign="center"><CircularProgress /></Box>}
        {!loading && posts.length === 0 && (
          <Typography textAlign="center" color="text.secondary">Abhi koi post nahi hai</Typography>
        )}
        {hasMore && !loading && (
          <Button fullWidth onClick={() => fetchPosts(page + 1, sort)}>Aur posts dikhao</Button>
        )}
      </Container>
    </Box>
  );
}