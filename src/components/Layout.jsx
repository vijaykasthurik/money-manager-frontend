import React, { useState } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { FaChartPie, FaListUl, FaWallet, FaBars, FaTimes, FaSignOutAlt, FaUserCircle } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import clsx from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';

const Sidebar = ({ isOpen, setIsOpen }) => {
    const { user, logout } = useAuth();
    const location = useLocation();

    const navItems = [
        { name: 'Dashboard', path: '/', icon: <FaChartPie /> },
        { name: 'Transactions', path: '/transactions', icon: <FaListUl /> },
        { name: 'Analysis', path: '/analysis', icon: <FaChartPie /> },
        { name: 'Accounts', path: '/accounts', icon: <FaWallet /> },
    ];

    return (
        <>
            {/* Mobile Overlay */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-slate-900/50 z-40 md:hidden backdrop-blur-sm"
                        onClick={() => setIsOpen(false)}
                    />
                )}
            </AnimatePresence>

            <motion.div
                className={clsx(
                    "w-72 h-screen bg-white border-r border-slate-200 flex flex-col fixed left-0 top-0 z-50 shadow-xl md:shadow-none",
                    !isOpen && "hidden md:flex"
                )}
                initial={false}
                animate={{ x: isOpen ? 0 : 0 }} // Simple toggle for mobile handled via class for now, complex motion can be added later
            >
                <div className="p-6 flex justify-between items-center border-b border-slate-100">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">
                            F
                        </div>
                        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                            FinSight
                        </h1>
                    </div>
                    <button onClick={() => setIsOpen(false)} className="md:hidden text-slate-500 hover:text-slate-700">
                        <FaTimes size={20} />
                    </button>
                </div>

                <nav className="flex-1 px-4 space-y-2 mt-6">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            onClick={() => setIsOpen(false)}
                            className={({ isActive }) => clsx(
                                'flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 font-medium',
                                isActive
                                    ? 'bg-primary-50 text-primary-700 shadow-sm ring-1 ring-primary-200'
                                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                            )}
                        >
                            <span className="text-lg">{item.icon}</span>
                            <span>{item.name}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="p-4 border-t border-slate-200 bg-slate-50">
                    <div className="flex items-center gap-3 px-3 py-2 rounded-lg mb-3">
                        <div className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-primary-600 shadow-sm">
                            <FaUserCircle size={24} />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-slate-900 truncate">{user?.name}</p>
                            <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                        </div>
                    </div>
                    <button
                        onClick={logout}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2 text-red-600 bg-white border border-red-100 hover:bg-red-50 rounded-lg transition-colors text-sm font-medium shadow-sm hover:shadow"
                    >
                        <FaSignOutAlt /> Sign Out
                    </button>
                </div>
            </motion.div>
        </>
    );
};

const Layout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <div className="flex min-h-screen bg-slate-50 font-sans">
            <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

            <main className="flex-1 md:ml-72 flex flex-col min-h-screen">
                {/* Mobile Header */}
                <div className="md:hidden bg-white border-b border-slate-200 px-4 py-3 sticky top-0 z-30 flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">F</div>
                        <span className="font-bold text-slate-900 text-lg">FinSight</span>
                    </div>
                    <button
                        onClick={() => setIsSidebarOpen(true)}
                        className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
                    >
                        <FaBars size={20} />
                    </button>
                </div>

                <div className="flex-1 p-4 md:p-8 overflow-y-auto w-full max-w-7xl mx-auto">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default Layout;
