import adminModel from "../models/Admin.js";
import employeesModel from "../models/Employee.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// Token Generator
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};

export const getById = async (req,res)=>{
  try{
    const {_id} = req.user;
    const employees = await employeesModel.findById(_id);
    res.status(200).json({success:true,employees});
  }catch(err){
    res.status(500).json({ message: err.message });
  }
}

export const getEmployees = async (req,res)=>{
  try{
    const {_id} = req.admin;
    const employees = await employeesModel.find({ admin :_id});
    res.status(200).json({success:true,employees});
  }catch(err){
    res.status(500).json({ message: err.message });
  }
}

// Admin creates Employee
export const createEmployees = async (req, res) => {
  const { username, email, password } = req.body;
  const adminId = req.admin._id;

  try {
    const employeeExists = await employeesModel.findOne({ email });
    if (employeeExists)
      return res.status(400).json({ message: "Employee already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newEmployee = await employeesModel.create({
      username,
      email,
      password: hashedPassword,
      admin: adminId,
    });

    // Push employee to admin's employee array
    await adminModel.findByIdAndUpdate(adminId, {
      $push: { employees: newEmployee._id },
    });

    res.status(201).json({success:true,message:'Employee created successfully'});
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Employee Login
export const loginEmployees = async (req, res) => {
  const { email, password } = req.body;

  try {
    const employee = await employeesModel.findOne({ email });
    if (!employee)
      return res.status(404).json({ message: "Employee not found" });

    const isMatch = await bcrypt.compare(password, employee.password);
    if (!isMatch)
      return res.status(401).json({ message: "Invalid credentials" });

    const user = {
      _id: employee._id,
      username: employee.username,
      email: employee.email,
      role: "employee",
    };

    const token = await jwt.sign(
      {
        _id: employee._id,
        username: employee.username,
        email: employee.email,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    res.json({
      user,
      token,
      message:"Successfully Login"
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update Employee
export const updateEmployees = async (req, res) => {
  try {
    const updateData = { ...req.body };

    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 10);
    } else {
      delete updateData.password;
    }

    const updated = await employeesModel.findOneAndUpdate(
      { _id: req.params.id, admin: req.admin._id },
      updateData,
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.status(200).json({success:true,message:'Successfully updated'});
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Delete Employee
export const deleteEmployees = async (req, res) => {
  try {
    const emp = await employeesModel.findOne({ _id: req.params.id, admin: req.admin._id });
    if (!emp) return res.status(404).json({ message: "Employee not found" });

    await adminModel.findByIdAndUpdate(emp.admin, {
      $pull: { employees: emp._id },
    });

    await emp.deleteOne();
    res
      .status(200)
      .json({ success: true, message: "Employee deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
