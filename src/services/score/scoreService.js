import redisClient from "../../config/redis.js";
import Players from "../../models/player.js"

import { ScoreKeys } from "./score.keys.js";
import { getEndOfDayTTL, getTodayDate } from "./score.util.js";

class ScoreService{
    async updateScore(playerId, score, region, gameMode, username){
        try{
            const player = await Players.findOneAndUpdate(
                {playerId},
                {
                    $inc: {totalScore: score, gamesPlayed: 1},
                    $set: {username, gameMode, region, lastActive: new Date()}
                },
                {upsert: true, new: true}
            );

            const today = getTodayDate()
            const ttl = getEndOfDayTTL()

            const globalKey = ScoreKeys.leaderboard(gameMode)
            const regionKey = ScoreKeys.leaderboard(gameMode, region)
            const dailyGlobalKey = ScoreKeys.dailyLeaderboard(today, gameMode)
            const dailyRegionKey = ScoreKeys.dailyLeaderboard(today, gameMode, region)
            const playerHash = ScoreKeys.playerHash(playerId)

            const pipeline = redisClient.pipeline()

            pipeline.zincrby(globalKey, score, playerId)
            pipeline.zincrby(regionKey, score, playerId)
            pipeline.zincrby(dailyGlobalKey, score, playerId)
            pipeline.zincrby(dailyRegionKey, score, playerId)

            pipeline.expire(dailyGlobalKey, ttl)
            pipeline.expire(dailyRegionKey, ttl)

            pipeline.hset(playerHash, {
                username,
                region,
                gameMode,
                lastActive: Date.now()
            })

            await pipeline.exec();

            return {
                success: true,
                player: {
                    playerId: player.playerId,
                    username: player.username,
                    totalScore: player.totalScore,
                    region: player.region,
                    gameMode: player.gameMode
                }
            }
        }
        catch(error){
            console.error("Error updating score", error)
            throw error
        }
    }
    async getPlayeMetaData(playerId){
        const key = ScoreKeys.playerHash(playerId)

        const cached = await redisClient.hgetall(key)

        if (cached && cached.username){
            return cached
        }

        const player = await Players.findOne({playerId})

        if (player){
            await redisClient.hset(key, {
                username: player.username,
                region: player.region,
                gameMode: player.gameMode
            })
            return {
                username: player.username,
                region: player.region,
                gameMode: player.gameMode
            }
        }
        return null;

    } catch(error) {
        console.error("Error getting player Metadata", error)
        return null
    }
}

export default new ScoreService