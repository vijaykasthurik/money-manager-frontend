import React, { useState, useEffect } from 'react';
import { useGlobal } from '../context/GlobalContext';
import { FaArrowUp, FaArrowDown, FaWallet, FaChartBar, FaCalendarAlt } from 'react-icons/fa';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';
import api from '../api/axios';
import { motion } from 'framer-motion';

const Dashboard = () => {
    const { getTransactions, transactions } = useGlobal();
    const [stats, setStats] = useState({ totalIncome: 0, totalExpense: 0, balance: 0, categoryStats: {} });
    const [timeRange, setTimeRange] = useState('monthly'); // weekly, monthly, yearly
    const [loading, setLoading] = useState(true);

    // Fetch stats based on time range (mocked for now, will implement API later)
    useEffect(() => {
        getTransactions(); // Initial fetch
    }, []);

    useEffect(() => {
        // Calculate stats on frontend for now to ensure reactivity
        const calculateStats = () => {
            const income = transactions
                .filter(t => t.type === 'income')
                .reduce((acc, curr) => acc + curr.amount, 0);
            const expense = transactions
                .filter(t => t.type === 'expense')
                .reduce((acc, curr) => acc + curr.amount, 0);

            const categoryStats = transactions.reduce((acc, curr) => {
                if (curr.type === 'expense') {
                    if (!acc[curr.category]) {
                        acc[curr.category] = 0;
                    }
                    acc[curr.category] += curr.amount;
                }
                return acc;
            }, {});

            setStats({
                totalIncome: income,
                totalExpense: expense,
                balance: income - expense,
                categoryStats
            });
            setLoading(false);
        };

        if (transactions) calculateStats();

    }, [transactions]);


    const cardVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
    };

    // Prepare chart data
    const pieData = Object.keys(stats.categoryStats).map(key => ({
        name: key,
        value: stats.categoryStats[key]
    }));

    const COLORS = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
                    <p className="text-slate-500 text-sm">Overview of your financial health</p>
                </div>

                <div className="flex bg-white rounded-lg p-1 border border-slate-200 shadow-sm">
                    {['weekly', 'monthly', 'yearly'].map((range) => (
                        <button
                            key={range}
                            onClick={() => setTimeRange(range)}
                            className={`px-4 py-1.5 text-sm font-medium rounded-md capitalize transition-colors ${timeRange === range
                                    ? 'bg-primary-50 text-primary-700 shadow-sm'
                                    : 'text-slate-600 hover:text-slate-900'
                                }`}
                        >
                            {range}
                        </button>
                    ))}
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { label: 'Total Income', amount: stats.totalIncome, icon: <FaArrowUp />, color: 'text-green-600', bg: 'bg-green-50' },
                    { label: 'Total Expenses', amount: stats.totalExpense, icon: <FaArrowDown />, color: 'text-red-600', bg: 'bg-red-50' },
                    { label: 'Total Balance', amount: stats.balance, icon: <FaWallet />, color: 'text-primary-600', bg: 'bg-primary-50' },
                ].map((item, index) => (
                    <motion.div
                        key={item.label}
                        variants={cardVariants}
                        initial="hidden"
                        animate="visible"
                        transition={{ delay: index * 0.1 }}
                        className="card p-6 flex items-center justify-between"
                    >
                        <div>
                            <p className="text-sm font-medium text-slate-500 mb-1">{item.label}</p>
                            <h3 className={`text-2xl font-bold ${item.color}`}>₹{item.amount.toLocaleString()}</h3>
                        </div>
                        <div className={`p-3 rounded-xl ${item.bg} ${item.color} text-xl`}>
                            {item.icon}
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Expense Structure */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 }}
                    className="card p-6"
                >
                    <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                        <FaChartBar className="text-slate-400" /> Expense Structure
                    </h3>
                    <div className="h-[300px] w-full">
                        {pieData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={pieData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={100}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {pieData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                                        itemStyle={{ color: '#1e293b' }}
                                    />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-slate-400">
                                No expense data available
                            </div>
                        )}
                    </div>
                </motion.div>

                {/* Recent Activity (Placeholder for Chart) */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4 }}
                    className="card p-6"
                >
                    <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                        <FaCalendarAlt className="text-slate-400" /> Recent Transactions
                    </h3>
                    <div className="space-y-4">
                        {transactions.slice(0, 5).map((t) => (
                            <div key={t._id} className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-lg transition-colors border border-transparent hover:border-slate-100">
                                <div className="flex items-center gap-4">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${t.type === 'income' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                                        }`}>
                                        {t.type === 'income' ? <FaArrowUp /> : <FaArrowDown />}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-slate-900">{t.title}</p>
                                        <p className="text-xs text-slate-500">{new Date(t.date).toLocaleDateString()} • {t.category}</p>
                                    </div>
                                </div>
                                <span className={`font-bold ${t.type === 'income' ? 'text-green-600' : 'text-slate-900'}`}>
                                    {t.type === 'income' ? '+' : '-'}₹{Math.abs(t.amount)}
                                </span>
                            </div>
                        ))}
                        {transactions.length === 0 && (
                            <div className="text-center text-slate-400 py-10">No recent activity</div>
                        )}
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Dashboard;
