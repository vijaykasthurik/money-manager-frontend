import React, { useState, useEffect } from 'react';
import { useGlobal } from '../context/GlobalContext';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';
import { motion } from 'framer-motion';

const CategoryAnalysis = () => {
    const { transactions, getTransactions } = useGlobal();
    const [period, setPeriod] = useState('all'); // all, monthly

    useEffect(() => {
        getTransactions();
    }, []);

    // Process Data
    const categoryData = transactions
        .filter(t => t.type === 'expense')
        .reduce((acc, curr) => {
            const existing = acc.find(item => item.name === curr.category);
            if (existing) {
                existing.value += curr.amount;
                existing.count += 1;
            } else {
                acc.push({ name: curr.category, value: curr.amount, count: 1 });
            }
            return acc;
        }, [])
        .sort((a, b) => b.value - a.value);

    const totalExpenses = categoryData.reduce((acc, curr) => acc + curr.value, 0);

    const COLORS = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#6366f1'];

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-slate-900">Category Analysis</h1>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Pie Chart */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="card p-6"
                >
                    <h3 className="text-lg font-bold text-slate-700 mb-4">Expense Distribution</h3>
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={categoryData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={100}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {categoryData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                {/* Bar Chart */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1 }}
                    className="card p-6"
                >
                    <h3 className="text-lg font-bold text-slate-700 mb-4">Category Comparison</h3>
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={categoryData} layout="vertical" margin={{ left: 20 }}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                                <XAxis type="number" hide />
                                <YAxis dataKey="name" type="category" width={80} />
                                <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} cursor={{ fill: '#f1f5f9' }} />
                                <Bar dataKey="value" fill="#4f46e5" radius={[0, 4, 4, 0]}>
                                    {categoryData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>
            </div>

            {/* Detailed Table */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="card overflow-hidden"
            >
                <div className="px-6 py-4 border-b border-slate-100">
                    <h3 className="font-bold text-slate-900">Category Breakdown</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-semibold">
                            <tr>
                                <th className="px-6 py-3">Category</th>
                                <th className="px-6 py-3 text-right">Total Spent</th>
                                <th className="px-6 py-3 text-right">Transactions</th>
                                <th className="px-6 py-3 text-right">% of Total</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {categoryData.map((cat, index) => (
                                <tr key={cat.name} className="hover:bg-slate-50">
                                    <td className="px-6 py-4 font-medium text-slate-900 flex items-center gap-2">
                                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                                        {cat.name}
                                    </td>
                                    <td className="px-6 py-4 text-right font-medium text-slate-700">₹{cat.value.toLocaleString()}</td>
                                    <td className="px-6 py-4 text-right text-slate-500">{cat.count}</td>
                                    <td className="px-6 py-4 text-right text-slate-500">
                                        {((cat.value / totalExpenses) * 100).toFixed(1)}%
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </motion.div>
        </div>
    );
};

export default CategoryAnalysis;
