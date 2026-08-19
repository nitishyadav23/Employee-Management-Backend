import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import cors from "cors";
import adminRoutes from "./routes/adminRoutes.js";
import employeeRoutes from "./routes/employeeRoutes.js";
import TaskRoutes from "./routes/taskRoutes.js";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

if (!process.env.MONGO_URI) {
  throw new Error("MONGO_URI is not configured. Add it to server/.env.");
}

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is not configured. Add it to server/.env.");
}

// Middlewares
app.use(cors());
app.use(express.json());

app.get('/',(req,res)=>{
  res.send('Api is working')
})

// Routes
app.use("/api/admin", adminRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/task", TaskRoutes);

// MongoDB Connection
const startServer = async () => {
  try {
    const connectionTimeout = new Promise((_, reject) => {
      setTimeout(
        () => reject(new Error("MongoDB connection timed out after 10 seconds")),
        10_000
      );
    });

    await Promise.race([
      mongoose.connect(process.env.MONGO_URI, {
        serverSelectionTimeoutMS: 10_000,
      }),
      connectionTimeout,
    ]);

    console.log("MongoDB Connected");
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Unable to connect to MongoDB:", error.message);
    console.error(
      "Verify MONGO_URI, the Atlas database user credentials, and that your current IP address is allowed in Atlas Network Access."
    );
    process.exit(1);
  }
};

startServer();
