
const getWeight = (type) => {
    if (type === "Placement") return 3;
    if (type === "Result") return 2;
    if (type === "Event") return 1;
    return 0;
};

export const getTopNotifications = (notifications, topN = 10) => {
    const sorted = [...notifications].sort((a, b) => {
        const weightA = getWeight(a.Type);
        const weightB = getWeight(b.Type);

        if (weightA !== weightB) {
            return weightB - weightA;
        }
        return new Date(b.Timestamp) - new Date(a.Timestamp);
    });

    return sorted.slice(0, topN);
};