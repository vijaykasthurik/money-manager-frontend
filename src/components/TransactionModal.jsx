import React, { useState, useEffect } from 'react';
import { FaTimes, FaPlus, FaMinus } from 'react-icons/fa';
import { useGlobal } from '../context/GlobalContext';
import { motion, AnimatePresence } from 'framer-motion';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";

const TransactionModal = () => {
    const { isModalOpen, closeModal, addTransaction, accounts } = useGlobal();
    const [activeTab, setActiveTab] = useState('expense'); // 'income' or 'expense'

    // Form State
    const [formData, setFormData] = useState({
        title: '',
        amount: '',
        category: '',
        division: 'Personal', // Default
        accountId: '',
        date: new Date(),
        description: ''
    });

    const categories = {
        expense: ['Food', 'Transport', 'Movie', 'Medical', 'Loan', 'Shopping', 'Bills', 'Other'],
        income: ['Salary', 'Freelance', 'Investment', 'Gift', 'Other']
    };

    const handleInput = (name) => (e) => {
        setFormData({ ...formData, [name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await addTransaction({
                ...formData,
                type: activeTab,
                amount: activeTab === 'expense' ? parseFloat(formData.amount) : parseFloat(formData.amount)
            });
            closeModal();
            // Reset form
            setFormData({
                title: '',
                amount: '',
                category: '',
                division: 'Personal',
                accountId: '',
                date: new Date(),
                description: ''
            });
        } catch (err) {
            console.error("Error adding transaction", err);
        }
    };

    if (!isModalOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={closeModal}
                    className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
                />

                <motion.div
                    initial={{ scale: 0.95, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.95, opacity: 0, y: 20 }}
                    className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]"
                >
                    {/* Header */}
                    <div className={`px-6 py-4 border-b border-slate-100 flex justify-between items-center ${activeTab === 'income' ? 'bg-green-50' : 'bg-red-50'
                        }`}>
                        <h2 className={`text-xl font-bold ${activeTab === 'income' ? 'text-green-700' : 'text-red-700'}`}>
                            Add {activeTab === 'income' ? 'Income' : 'Expense'}
                        </h2>
                        <button onClick={closeModal} className="text-slate-400 hover:text-slate-600 transition-colors">
                            <FaTimes size={20} />
                        </button>
                    </div>

                    {/* Tabs */}
                    <div className="flex p-1 bg-slate-100 mx-6 mt-4 rounded-lg">
                        <button
                            onClick={() => setActiveTab('income')}
                            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${activeTab === 'income'
                                    ? 'bg-white text-green-600 shadow-sm'
                                    : 'text-slate-500 hover:text-slate-700'
                                }`}
                        >
                            Income
                        </button>
                        <button
                            onClick={() => setActiveTab('expense')}
                            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${activeTab === 'expense'
                                    ? 'bg-white text-red-600 shadow-sm'
                                    : 'text-slate-500 hover:text-slate-700'
                                }`}
                        >
                            Expense
                        </button>
                    </div>

                    {/* Scrollable Form Content */}
                    <div className="p-6 overflow-y-auto">
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Amount & Title */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="label-text">Amount</label>
                                    <input
                                        type="number"
                                        placeholder="0.00"
                                        className="input-field font-semibold text-lg"
                                        value={formData.amount}
                                        onChange={handleInput('amount')}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="label-text">Title</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Salary, Rent"
                                        className="input-field"
                                        value={formData.title}
                                        onChange={handleInput('title')}
                                        required
                                        maxLength={100}
                                    />
                                </div>
                            </div>

                            {/* Category & Account */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="label-text">Category</label>
                                    <select
                                        className="input-field"
                                        value={formData.category}
                                        onChange={handleInput('category')}
                                        required
                                    >
                                        <option value="" disabled>Select Category</option>
                                        {categories[activeTab].map(cat => (
                                            <option key={cat} value={cat}>{cat}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="label-text">Account</label>
                                    <select
                                        className="input-field"
                                        value={formData.accountId}
                                        onChange={handleInput('accountId')}
                                        required
                                    >
                                        <option value="" disabled>Select Account</option>
                                        {accounts.map(acc => (
                                            <option key={acc._id} value={acc._id}>{acc.name} (₹{acc.balance})</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Division & Date */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="label-text">Division</label>
                                    <div className="flex gap-4 mt-2">
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="radio"
                                                name="division"
                                                value="Personal"
                                                checked={formData.division === 'Personal'}
                                                onChange={handleInput('division')}
                                                className="accent-primary-600"
                                            />
                                            <span className="text-sm text-slate-700">Personal</span>
                                        </label>
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="radio"
                                                name="division"
                                                value="Office"
                                                checked={formData.division === 'Office'}
                                                onChange={handleInput('division')}
                                                className="accent-primary-600"
                                            />
                                            <span className="text-sm text-slate-700">Office</span>
                                        </label>
                                    </div>
                                </div>
                                <div>
                                    <label className="label-text">Date</label>
                                    <DatePicker
                                        selected={formData.date}
                                        onChange={(date) => setFormData({ ...formData, date })}
                                        className="input-field w-full"
                                        dateFormat="dd/MM/yyyy h:mm aa"
                                        showTimeSelect
                                    />
                                </div>
                            </div>

                            {/* Description */}
                            <div>
                                <label className="label-text">Description (Optional)</label>
                                <textarea
                                    className="input-field min-h-[80px]"
                                    placeholder="Add notes..."
                                    value={formData.description}
                                    onChange={handleInput('description')}
                                />
                            </div>

                            <div className="pt-4 flex gap-3">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="flex-1 btn-secondary"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className={`flex-1 btn-primary ${activeTab === 'income' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'
                                        }`}
                                >
                                    {activeTab === 'income' ? <><FaPlus className="inline mr-2" /> Add Income</> : <><FaMinus className="inline mr-2" /> Add Expense</>}
                                </button>
                            </div>
                        </form>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default TransactionModal;
