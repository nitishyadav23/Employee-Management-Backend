import mongoose from "mongoose";

const employeeSchema = new mongoose.Schema(
  {
    username: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
    },
  },
  { timestamps: true }
);

const employeeModel = mongoose.model("Employee", employeeSchema);

export default employeeModel;
