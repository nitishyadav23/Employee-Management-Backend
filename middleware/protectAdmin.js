import jwt from "jsonwebtoken";
import adminModel from "../models/Admin.js";

const protectAdmin = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      const admin = await adminModel.findById(decoded._id).select("-password");
      if (!admin) return res.status(401).json({ message: "Admin not found" });

      req.admin = admin; // Attach admin to req object
      next();
    } catch (error) {
      return res.status(401).json({ message: "Token verification failed" });
    }
  } else {
    return res.status(401).json({ message: "No token, not authorized" });
  }
};

export default protectAdmin;
