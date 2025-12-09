import scoreService from '../services/score/scoreService.js';
import leaderboardService from '../services/leaderboard/leaderboardService.js';

export default class LeaderboardController {
  constructor(io) {
    this.io = io;
  }

  handleConnection(socket) {
    console.log(`Client connected: ${socket.id}`);

    // Join room based on game mode and region
    socket.on('join', ({ gameMode = 'RANKED', region = 'GLOBAL' }) => {
      const room = `${gameMode}:${region}`;
      socket.join(room);
      console.log(`Client ${socket.id} joined room: ${room}`);
    });

    // Handle score update
    socket.on('updateScore', async (data) => {
      try {
        const { playerId, username, score, region, gameMode } = data;

        if (!playerId || !username || score === undefined) {
          socket.emit('error', { message: 'Missing required fields' });
          return;
        }

        const result = await scoreService.updateScore(
          playerId,
          username,
          score,
          region,
          gameMode
        );

        // Emit to player
        socket.emit('scoreUpdated', result);

        // Broadcast updated leaderboard to room
        const room = `${gameMode}:${region}`;
        const leaderboard = await leaderboardService.getTopPlayers(
          10,
          gameMode,
          region
        );

        this.io.to(room).emit('leaderboardUpdate', {
          gameMode,
          region,
          leaderboard,
        });
      } catch (error) {
        console.error('Error handling score update:', error);
        socket.emit('error', { message: 'Failed to update score' });
      }
    });

    // Get top players
    socket.on(
      'getTopPlayers',
      async ({ limit = 10, gameMode = 'RANKED', region = 'GLOBAL', daily = false }) => {
        try {
          const leaderboard = await leaderboardService.getTopPlayers(
            limit,
            gameMode,
            region,
            daily
          );
          socket.emit('topPlayers', { gameMode, region, daily, leaderboard });
        } catch (error) {
          console.error('Error getting top players:', error);
          socket.emit('error', { message: 'Failed to fetch leaderboard' });
        }
      }
    );

    // Get player rank
    socket.on(
      'getPlayerRank',
      async ({ playerId, gameMode = 'RANKED', region = 'GLOBAL', daily = false }) => {
        try {
          const rankInfo = await leaderboardService.getPlayerRank(
            playerId,
            gameMode,
            region,
            daily
          );
          socket.emit('playerRank', rankInfo);
        } catch (error) {
          console.error('Error getting player rank:', error);
          socket.emit('error', { message: 'Failed to fetch rank' });
        }
      }
    );

    // Get players around rank
    socket.on(
      'getPlayersAroundRank',
      async ({ rank, range = 5, gameMode = 'RANKED', region = 'GLOBAL' }) => {
        try {
          const players = await leaderboardService.getPlayersAroundRank(
            rank,
            range,
            gameMode,
            region
          );
          socket.emit('playersAroundRank', { players });
        } catch (error) {
          console.error('Error getting players around rank:', error);
          socket.emit('error', { message: 'Failed to fetch players' });
        }
      }
    );

    socket.on('disconnect', () => {
      console.log(`Client disconnected: ${socket.id}`);
    });
  }
}
