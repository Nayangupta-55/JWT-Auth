const jwt = require("jsonwebtoken");

// Reads "Authorization: Bearer <token>", verifies the signature and expiry,
// and attaches the user's id to the request.
module.exports = function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Sign in to continue." });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = payload.id;
    next();
  } catch (err) {
    const message = err.name === "TokenExpiredError" ? "Your session has expired." : "Invalid token.";
    res.status(401).json({ message });
  }
};
