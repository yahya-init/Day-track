import React, { useState, useEffect, useMemo } from 'react';
import {
    format, startOfMonth, endOfMonth, startOfWeek, endOfWeek,
    eachDayOfInterval, addMonths, subMonths, isSameMonth, isToday
} from 'date-fns';
import { ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { motion } from 'framer-motion';

const CalendarView = ({ events, color, title, currentMonth, onNextMonth, onPrevMonth }) => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const dateFormat = "d";
    const days = eachDayOfInterval({ start: startDate, end: endDate });

    const weekDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

    return (
        <div className="bg-card rounded-3xl p-6 border border-white/5 shadow-xl">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold">{title}</h3>
                <div className="flex space-x-2">
                    <button onClick={onPrevMonth} className="p-1 hover:bg-white/10 rounded-full transition-colors">
                        <ChevronLeft size={20} />
                    </button>
                    <span className="font-medium w-24 text-center text-sm">
                        {format(currentMonth, 'MMMM yyyy')}
                    </span>
                    <button onClick={onNextMonth} className="p-1 hover:bg-white/10 rounded-full transition-colors">
                        <ChevronRight size={20} />
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-7 mb-4">
                {weekDays.map(d => (
                    <div key={d} className="text-center text-xs font-bold text-muted-foreground">
                        {d}
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-7 gap-2">
                {days.map((day, dayIdx) => {
                    const dateKey = format(day, 'yyyy-MM-dd');
                    const isCompleted = events.has(dateKey);
                    const isCurrentMonth = isSameMonth(day, monthStart);

                    return (
                        <div key={day.toString()} className={`aspect-square flex items-center justify-center relative ${!isCurrentMonth ? 'opacity-20' : ''}`}>
                            <div
                                className={`
                                    w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-300
                                    ${isCompleted ? `${color} text-white shadow-lg scale-105` : 'text-muted-foreground bg-white/5'}
                                    ${isToday(day) && !isCompleted ? 'ring-1 ring-white/50 text-white' : ''}
                                `}
                            >
                                {isCompleted ? <Check size={14} strokeWidth={4} /> : format(day, dateFormat)}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const CalendarPage = () => {
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [activeTab, setActiveTab] = useState('combined');
    const [history, setHistory] = useState({});

    useEffect(() => {
        setHistory(JSON.parse(localStorage.getItem('activity_history') || '{}'));
    }, []);

    const getEvents = useMemo(() => {
        const studyRaw = new Set();
        const workoutRaw = new Set();
        const sleepRaw = new Set();

        Object.keys(history).forEach(date => {
            if (history[date].study?.totalSeconds > 0) studyRaw.add(date);
            if (history[date].workout?.totalSeconds > 0) workoutRaw.add(date);
            if (history[date].sleep?.totalSeconds > 0) sleepRaw.add(date);
        });

        const combinedRaw = new Set();
        [...studyRaw].forEach(date => {
            if (workoutRaw.has(date) && sleepRaw.has(date)) combinedRaw.add(date);
        });

        return {
            study: studyRaw,
            workout: workoutRaw,
            sleep: sleepRaw,
            combined: combinedRaw
        };
    }, [history]);

    const tabs = [
        { id: 'combined', label: 'All', color: 'bg-white text-black' },
        { id: 'study', label: 'Study', color: 'bg-blue-600' },
        { id: 'workout', label: 'Workout', color: 'bg-emerald-600' },
        { id: 'sleep', label: 'Sleep', color: 'bg-violet-600' },
    ];

    const currentEvents = getEvents[activeTab];
    const styles = tabs.find(t => t.id === activeTab);

    return (
        <div className="p-6 pt-12 pb-32 max-w-md mx-auto space-y-6">
            <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-br from-white to-white/60 mb-8">
                Consistency<br />Calendar
            </h2>

            {/* Tabs */}
            <div className="flex space-x-1 bg-white/5 p-1 rounded-2xl overflow-x-auto scrollbar-hide">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${activeTab === tab.id
                                ? 'bg-white text-black shadow-lg'
                                : 'text-muted-foreground hover:bg-white/5'
                            }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
            >
                <CalendarView
                    events={currentEvents}
                    color={styles.color}
                    title={activeTab === 'combined' ? 'Perfect Days' : `${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Streak`}
                    currentMonth={currentMonth}
                    onNextMonth={() => setCurrentMonth(addMonths(currentMonth, 1))}
                    onPrevMonth={() => setCurrentMonth(subMonths(currentMonth, 1))}
                />
            </motion.div>
        </div>
    );
};

export default CalendarPage;
