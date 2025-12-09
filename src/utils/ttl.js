import cron from "node-cron";
import leaderboardService from '../services/leaderboard/leaderboardService.js';

export const scheduleDailyReset = () => {
  // Run at 00:00 every day
  cron.schedule('0 0 * * *', async () => {
    console.log('Running daily leaderboard reset...');
    await leaderboardService.clearDailyLeaderboards();
  });

  console.log('✓ Daily reset scheduler started');
};
