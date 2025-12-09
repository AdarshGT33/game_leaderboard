export const parseZRange = (redisResult) => {
    const arr = [];

    for (let i = 0; i < redisResult.length; i += 2) {
        arr.push({
            playerId: redisResult[i],
            score: parseInt(redisResult[i + 1])
        });
    }

    return arr;
};
