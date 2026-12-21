import mongoose from "mongoose";

let connectionPromise;

const connectDB = async () => {
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    if (connectionPromise && mongoose.connection.readyState === 2) {
        return connectionPromise;
    }

    const uri = process.env.MONGODB_URI || process.env.MONGODB_LOCAL;
    if (!uri) {
        throw new Error("MONGODB_URI or MONGODB_LOCAL must be configured");
    }

    connectionPromise = mongoose.connect(uri)
        .then(() => {
            console.log(`Mongodb Connect Successfully`);
            return mongoose.connection;
        })
        .catch((error) => {
            connectionPromise = undefined;
            throw error;
        });

    return connectionPromise;
};

export default connectDB;