import { format, subDays } from 'date-fns';

export const formatTime = (totalSeconds) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
};

export const getTodayKey = (activityType) => {
    const now = new Date();
    if (activityType === 'sleep') {
        // Sleep cycle: 12:00 PM Day X to 12:00 PM Day X+1
        // If now is 10 AM, it belongs to previous day's cycle (Day X-1)
        if (now.getHours() < 12) {
            return format(subDays(now, 1), 'yyyy-MM-dd');
        }
        return format(now, 'yyyy-MM-dd');
    }
    return format(now, 'yyyy-MM-dd');
};

export const formatDuration = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) return `${h}h ${m}m`;
    if (m > 0) return `${m}m`;
    return `${s}s`;
};

export const calculateStreaks = (history, type) => {
    const dates = Object.keys(history)
        .filter(date => history[date][type]?.totalSeconds > 0)
        .sort((a, b) => new Date(b) - new Date(a));

    if (dates.length === 0) return { currentStreak: 0, longestStreak: 0 };

    const todayKey = getTodayKey(type);
    const yesterdayKey = format(subDays(new Date(), 1), 'yyyy-MM-dd');

    // Calculate Current Streak
    let currentStreak = 0;
    let checkDate = new Date(todayKey);

    // Check if the streak is active (has entry for today or yesterday)
    const hasToday = dates.includes(todayKey);
    const hasYesterday = dates.includes(yesterdayKey);

    // If no activity today OR yesterday, streak is broken (0)
    // Exception: If we are just checking, usually streak implies consecutive days ending now.
    // If I have activity yesterday, streak is alive. If I have activity today, streak is alive and incremented.

    if (hasToday) {
        currentStreak = 1;
        checkDate = subDays(checkDate, 1); // Move to yesterday to continue checking
    } else if (hasYesterday) {
        // If today is empty but yesterday has data, streak continues from yesterday
        // But do we "count" today in the streak? No, today is 0 so far.
        // So streak starts counting from yesterday.
        checkDate = subDays(checkDate, 1);
    } else {
        // Streak broken
        currentStreak = 0;
    }

    if (currentStreak > 0 || hasYesterday) {
        // Count backwards consecutively
        // We already handled the start point. Now iterate back.
        // If hasToday was true, checkDate is Yesterday.
        // If hasToday false but hasYesterday true, checkDate is Yesterday.

        // Actually, let's simplify.
        // Iterate backwards from "anchor" date.

        let streak = 0;
        let anchor = hasToday ? new Date(todayKey) : (hasYesterday ? new Date(yesterdayKey) : null);

        if (anchor) {
            streak = 1; // Start with the anchor day
            let prevDate = subDays(anchor, 1);

            while (true) {
                const dateStr = format(prevDate, 'yyyy-MM-dd');
                if (dates.includes(dateStr)) {
                    streak++;
                    prevDate = subDays(prevDate, 1);
                } else {
                    break;
                }
            }
            currentStreak = streak;
        }
    }

    // Calculate Longest Streak
    let longestStreak = 0;
    let tempStreak = 0;

    // We already sorted dates descending. But for longest streak simple iteration on sorted dates is tricky if gaps.
    // Better: Iterate all dates, find consecutive blocks.
    if (dates.length > 0) {
        // Sort ascending for this
        const sortedDates = [...dates].sort((a, b) => new Date(a) - new Date(b));
        tempStreak = 1;
        longestStreak = 1;

        for (let i = 0; i < sortedDates.length - 1; i++) {
            const current = new Date(sortedDates[i]);
            const next = new Date(sortedDates[i + 1]);
            const diffTime = Math.abs(next - current);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            if (diffDays === 1) {
                tempStreak++;
            } else {
                tempStreak = 1;
            }
            if (tempStreak > longestStreak) longestStreak = tempStreak;
        }
    }

    return { currentStreak, longestStreak };
};
