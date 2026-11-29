import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
//import router from "./routes/auth.route.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 8001;

app.use(express.json());

// app.use("/", router);

app.get("/", (req, res) => {
  res.json({
    message: "Chat service is running",
  });
});

const startServer = async () => {
  try {
    await connectDB();

    app.listen(port, () => {
      console.log(`Chat service started at ${port}`);
    });
  } catch (error) {
    console.error("Chat service startup failed:", error);
    process.exit(1);
  }
};

startServer();