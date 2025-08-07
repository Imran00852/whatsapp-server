import express from "express";
import { config } from "dotenv";
import { connectDB } from "./config/connectDB.js";
import cors from "cors";

import chatRoutes from "./routes/chat.js";

config({ path: "./.env" });

const app = express();

connectDB();
app.use(
  cors({
    origin: [process.env.FRONTEND_URI],
  })
);

//parse json data
app.use(express.json());

//apis
app.use("/api/wa", chatRoutes);

app.get("/", (req, res) => {
  res.json({
    msg: "Home route!",
  });
});

app.listen(process.env.PORT, () => {
  console.log(`Server is running on port ${process.env.PORT || 3000}`);
});
