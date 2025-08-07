import express from "express";
import {
  getAllChats,
  getChatByWaId,
  sendMessage,
} from "../controllers/chat.js";

const router = express.Router();

router.post("/send", sendMessage);
router.get("/chats", getAllChats);
router.get("/chats/:wa_id", getChatByWaId);

export default router;
