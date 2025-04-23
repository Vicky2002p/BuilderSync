const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res
      .status(401)
      .json({ error: "Authorization header missing or invalid" });
  }

  const token = authHeader.split(" ")[1];

  try {
    if (!process.env.SUPABASE_JWT_SECRET) {
      console.error("SUPABASE_JWT_SECRET environment variable is not set");
      return res.status(500).json({ error: "Server configuration error" });
    }

    const decoded = jwt.verify(token, process.env.SUPABASE_JWT_SECRET, {
      algorithms: ["HS256"],
    });

    if (!decoded.sub) {
      return res.status(401).json({ error: "Invalid token: user ID missing" });
    }

    req.user = {
      id: decoded.sub,
      email: decoded.email,
      roles: decoded.roles || [],
    };

    if (process.env.NODE_ENV !== "production") {
      console.log(`Authenticated user: ${decoded.sub} (${decoded.email})`);
    }

    next();
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      return res.status(401).json({ error: "Token has expired" });
    } else if (err instanceof jwt.JsonWebTokenError) {
      return res
        .status(401)
        .json({ error: "Invalid token format or signature" });
    } else {
      console.error("Auth middleware error:", err);
      return res.status(401).json({ error: "Authentication failed" });
    }
  }
};
