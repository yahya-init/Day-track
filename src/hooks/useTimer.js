import { useState, useEffect } from 'react';
import { getTodayKey } from '../utils/time';

export const useTimer = (activity) => {
    const [seconds, setSeconds] = useState(0);
    const [isActive, setIsActive] = useState(false);

    // Helper to save history
    const saveHistory = (activity, dateKey, totalSeconds) => {
        const history = JSON.parse(localStorage.getItem('activity_history') || '{}');
        if (!history[dateKey]) history[dateKey] = {};
        if (!history[dateKey][activity]) history[dateKey][activity] = {};

        history[dateKey][activity].totalSeconds = totalSeconds;
        history[dateKey][activity].lastUpdated = Date.now();

        localStorage.setItem('activity_history', JSON.stringify(history));
    };

    useEffect(() => {
        // Initial Load
        const loadState = () => {
            const currentKey = getTodayKey(activity);
            const stored = localStorage.getItem(`timer_${activity}`);

            if (stored) {
                const { startTime, accumulated, dateKey } = JSON.parse(stored);

                if (dateKey !== currentKey) {
                    // New day/cycle logic
                    setSeconds(0);
                    setIsActive(false);
                    // Don't overwrite storage yet, wait for interaction or simple reset
                } else {
                    if (startTime) {
                        const now = Date.now();
                        const elapsed = Math.floor((now - startTime) / 1000);
                        setSeconds(accumulated + elapsed);
                        setIsActive(true);
                    } else {
                        setSeconds(accumulated);
                        setIsActive(false);
                    }
                }
            } else {
                setSeconds(0);
                setIsActive(false);
            }
        };

        loadState();

        const interval = setInterval(() => {
            const currentKey = getTodayKey(activity);
            const stored = localStorage.getItem(`timer_${activity}`);

            if (stored) {
                const { startTime, accumulated, dateKey } = JSON.parse(stored);

                if (dateKey !== currentKey) {
                    // Crossed boundary
                    if (isActive) {
                        // Optionally auto-stop or handle boundary crossing
                        // For now, visual reset
                        setSeconds(0);
                    }
                } else if (startTime) {
                    const now = Date.now();
                    const currentTotal = accumulated + Math.floor((now - startTime) / 1000);
                    setSeconds(currentTotal);
                }
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [activity]);

    const toggleTimer = () => {
        const currentKey = getTodayKey(activity);
        const stored = localStorage.getItem(`timer_${activity}`);
        let state = stored ? JSON.parse(stored) : { startTime: null, accumulated: 0, dateKey: currentKey };

        // If data is from old date, reset
        if (state.dateKey !== currentKey) {
            // If previous was running, maybe we should save it to history? 
            // Assume previous history was saved on tick or stop. 
            // Start fresh
            state = { startTime: null, accumulated: 0, dateKey: currentKey };
        }

        if (isActive) {
            // STOP
            const now = Date.now();
            const sessionSeconds = Math.floor((now - state.startTime) / 1000);
            const newAccumulated = state.accumulated + sessionSeconds;

            const newState = {
                startTime: null,
                accumulated: newAccumulated,
                dateKey: currentKey
            };

            localStorage.setItem(`timer_${activity}`, JSON.stringify(newState));
            setSeconds(newAccumulated);
            setIsActive(false);
            saveHistory(activity, currentKey, newAccumulated);
        } else {
            // START
            const newState = {
                startTime: Date.now(),
                accumulated: state.accumulated,
                dateKey: currentKey
            };
            localStorage.setItem(`timer_${activity}`, JSON.stringify(newState));
            setIsActive(true);
        }
    };

    return { seconds, isActive, toggleTimer };
};
