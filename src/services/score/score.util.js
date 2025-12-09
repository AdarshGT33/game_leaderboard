export const getTodayDate = () => {
    return new Date.toIsoString().split('T')[0]
}

export const getEndOfDayTTL = () => {
    const now = new Date()
    const endOfDay = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + 1,
    )

    return Math.floor((endOfDay - now) / 1000)
}