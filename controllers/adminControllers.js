import adminModel from "../models/Admin.js";
import employeesModel from "../models/Employee.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";


// Admin Registration
export const createAdmin = async (req, res) => {
  const { username, email, password } = req.body;

  try {
    const adminExists = await adminModel.findOne({ email });
    if (adminExists)
      return res.status(400).json({ message: "Admin already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newAdmin = await adminModel.create({
      username,
      email,
      password: hashedPassword,
    });

    const token = await jwt.sign(
      {
        _id: newAdmin._id,
        username: newAdmin.username,
        email: newAdmin.email,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    const user = {
      email: newAdmin.email,
      username: newAdmin.username,
      _id: newAdmin._id,
      role: "admin",
    };

    res.status(201).json({
      user,
      token,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Admin Login
export const loginAdmin = async (req, res) => {
  const { email, password } = req.body;

  try {
    const admin = await adminModel.findOne({ email });
    if (!admin) return res.status(404).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch)
      return res.status(401).json({ message: "Invalid credentials" });


    const token = await jwt.sign(
      {
        _id: admin._id,
        username: admin.username,
        email: admin.email,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    const user = {
      email: admin.email,
      username: admin.username,
      _id: admin._id,
      role:'admin'
    };

    res.json({
      user,
      token,
    });
  } catch (err) {
    console.log(err)
    res.status(500).json({ message: err.message });
  }
};

// Admin Update
export const updateAdmin = async (req, res) => {
  try {
    const admin = await adminModel.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    res.json({message:"Update ",admin});
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Admin Delete
export const deleteAdmin = async (req, res) => {
  try {
    await adminModel.findByIdAndDelete(req.params.id);
    res.json({ message: "Admin deleted" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
