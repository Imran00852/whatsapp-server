import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import dotenv from "dotenv";
import { Message } from "../models/Message.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, "../.env") });

await mongoose.connect(process.env.MONGO_URI, {
  dbName: "whatsapp",
});

// Get all files in the payloads folder
const payloadDir = path.join(__dirname, "../payloads");
const files = fs.readdirSync(payloadDir);

// Loop through each payload file
for (const file of files) {
  const raw = fs.readFileSync(path.join(payloadDir, file), "utf-8");
  const payload = JSON.parse(raw);

  const entry = payload.metaData?.entry?.[0];
  const changes = entry?.changes?.[0]?.value;

  if (!changes) continue;

  // message payload
  if (changes.messages) {
    const messageList = changes.messages;
    const contact = changes.contacts?.[0];
    const wa_id = contact?.wa_id;
    const name = contact?.profile?.name;

    for (const msg of messageList) {
      const exists = await Message.findOne({ messageId: msg.id });
      if (exists) continue;

      const timestamp = new Date(parseInt(msg.timestamp) * 1000);
      const text = msg.text?.body;

      await Message.create({
        messageId: msg.id,
        metaMsgId: msg.meta?.id || null,
        from: msg.from,
        wa_id,
        name,
        text,
        timestamp,
        status: "sent",
      });

      console.log(` Inserted message: ${msg.id}`);
    }
  }

  // status payload
  else if (changes.statuses) {
    for (const status of changes.statuses) {
      const filter = status.id
        ? { messageId: status.id }
        : { metaMsgId: status.meta_msg_id };

      const updated = await Message.updateOne(filter, {
        status: status.status,
      });

      if (updated.modifiedCount > 0) {
        console.log(` Updated status: ${status.status} for ${status.id}`);
      }
    }
  }
}

await mongoose.disconnect();
