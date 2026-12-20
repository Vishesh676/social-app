require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(cors());
// base64 image bhejne ke liye limit badhayi
app.use(express.json({ limit: "10mb" }));
const authRoutes = require("./routes/auth");
app.use("/api/auth",authRoutes);
const postRoutes = require("./routes/posts");
app.use("/api/posts", postRoutes);

app.get("/", (req, res) => res.send("API running"));

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(process.env.PORT, () =>
      console.log(`Server on port ${process.env.PORT}`)
    );
  })
  .catch((err) => console.log(err));