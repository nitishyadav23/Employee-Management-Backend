import taskModel from "../models/Task.js";

export const getEmployeeTask = async (req,res)=>{
  try{
    const taskList = await taskModel
      .find({
        "assignedTo.employee": req.user._id,
      })
      .populate("assignedTo.employee", "username email");
    return res.status(200).json({ success: true, taskList });    
  }catch(err){
    return res.status(500).json({success:false,message:'server error'})
  }
}

export const getAllTasks = async (req,res)=>{
  try{
    const taskList = await taskModel
      .find({ assignedBy: req.admin._id })
      .populate("assignedTo.employee","username");
    return res.status(200).json({ success: true, taskList });    
  }catch(err){
    return res.status(500).json({success:false,message:'server error'})
  }
}

export const assignTask = async (req, res) => {
  const { title, description, category, date, employeeIds } = req.body;
  const {_id} = req.admin;
  try {
    if (!Array.isArray(employeeIds) || employeeIds.length === 0) {
      return res.status(400).json({ message: "Select at least one employee" });
    }

    const assignedTo = employeeIds.map((id) => ({
      employee: id,
      accepted: false,
      rejected: false,
      completed: false,
    }));
    
    const newTask = await taskModel.create({
      title,
      description,
      category,
      date,
      assignedBy: _id,
      assignedTo,
    });

    res.status(201).json({success:true,message:"Task assigned",newTask});
  } catch (error) {
    res.status(500).json({ message: "Error assigning task", error });
  }
};


export const respondToTask = async (req, res) => {
  const { taskId } = req.params;
  const employeeId = req.user._id;
  const { action } = req.body; // "accept" | "reject"

  try {
    const task = await taskModel.findById(taskId);

    const assignment = task.assignedTo.find((a) =>
      a.employee.equals(employeeId)
    );

    if (!assignment) {
      return res.status(404).json({ message: "Task not assigned to you" });
    }

    if (action === "accept") {
      assignment.accepted = true;
      assignment.rejected = false;
    } else if (action === "reject") {
      assignment.rejected = true;
      assignment.accepted = false;
    }

    await task.save();
    res.status(200).json({ message: `Task ${action}ed successfully` });
  } catch (err) {
    res.status(500).json({ message: "Error responding to task", err });
  }
};

// Accept Task
export const acceptTask = async (req, res) => {
  try {
    const { taskId, employeeId } = req.params;

    if (req.user._id !== employeeId) {
      return res.status(403).json({ message: "You can only update your own tasks" });
    }

    const task = await taskModel.findById(taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const assigned = task.assignedTo.find(
      (a) => a.employee.toString() === employeeId
    );
    if (!assigned)
      return res.status(404).json({ message: "Employee not assigned to this task" });

    assigned.accepted = true;
    assigned.rejected = false; // reset reject
    await task.save();

    res.json({ message: "Task accepted successfully", task });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Reject Task
export const rejectTask = async (req, res) => {
  try {
    const { taskId, employeeId } = req.params;

    if (req.user._id !== employeeId) {
      return res.status(403).json({ message: "You can only update your own tasks" });
    }

    const task = await taskModel.findById(taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const assigned = task.assignedTo.find(
      (a) => a.employee.toString() === employeeId
    );
    if (!assigned)
      return res.status(404).json({ message: "Employee not assigned to this task" });

    assigned.rejected = true;
    assigned.accepted = false; // reset accept
    await task.save();

    res.json({ message: "Task rejected successfully", task });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Complete Task
export const completeTask = async (req, res) => {
  try {
    const { taskId, employeeId } = req.params;
    const { workLink } = req.body;

    if (req.user._id !== employeeId) {
      return res.status(403).json({ message: "You can only update your own tasks" });
    }

    if (!workLink) {
      return res.status(400).json({ message: "Work link is required" });
    }

    const task = await taskModel.findById(taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    // Find assigned employee entry
    const assignedEntry = task.assignedTo.find(
      (a) => a.employee.toString() === employeeId
    );
    if (!assignedEntry) {
      return res
        .status(404)
        .json({ message: "Employee not assigned to this task" });
    }

    // Update details
    assignedEntry.progress = 100;
    assignedEntry.completed = true;
    assignedEntry.completedDate = new Date();
    assignedEntry.workLink = workLink;

    // Optional: If all employees completed, set task status
    if (task.assignedTo.every((a) => a.completed)) {
      task.status = "completed";
    }

    await task.save();
    res.status(200).json({ message: "Task submitted successfully", task });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Progress
export const updateProgress = async (req, res) => {
  try {
    const { taskId, employeeId } = req.params;
    const { progress } = req.body; // value from 0–100

    if (req.user._id !== employeeId) {
      return res.status(403).json({ message: "You can only update your own tasks" });
    }

    if (progress < 0 || progress > 100) {
      return res.status(400).json({ message: "Progress must be between 0 and 100" });
    }

    const task = await taskModel.findById(taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const assigned = task.assignedTo.find(
      (a) => a.employee.toString() === employeeId
    );
    if (!assigned)
      return res
        .status(404)
        .json({ message: "Employee not assigned to this task" });

    assigned.progress = progress;

    await task.save();
    res.json({ message: "Progress updated", task });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
