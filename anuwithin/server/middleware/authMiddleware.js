import jwt from "jsonwebtoken";

export const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader ||!authHeader.startsWith('Bearer ')) {
    return res.status(403).json({ msg: "No token provided" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // ✅ id normalize কর - _id থাকলে id বানা
    req.user = {
      id: decoded.id || decoded._id, // ✅ যেটা আছে সেটা নাও
      role: decoded.role,
      name: decoded.name,
      email: decoded.email
    };

    console.log('Decoded user:', req.user); // ✅ Debug কর

    next();
  } catch (err) {
    console.log('Token error:', err.message);
    return res.status(403).json({ msg: "Invalid token" });
  }
};

export const isAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ msg: "Unauthorized" });
  }

  if (req.user.role!== "admin") {
    return res.status(403).json({ msg: "Admin access only" });
  }

  next();
};