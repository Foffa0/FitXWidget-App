const DAYS_PER_WEEK = 7;
// The graph has one point per half hour
const SLOTS_PER_DAY = 48;

const isValidSlot = (slot) => Array.isArray(slot?.capacities);

const isValidDay = (day) =>
    Array.isArray(day?.values) &&
    day.values.length <= SLOTS_PER_DAY &&
    day.values.every(isValidSlot);

// Checks that the capacity api response has the shape the graphs rely on
export const isValidCapacityData = (data) =>
    Array.isArray(data) &&
    data.length >= DAYS_PER_WEEK &&
    data.slice(0, DAYS_PER_WEEK).every(isValidDay);

// Returns the current percentage from the FitX utilization response, or "---" if it is not available
export const getCurrentPercentage = (data) => {
    const items = Array.isArray(data?.items) ? data.items : [];
    const current = items.filter((item) => item?.isCurrent).pop();
    return current?.percentage ?? '---';
};
