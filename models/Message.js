import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    messageId: { type: String, required: true, unique: true },
    metaMsgId: { type: String }, // from status.meta_msg_id
    from: String, // sender's number
    wa_id: String, // WhatsApp user ID
    name: String, // contact name
    text: String,
    timestamp: Date, // time message was sent
    status: {
      type: String,
      enum: ["sent", "delivered", "read"],
      default: "sent",
    },
  },
  { collection: "processed_messages", timestamps: true }
);

export const Message = mongoose.model("Message", messageSchema);
