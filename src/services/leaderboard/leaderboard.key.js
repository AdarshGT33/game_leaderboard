export const LeaderboardKeys = {
    leaderboard: (gameMode, region = 'GLOBAL') =>
        `leaderboard:${gameMode}:${region}`,

    dailyLeaderboard: (date, gameMode, region = 'GLOBAL') =>
        `leaderboard:daily:${date}:${gameMode}:${region}`,

    dailyPattern: () => `leaderboard:daily:*`,
};
