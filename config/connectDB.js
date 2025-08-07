import mongoose from "mongoose";

export const connectDB = () => {
  mongoose
    .connect(process.env.MONGO_URI, { dbName: "whatsapp" })
    .then((c) => {
      console.log(`DB connected at host ${c.connection.host}`);
    })
    .catch((err) => console.log(err.message));
};
