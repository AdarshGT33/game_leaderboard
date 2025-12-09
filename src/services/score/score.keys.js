export const ScoreKeys = {
    leaderboard: (gameMode, region = 'GLOBAL') => {
        `leaderboard:${gameMode}:${region}`
    },
    dailyLeaderboard: (date, gameMode, region = 'GLOBAL') => {
        `leaderboard:daily:${date}:${gameMode}:${region}`
    },
    playerHash: (playerId) => {
        `player:$(playerId)`
    }
}