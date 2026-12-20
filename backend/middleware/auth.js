const jwt = require("jsonwebtoken");


module.exports = (req, res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer "))
    return res.status(401).json({ message: "Login zaroori hai" });

  try {
    const token = header.split(" ")[1];
    req.user = jwt.verify(token, process.env.JWT_SECRET); // { id, username }
    next();
  } catch (err) {
    res.status(401).json({ message: "Token invalid ya expire ho gaya" });
  }
};