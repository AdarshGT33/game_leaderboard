import mongoose from "mongoose"
import dotenv from "dotenv"

dotenv.config()

const connectDB = async () => {
    try {
        console.log("before database connection ")
        await mongoose.connect(process.env.MONGODB_URI)
        console.log("Mongodb Connected")
    } catch (error) {
        console.log("MongoDB connection error", error)
        process.exit(1)
    }
}

export default connectDB