import { Message } from "../models/Message.js";

export const getAllChats = async (req, res) => {
  try {
    const chats = await Message.aggregate([
      {
        $sort: { timestamp: -1 },
      },
      {
        $group: {
          _id: "$wa_id",
          name: { $first: "$name" },
          lastMessage: { $first: "$text" },
          lastTimestamp: { $first: "$timestamp" },
        },
      },
      {
        $sort: { lastTimestamp: -1 },
      },
    ]);

    const formatted = chats.map((chat) => ({
      wa_id: chat._id,
      name: chat.name,
      lastMessage: chat.lastMessage,
      lastTimestamp: chat.lastTimestamp,
    }));

    res.status(200).json({
      success: true,
      chats: formatted,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      msg: err.message || "Internal server Error!",
    });
  }
};

export const getChatByWaId = async (req, res) => {
  try {
    const { wa_id } = req.params;
    const messages = await Message.find({ wa_id }).sort({ timestamp: 1 });

    if (!messages.length) {
      return res
        .status(404)
        .json({ success: false, msg: "No messages found for this user" });
    }

    res.status(200).json({
      success: true,
      messages,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      msg: err.message || "Internal server Error!",
    });
  }
};

export const sendMessage = async (req, res) => {
  try {
    const { wa_id, name, text } = req.body;

    if (!wa_id || !text) {
      return res
        .status(400)
        .json({ success: false, msg: "wa_id and text are required" });
    }

    const timestamp = new Date();
    const messageId = `local_${Date.now()}`; // Simulated unique ID

    const newMessage = await Message.create({
      messageId,
      wa_id,
      name: name || "Unknown",
      from: "your-business-number",
      text,
      timestamp,
      status: "sent",
    });

    res.status(201).json({
      success: true,
      msg: "Message sent successfully",
      message: newMessage,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      msg: err.message || "Internal server Error!",
    });
  }
};
