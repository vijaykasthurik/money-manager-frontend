import React, { useState, useEffect } from 'react';
import { useGlobal } from '../context/GlobalContext';
import { FaSearch, FaFilter, FaPlus, FaTrash, FaEdit } from 'react-icons/fa';
import { motion } from 'framer-motion';

const Transactions = () => {
    const { transactions, deleteTransaction, getTransactions, openModal, updateTransaction } = useGlobal();

    // Filters
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState('');
    const [filterType, setFilterType] = useState('all'); // all, income, expense

    useEffect(() => {
        getTransactions();
    }, []);

    const filteredTransactions = transactions.filter(t => {
        const matchesSearch = t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            t.category.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = filterCategory ? t.category === filterCategory : true;
        const matchesType = filterType === 'all' ? true : t.type === filterType;

        return matchesSearch && matchesCategory && matchesType;
    });

    const checkEditable = (date) => {
        const createdDate = new Date(date);
        const now = new Date();
        const diffInMs = Math.abs(now - createdDate);
        const diffInHours = diffInMs / (1000 * 60 * 60);
        return diffInHours <= 12;
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Transactions</h1>
                    <p className="text-slate-500 text-sm">Manage your income and expenses</p>
                </div>
                <button
                    onClick={openModal}
                    className="btn-primary flex items-center gap-2"
                >
                    <FaPlus /> Add New
                </button>
            </div>

            {/* Filters Bar */}
            <div className="card p-4 flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                    <FaSearch className="absolute left-3 top-3 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search transactions..."
                        className="input-field pl-10"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex gap-2">
                    <select
                        className="input-field w-auto"
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                    >
                        <option value="all">All Types</option>
                        <option value="income">Income</option>
                        <option value="expense">Expense</option>
                    </select>
                    <select
                        className="input-field w-auto"
                        value={filterCategory}
                        onChange={(e) => setFilterCategory(e.target.value)}
                    >
                        <option value="">All Categories</option>
                        {[...new Set(transactions.map(t => t.category))].map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Transactions Table/List */}
            <div className="card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs uppercase tracking-wider">
                                <th className="p-4 font-semibold">Title</th>
                                <th className="p-4 font-semibold">Amount</th>
                                <th className="p-4 font-semibold">Category</th>
                                <th className="p-4 font-semibold">Division</th>
                                <th className="p-4 font-semibold">Date</th>
                                <th className="p-4 font-semibold text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredTransactions.map((t) => (
                                <tr key={t._id} className="hover:bg-slate-50 transition-colors">
                                    <td className="p-4">
                                        <p className="font-semibold text-slate-900">{t.title}</p>
                                        {t.description && <p className="text-xs text-slate-400">{t.description}</p>}
                                    </td>
                                    <td className="p-4">
                                        <span className={`font-bold ${t.type === 'income' ? 'text-green-600' : 'text-slate-900'
                                            }`}>
                                            {t.type === 'income' ? '+' : '-'}₹{Math.abs(t.amount)}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        <span className="bg-slate-100 text-slate-700 px-2 py-1 rounded text-xs font-medium">
                                            {t.category}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${t.division === 'Office' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'
                                            }`}>
                                            {t.division}
                                        </span>
                                    </td>
                                    <td className="p-4 text-sm text-slate-500">
                                        {new Date(t.date).toLocaleDateString()}
                                    </td>
                                    <td className="p-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            {checkEditable(t.createdAt) ? (
                                                <button
                                                    className="p-2 text-slate-400 hover:text-primary-600 transition-colors"
                                                    title="Edit (Available for 12h)"
                                                // onClick={() => handleEdit(t)} // To be implemented
                                                >
                                                    <FaEdit />
                                                </button>
                                            ) : (
                                                <button
                                                    className="p-2 text-slate-200 cursor-not-allowed"
                                                    title="Edit disabled (Time limit exceeded)"
                                                    disabled
                                                >
                                                    <FaEdit />
                                                </button>
                                            )}
                                            <button
                                                onClick={() => deleteTransaction(t._id)}
                                                className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                                            >
                                                <FaTrash />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filteredTransactions.length === 0 && (
                                <tr>
                                    <td colSpan="6" className="p-8 text-center text-slate-500">
                                        No transactions found matching your filters.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Transactions;
