import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    category: { type: String, required: true },
    description: { type: String, required: true },
    date: { type: Date, required: true },
    status: {
      type: String,
      enum: ["active", "completed", "failed"],
      default: "active",
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },
    assignedTo: [
      {
        employee: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Employee",
        },
        accepted: {
          type: Boolean,
          default: false,
        },
        rejected: {
          type: Boolean,
          default: false,
        },
        progress: {
          type: Number,
          default: 0,
          min:0,
          max:100,
        },
        completed: {
          type: Boolean,
          default: false,
        },
        completedDate: {
          type: Date,
        },
        workLink: {
          type: String,
        },
      },
    ],
  },
  { timestamps: true }
);

const taskModel = mongoose.model("Task", taskSchema);
export default taskModel;
