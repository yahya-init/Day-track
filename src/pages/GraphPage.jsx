import React, { useState, useEffect, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format, subDays, eachDayOfInterval } from 'date-fns';
import { motion } from 'framer-motion';
import { BookOpen, Dumbbell, Moon } from 'lucide-react';

// Configuration for each activity type
const CONFIGS = {
    study: {
        id: 'study',
        title: 'Study',
        color: '#3b82f6', // blue-500
        icon: BookOpen,
        unit: 'hrs',
        yMax: 15,
        convert: (seconds) => (seconds || 0) / 3600, // seconds to hours
        formatVal: (val) => `${val.toFixed(2)} hrs`,
        formatAvg: (val) => `${val.toFixed(2)} hrs/day`
    },
    workout: {
        id: 'workout',
        title: 'Workout',
        color: '#10b981', // emerald-500
        icon: Dumbbell,
        unit: 'min',
        yMax: 100,
        convert: (seconds) => (seconds || 0) / 60, // seconds to minutes
        formatVal: (val) => `${Math.round(val)} mins`,
        formatAvg: (val) => `${Math.round(val)} mins/day`
    },
    sleep: {
        id: 'sleep',
        title: 'Sleep',
        color: '#8b5cf6', // violet-500
        icon: Moon,
        unit: 'hrs',
        yMax: 12,
        convert: (seconds) => (seconds || 0) / 3600, // seconds to hours
        formatVal: (val) => `${val.toFixed(2)} hrs`,
        formatAvg: (val) => `${val.toFixed(2)} hrs/day`
    }
};

const ChartCard = ({ config, data, analytics, index }) => {
    const GradientId = `gradient-${config.id}`;
    const Icon = config.icon;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-card/50 backdrop-blur-sm border border-white/5 rounded-3xl p-6 shadow-xl relative overflow-hidden"
        >
            {/* Header */}
            <div className="flex items-center space-x-3 mb-6">
                <div className={`p-2 rounded-xl bg-white/5`}>
                    <Icon size={20} style={{ color: config.color }} />
                </div>
                <h3 className="text-xl font-bold text-white">{config.title}</h3>
            </div>

            {/* Graph Container */}
            <div className="h-48 w-full mb-6">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                        <defs>
                            <linearGradient id={GradientId} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={config.color} stopOpacity={0.4} />
                                <stop offset="95%" stopColor={config.color} stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                        <XAxis
                            dataKey="name"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }}
                            dy={10}
                        />
                        <YAxis
                            hide
                            domain={[0, config.yMax]}
                        />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)' }}
                            itemStyle={{ color: '#fff', fontSize: '14px', fontWeight: 'bold' }}
                            cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 2 }}
                            formatter={(value) => [config.formatVal(value), config.title]}
                            labelStyle={{ color: 'rgba(255,255,255,0.5)', marginBottom: '4px', fontSize: '12px' }}
                        />
                        <Area
                            type="monotone"
                            dataKey="value"
                            stroke={config.color}
                            fillOpacity={1}
                            fill={`url(#${GradientId})`}
                            strokeWidth={3}
                            animationDuration={1500}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            {/* Analytics Stats */}
            <div className="grid grid-cols-3 gap-2">
                <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold mb-1">Total</p>
                    <p className="text-sm font-bold text-white">{config.formatVal(analytics.total)}</p>
                </div>
                <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold mb-1">Days</p>
                    <p className="text-sm font-bold text-white">{analytics.activeDays} days</p>
                </div>
                <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold mb-1">Avg</p>
                    <p className="text-sm font-bold text-white">{config.formatAvg(analytics.average)}</p>
                </div>
            </div>
        </motion.div>
    );
};

const GraphPage = () => {
    const [history, setHistory] = useState({});

    useEffect(() => {
        setHistory(JSON.parse(localStorage.getItem('activity_history') || '{}'));
    }, []);

    // Generate last 7 days keys
    const last7Days = useMemo(() => {
        return eachDayOfInterval({
            start: subDays(new Date(), 6),
            end: new Date()
        });
    }, []);

    const getAnalytics = (type) => {
        const typeConfig = CONFIGS[type];
        let totalVal = 0;
        let activeDays = 0;

        // Iterate over ALL history for analytics stats
        Object.values(history).forEach(dayData => {
            const seconds = dayData[type]?.totalSeconds || 0;
            if (seconds > 0) {
                totalVal += typeConfig.convert(seconds);
                activeDays++;
            }
        });

        const average = activeDays > 0 ? totalVal / activeDays : 0;

        return {
            total: totalVal,
            activeDays,
            average
        };
    };

    const getGraphData = (type) => {
        const typeConfig = CONFIGS[type];
        return last7Days.map(day => {
            const dateKey = format(day, 'yyyy-MM-dd');
            const dayData = history[dateKey] || {};
            const seconds = dayData[type]?.totalSeconds || 0;
            return {
                name: format(day, 'EEE'), // Mon, Tue...
                value: typeConfig.convert(seconds)
            };
        });
    };

    return (
        <div className="p-6 pt-12 pb-32 max-w-md mx-auto h-full overflow-y-auto hide-scrollbar">
            <header className="mb-8">
                <h2 className="text-3xl font-black bg-clip-text text-transparent bg-gradient-to-br from-white to-white/60">
                    Analytics
                </h2>
                <p className="text-muted-foreground text-sm font-medium mt-1">
                    Your progress over time
                </p>
            </header>

            <div className="space-y-6">
                {Object.keys(CONFIGS).map((key, index) => (
                    <ChartCard
                        key={key}
                        config={CONFIGS[key]}
                        data={getGraphData(key)}
                        analytics={getAnalytics(key)}
                        index={index}
                    />
                ))}
            </div>

            {/* Empty State / Bottom padding helper */}
            {Object.keys(history).length === 0 && (
                <div className="text-center p-8 text-muted-foreground text-sm">
                    No activity data recorded yet.
                </div>
            )}
        </div>
    );
};

export default GraphPage;
