import dns from "node:dns"
import mongoose from "mongoose";


dns.setServers(["8.8.8.8", "1.1.1.1"]);

const connectDb = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB connected");
    } catch (error) {
        console.log(`Database error ${error}`);
    }
};

export default connectDb;