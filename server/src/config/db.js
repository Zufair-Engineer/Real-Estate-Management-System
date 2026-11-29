import mongoose from "mongoose";

let connectionPromise;

const connectDB = async () => {
    if (mongoose.connection.readyState === 1) {
        return;
    }

    if (!process.env.MONGODB_URI || !process.env.MONGODB_LOCAL) {
        throw new Error("MONGODB_URI is not configured");
    }

    if (!connectionPromise) {
        connectionPromise = mongoose.connect(process.env.MONGODB_URI || process.env.MONGODB_LOCAL)
            .then(() => {
                console.log("Mongodb Connect Successfully");
            })
            .finally(() => {
                connectionPromise = undefined;
            });
    }

    await connectionPromise;
}

export default connectDB;