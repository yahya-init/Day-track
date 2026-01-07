import React from 'react';
import { Outlet, useLocation, Link } from 'react-router-dom';
import { LayoutDashboard, Calendar, BarChart3 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Layout = () => {
    const location = useLocation();

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col font-sans overflow-hidden">
            {/* Main Content Area */}
            <main className="flex-1 overflow-y-auto pb-20 relative scrollbar-hide">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={location.pathname}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="h-full"
                    >
                        <Outlet />
                    </motion.div>
                </AnimatePresence>
            </main>

            {/* Bottom Navigation */}
            <nav className="fixed bottom-0 left-0 right-0 bg-card/80 backdrop-blur-lg border-t border-white/5 pb-safe">
                <div className="flex justify-around items-center h-16 max-w-md mx-auto">
                    <NavLink to="/" icon={LayoutDashboard} label="Home" active={location.pathname === '/'} />
                    <NavLink to="/calendar" icon={Calendar} label="Calendar" active={location.pathname === '/calendar'} />
                    <NavLink to="/graph" icon={BarChart3} label="Analytics" active={location.pathname === '/graph'} />
                </div>
            </nav>
        </div>
    );
};

const NavLink = ({ to, icon: Icon, label, active }) => (
    <Link to={to} className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors ${active ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}>
        <motion.div whileTap={{ scale: 0.9 }}>
            <Icon size={24} strokeWidth={active ? 2.5 : 2} />
        </motion.div>
        <span className="text-[10px] font-medium">{label}</span>
    </Link>
);

export default Layout;
