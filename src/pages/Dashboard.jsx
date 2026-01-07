import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Dumbbell, Moon } from 'lucide-react';
import { motion } from 'framer-motion';

const activities = [
    {
        title: "Study",
        icon: BookOpen,
        to: "/study",
        shadowClass: "shadow-blue-600/30",
        gradient: "from-blue-600 to-indigo-700",
        pos: { top: '10%', left: '50%' } // Top (approx) - will rely on absolute positioning maths in styles
    },
    {
        title: "Workout",
        icon: Dumbbell,
        to: "/workout",
        shadowClass: "shadow-emerald-500/30",
        gradient: "from-emerald-500 to-teal-700",
        pos: { top: '70%', left: '85%' }
    },
    {
        title: "Sleep",
        icon: Moon,
        to: "/sleep",
        shadowClass: "shadow-violet-500/30",
        gradient: "from-violet-500 to-purple-800",
        pos: { top: '70%', left: '15%' }
    }
];

const RotatingDashboard = () => {
    return (
        <div className="p-6 h-full flex flex-col items-center justify-center max-w-md mx-auto relative overflow-hidden">

            {/* Header Text */}
            <div className="absolute top-12 left-0 right-0 text-center z-10 pointer-events-none">
                <motion.h1
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white to-white/50"
                >
                    Focus
                </motion.h1>
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.1 }}
                    className="text-muted-foreground text-sm font-medium"
                >
                    Select your activity
                </motion.p>
            </div>

            {/* Orbit Container */}
            <div className="relative w-[340px] h-[340px] flex items-center justify-center mt-12">
                {/* Background decorative circles */}
                <div className="absolute inset-0 rounded-full border border-white/5" />
                <div className="absolute inset-12 rounded-full border border-white/5 border-dashed opacity-50" />

                {/* Rotating Ring */}
                <motion.div
                    className="absolute inset-0"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
                >
                    {activities.map((item, index) => {
                        // Calculate position based on 3 items: 0, 120, 240 degrees
                        const angle = index * 120;
                        // Radius = 42% (keep inside 100%)
                        // x = 50 + 42 * sin(a)
                        // y = 50 - 42 * cos(a)
                        const rad = (angle * Math.PI) / 180;
                        const top = `${50 - 42 * Math.cos(rad)}%`;
                        const left = `${50 + 42 * Math.sin(rad)}%`;

                        return (
                            <div
                                key={item.title}
                                className="absolute w-24 h-24 -ml-12 -mt-12"
                                style={{ top, left }}
                            >
                                <motion.div
                                    animate={{ rotate: -360 }}
                                    transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
                                    className="w-full h-full"
                                >
                                    <Link to={item.to} className="group relative block w-full h-full">
                                        <motion.div
                                            whileHover={{ scale: 1.1 }}
                                            whileTap={{ scale: 0.95 }}
                                            className={`w-full h-full rounded-full bg-gradient-to-br ${item.gradient} p-0.5 shadow-2xl ${item.shadowClass}`}
                                        >
                                            <div className="w-full h-full rounded-full bg-black/40 backdrop-blur-md flex flex-col items-center justify-center border border-white/10 group-hover:bg-white/10 transition-colors">
                                                <item.icon className="text-white mb-1" size={28} />
                                                <span className="text-[10px] font-bold uppercase tracking-wider text-white/80">
                                                    {item.title}
                                                </span>
                                            </div>
                                        </motion.div>
                                    </Link>
                                </motion.div>
                            </div>
                        );
                    })}
                </motion.div>

                {/* Center Hub (Optional - maybe a logo or empty) */}
                <div className="w-20 h-20 rounded-full bg-white/5 backdrop-blur-3xl border border-white/10 flex items-center justify-center z-0">
                    <div className="w-3 h-3 rounded-full bg-white/20 animate-pulse" />
                </div>
            </div>

            {/* Legend / Tip */}
            <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="absolute bottom-12 text-center text-xs text-muted-foreground"
            >
                Tap an activity to start
            </motion.p>
        </div>
    );
};

export default RotatingDashboard;
