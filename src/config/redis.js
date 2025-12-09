import Redis from "ioredis"
import dotenv from "dotenv"

dotenv.config()

const redisClient = new Redis({
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
    retryStrategy: (times) => { 
        const delay = Math.min(times * 50, 2000)
        return delay
    },
    maxRetriesPerRequest: 3
})

redisClient.on("connect", () => {
    console.log("Connected with Redis successfully!")
})

redisClient.on("error", (err) => {
    console.log("Error Connecting with Redis", err)
})

export const Keys = {
    globalLeaderKey: () => `leaderboard: global`,
    regionalLeaderKey: (region) => `leaderboard:region:${region}`,
    modeLeaderboardModel: (mode) => `leaderboard:mode:${mode}`,
    regionModeLeaderboard: (region, mode) => `leaderboard:region:${region}:mode:${mode}`,
    dailyLeaderboard: (date) => `leaderboard:daily:${daily}`,
    playerData: (playerId) => `player:playerData:${playerId}`,
    playerRegion: (playerId) => `player:playerRegion:${playerId}:region`,
    playerMode: (playerId) => `player:playerMode:${playerId}:mode`
}

export default redisClient