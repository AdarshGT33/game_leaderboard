import redisClient from "../../config/redis.js";
import scoreService from "../score/scoreService.js";

import { getTodayDate } from "../score/score.util.js";
import { LeaderboardKeys } from "./leaderboard.key.js";
import { parseZRange } from "./leaderboard.util.js";

export default class leaderboardService{
    async getTopPlayers(limit= 10, gameMode= "RANKED", region= "GLOBAL", daily= false){
        try{
            const today = getTodayDate();

            const key = daily
            ? LeaderboardKeys.dailyLeaderboard(today, gameMode, region)
            : LeaderboardKeys.leaderboard(gameMode, region)

            const result = await redisClient.zrevrange(key, 0, limit - 1, "WITHSCORES");
            const parsed = parseZRange(result)

            const leaderboard = [];

            for(let i = 0; i < parsed.length; i++){
                const {playerId, score} = parsed[i]
                const rank = i + 1

                const metadata = await scoreService.getPlayeMetaData(playerId)

                leaderboard.push({
                    rank,
                    playerId,
                    username: metadata?.username || "Unknown",
                    score,
                    region: metadata?.region || region
                })
            }
            return leaderboard
        } catch(error){
            console.error("Error while fetching data:", error)
            throw error
        }
    }

    async getPlayerRank(limit= 10, gameMode= "RANKED", region= "GLOBAL", daily= false){
        try{
            const today = getTodayDate();

            const key = daily
            ? LeaderboardKeys.dailyLeaderboard(today, gameMode, region)
            : LeaderboardKeys.leaderboard(gameMode, region)

            const [rank, score] = await Promise.all([
                redisClient.zrevrank(key, playerId),
                redisClient.zscore(key, playerId)
            ])

            if (rank === null) return null

            const metadata = await scoreService.getPlayeMetaData(playerId)

            return {
                rank: rank + 1,
                playerId,
                username: metadata?.username || "Unknown",
                score: parseInt(score),
                region: metadata?.region || region
            }
        } catch(error){
            console.error("Error getting player rank:", error)
            throw error
        }
    }

    async getPlayerAroundRank(rank, range=5, gameMode="RANKED", region="GLOBAL"){
        try{
            const key = LeaderboardKeys.leaderboard(gameMode,region)

            const start = Math.max(0, rank-range-1)
            const end = rank + range - 1

            const result = await redisClient.zrevrange(key, start, end, "WITHSCORES");
            const parsed = parseZRange(result);

            const players = [];

            parsed.forEach((entry, i) => {
                const playerRank = start + i + 1

                players.push({
                rank: playerRank,
                playerId: entry.playerId,
                username: "Unknown", // will hydrate after
                score: entry.score,
                region
            })
        })

        for (let p of players) {
        const meta = await scoreService.getPlayerMetadata(p.playerId);
        p.username = meta?.username || "Unknown";
        p.region = meta?.region || region;
      }

      return players;

        }catch(error){
            console.error("Error getting players:", error)
            throw error
        }
    }
    async clearDailyLeaderboards() {
        try {
            const pattern = LeaderboardKeys.dailyPattern();

            const keys = await redis.keys(pattern);

            if (keys.length) {
            await redis.del(...keys);
            console.log(`✓ Cleared ${keys.length} daily leaderboards`);
        }

        } catch (error) {
            console.error("Error clearing daily leaderboards:", error);
    }
}
}
