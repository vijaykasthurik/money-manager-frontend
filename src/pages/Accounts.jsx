import React, { useState, useEffect } from 'react';
import { useGlobal } from '../context/GlobalContext';
import { FaWallet, FaExchangeAlt, FaCreditCard, FaMoneyBillWave, FaPlus, FaTimes } from 'react-icons/fa';
import api from '../api/axios';
import { motion, AnimatePresence } from 'framer-motion';

const Accounts = () => {
    const { accounts, getAccounts, getTransactions, addAccount } = useGlobal();
    const [isTransferring, setIsTransferring] = useState(false);
    const [isAddingAccount, setIsAddingAccount] = useState(false);

    // Transfer Form State
    const [transferData, setTransferData] = useState({
        fromAccountId: '',
        toAccountId: '',
        amount: '',
        description: '',
        date: new Date()
    });

    // Add Account Form State
    const [newAccountData, setNewAccountData] = useState({
        name: '',
        balance: '',
        type: 'Bank' // Default
    });

    const [message, setMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        getAccounts();
    }, []);

    const handleInput = (e) => {
        setTransferData({ ...transferData, [e.target.name]: e.target.value });
    };

    const handleAccountInput = (e) => {
        setNewAccountData({ ...newAccountData, [e.target.name]: e.target.value });
    };

    const handleCreateAccount = async (e) => {
        e.preventDefault();
        try {
            await addAccount({
                ...newAccountData,
                balance: parseFloat(newAccountData.balance)
            });
            setIsAddingAccount(false);
            setNewAccountData({ name: '', balance: '', type: 'Bank' });
        } catch (err) {
            console.error("Error creating account");
        }
    };

    const handleTransfer = async (e) => {
        e.preventDefault();
        setMessage({ type: '', text: '' });

        if (transferData.fromAccountId === transferData.toAccountId) {
            setMessage({ type: 'error', text: 'Cannot transfer to the same account' });
            return;
        }

        try {
            await api.post('/accounts/transfer', transferData);
            setMessage({ type: 'success', text: 'Transfer successful!' });

            // Refresh data
            getAccounts();
            getTransactions();

            // Reset form
            setTransferData({
                fromAccountId: '',
                toAccountId: '',
                amount: '',
                description: '',
                date: new Date()
            });
            setTimeout(() => setIsTransferring(false), 2000);
        } catch (err) {
            setMessage({ type: 'error', text: err.response?.data?.error || 'Transfer failed' });
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Accounts</h1>
                    <p className="text-slate-500 text-sm">Manage your balances and transfers</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setIsAddingAccount(true)}
                        className="btn-primary flex items-center gap-2"
                    >
                        <FaPlus /> Add Account
                    </button>
                    <button
                        onClick={() => setIsTransferring(!isTransferring)}
                        className="btn-secondary flex items-center gap-2"
                    >
                        <FaExchangeAlt /> {isTransferring ? 'Cancel Transfer' : 'Transfer Money'}
                    </button>
                </div>
            </div>

            {/* Add Account Modal */}
            <AnimatePresence>
                {isAddingAccount && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsAddingAccount(false)}
                            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="relative bg-white rounded-xl shadow-xl p-6 w-full max-w-md"
                        >
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-bold text-slate-900">Add New Account</h3>
                                <button onClick={() => setIsAddingAccount(false)} className="text-slate-400 hover:text-slate-600">
                                    <FaTimes />
                                </button>
                            </div>
                            <form onSubmit={handleCreateAccount} className="space-y-4">
                                <div>
                                    <label className="label-text">Account Name</label>
                                    <input
                                        type="text"
                                        name="name"
                                        placeholder="e.g. HDFC Savings"
                                        className="input-field"
                                        value={newAccountData.name}
                                        onChange={handleAccountInput}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="label-text">Initial Balance</label>
                                    <input
                                        type="number"
                                        name="balance"
                                        placeholder="0.00"
                                        className="input-field"
                                        value={newAccountData.balance}
                                        onChange={handleAccountInput}
                                        required
                                    />
                                </div>
                                <button type="submit" className="btn-primary w-full">Create Account</button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Transfer Service Section */}
            <AnimatePresence>
                {isTransferring && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="card p-6 bg-slate-50 border-primary-100 mb-6">
                            <h3 className="text-lg font-bold text-slate-900 mb-4">Transfer Money</h3>

                            {message.text && (
                                <div className={`p-3 rounded-lg mb-4 text-sm font-medium ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                    }`}>
                                    {message.text}
                                </div>
                            )}

                            <form onSubmit={handleTransfer} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                                <div>
                                    <label className="label-text">From Account</label>
                                    <select
                                        name="fromAccountId"
                                        className="input-field"
                                        value={transferData.fromAccountId}
                                        onChange={handleInput}
                                        required
                                    >
                                        <option value="">Select Account</option>
                                        {accounts.map(acc => (
                                            <option key={acc._id} value={acc._id}>{acc.name} (₹{acc.balance})</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="label-text">To Account</label>
                                    <select
                                        name="toAccountId"
                                        className="input-field"
                                        value={transferData.toAccountId}
                                        onChange={handleInput}
                                        required
                                    >
                                        <option value="">Select Account</option>
                                        {accounts.map(acc => (
                                            <option key={acc._id} value={acc._id}>{acc.name} (₹{acc.balance})</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="label-text">Amount</label>
                                    <input
                                        type="number"
                                        name="amount"
                                        placeholder="0.00"
                                        className="input-field"
                                        value={transferData.amount}
                                        onChange={handleInput}
                                        required
                                        min="1"
                                    />
                                </div>
                                <button type="submit" className="btn-primary h-[42px] mt-6 md:mt-0">
                                    Confirm Transfer
                                </button>
                            </form>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Accounts Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {accounts.map((acc, index) => (
                    <motion.div
                        key={acc._id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="card p-6 hover:border-primary-200 group"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 rounded-xl bg-slate-100 text-primary-600 flex items-center justify-center text-xl group-hover:bg-primary-50 transition-colors">
                                <FaWallet />
                            </div>
                            <span className="badge badge-neutral">Active</span>
                        </div>
                        <h3 className="text-lg font-semibold text-slate-700">{acc.name}</h3>
                        <p className="text-3xl font-bold text-slate-900 mt-2">₹{acc.balance.toLocaleString()}</p>
                        <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between text-sm text-slate-400">
                            <span>Last updated</span>
                            <span>Today</span>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

export default Accounts;
