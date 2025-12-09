import mongoose from "mongoose";


const playerSchema = new mongoose.Schema({
    playerId: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    username: {
        type: String,
        required: true
    },
    score: {
        type: Number,
        default: 0,
        required: true
    },
    region: {
        type: String,
        required: true,
        enum: ['EU', 'SA', 'NA', 'ASIA', 'OCE'],
        index: true
    },
    gameMode:{
        type: String,
        required: true,
        enum: ['CASUAL', 'RANKED', 'TOURNAMENT'],
        index: true
    },
    lastUpdated:{
        type: Date,
        default: Date.now()
    }
},{
    timestamps: true
})

playerSchema.index({ region: 1, gameMode: 1, score: -1 });
playerSchema.index({ gameMode: 1, score: -1 });
playerSchema.index({ score: -1 });

export default mongoose.model("Players", playerSchema);
