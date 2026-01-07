import React, { useState, useEffect } from 'react';
import { useTimer } from '../hooks/useTimer';
import { formatTime, formatDuration, getTodayKey, calculateStreaks } from '../utils/time';
import { Play, Pause, ChevronLeft, Flame, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const config = {
    study: {
        title: "Study",
        bg: "from-blue-600 to-indigo-700",
    },
    workout: {
        title: "Workout",
        bg: "from-emerald-500 to-teal-700",
    },
    sleep: {
        title: "Sleep",
        bg: "from-violet-500 to-purple-800",
    }
};

const ActivityPage = ({ type }) => {
    const { seconds, isActive, toggleTimer } = useTimer(type);
    const [streaks, setStreaks] = useState({ currentStreak: 0, longestStreak: 0 });
    const theme = config[type];
    const todayKey = getTodayKey(type);

    useEffect(() => {
        const history = JSON.parse(localStorage.getItem('activity_history') || '{}');
        const calculatedStreaks = calculateStreaks(history, type);
        setStreaks(calculatedStreaks);
    }, [todayKey, type]);

    return (
        <div className="p-6 h-full flex flex-col max-w-md mx-auto relative pt-12">
            <Link to="/" className="absolute top-8 left-6 p-3 bg-white/5 rounded-full backdrop-blur-md z-10 hover:bg-white/10 transition-colors">
                <ChevronLeft className="text-white" size={20} />
            </Link>

            <div className="absolute top-0 inset-x-0 h-64 bg-gradient-to-b from-blue-500/10 to-transparent pointer-events-none" />

            <div className="flex-1 flex flex-col items-center justify-center space-y-12 relative z-0">
                <div className="text-center space-y-2">
                    <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-br from-white to-white/60">
                        {theme.title}
                    </h2>
                </div>

                {/* Timer Circle */}
                <div className="relative group">
                    {isActive && (
                        <motion.div
                            animate={{ scale: [1, 1.05, 1], opacity: [0.5, 0.2, 0.5] }}
                            transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                            className={`absolute inset-0 rounded-full blur-3xl bg-gradient-to-br ${theme.bg} opacity-20`}
                        />
                    )}

                    <div className="w-72 h-72 rounded-full border-4 border-white/5 flex flex-col items-center justify-center relative bg-card shadow-2xl backdrop-blur-xl">
                        {/* Progress Ring could go here */}
                        <div className={`text-6xl font-black tracking-tighter tabular-nums bg-gradient-to-br ${theme.bg} bg-clip-text text-transparent drop-shadow-sm`}>
                            {formatTime(seconds)}
                        </div>
                        <div className="text-muted-foreground font-medium mt-4 tracking-widest uppercase text-xs flex items-center space-x-2">
                            <span className={`w-2 h-2 rounded-full ${isActive ? 'bg-green-500 animate-pulse' : 'bg-gray-600'}`}></span>
                            <span>{isActive ? 'Active' : 'Paused'}</span>
                        </div>
                    </div>
                </div>

                {/* Controls */}
                <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={toggleTimer}
                    className={`w-20 h-20 rounded-3xl flex items-center justify-center shadow-xl transition-all duration-300 ${isActive
                        ? 'bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20'
                        : `bg-gradient-to-br ${theme.bg} text-white hover:shadow-2xl hover:brightness-110`
                        }`}
                >
                    {isActive ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-1" />}
                </motion.button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4 mt-auto mb-8">
                <div className="bg-card/50 p-5 rounded-3xl border border-white/5 backdrop-blur-sm">
                    <div className="flex items-center space-x-2 text-muted-foreground mb-3 opacity-80">
                        <Flame size={16} className={streaks.currentStreak > 0 ? "text-orange-500" : ""} />
                        <span className="text-[10px] font-bold uppercase tracking-wider">Current Streak</span>
                    </div>
                    <div className="text-2xl font-bold text-white">
                        {streaks.currentStreak} <span className="text-sm font-normal text-muted-foreground">days</span>
                    </div>
                </div>
                <div className="bg-card/50 p-5 rounded-3xl border border-white/5 backdrop-blur-sm">
                    <div className="flex items-center space-x-2 text-muted-foreground mb-3 opacity-80">
                        <Trophy size={16} className={streaks.longestStreak > 0 ? "text-yellow-500" : ""} />
                        <span className="text-[10px] font-bold uppercase tracking-wider">Longest Streak</span>
                    </div>
                    <div className="text-2xl font-bold text-white">
                        {streaks.longestStreak} <span className="text-sm font-normal text-muted-foreground">days</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ActivityPage;
