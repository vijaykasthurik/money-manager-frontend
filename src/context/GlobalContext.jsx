import React, { createContext, useContext, useState } from 'react';
import api from '../api/axios';

const GlobalContext = createContext();

export const GlobalProvider = ({ children }) => {
    const [transactions, setTransactions] = useState([]);
    const [accounts, setAccounts] = useState([]);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Transactions Actions
    const getTransactions = async () => {
        try {
            const res = await api.get('/transactions');
            setTransactions(res.data.data);
        } catch (err) {
            setError(err.response?.data?.error || 'Server Error');
        } finally {
            setLoading(false);
        }
    };

    const addTransaction = async (transaction) => {
        const res = await api.post('/transactions', transaction);
        setTransactions([...transactions, res.data.data]);
        // Also refresh accounts as balance changes
        getAccounts();
    };

    const deleteTransaction = async (id) => {
        try {
            await api.delete(`/transactions/${id}`);
            setTransactions(transactions.filter((t) => t._id !== id));
            getAccounts(); // Refresh balance
        } catch (err) {
            setError(err.response?.data?.error);
        }
    };

    const updateTransaction = async (id, updatedData) => {
        try {
            const res = await api.put(`/transactions/${id}`, updatedData);
            setTransactions(transactions.map(t => t._id === id ? res.data.data : t));
            getAccounts();
        } catch (err) {
            setError(err.response?.data?.error);
        }
    };

    // Accounts Actions
    const getAccounts = async () => {
        try {
            const res = await api.get('/accounts');
            setAccounts(res.data.data);
        } catch (err) {
            setError(err.response?.data?.error || 'Server Error');
        }
    };

    const addAccount = async (account) => {
        try {
            const res = await api.post('/accounts', account);
            setAccounts([...accounts, res.data.data]);
        } catch (err) {
            setError(err.response?.data?.error);
        }
    };

    // Modal Controls
    const openModal = () => setIsModalOpen(true);
    const closeModal = () => setIsModalOpen(false);

    return (
        <GlobalContext.Provider value={{
            transactions,
            accounts,
            error,
            loading,
            isModalOpen,
            getTransactions,
            addTransaction,
            deleteTransaction,
            updateTransaction,
            getAccounts,
            addAccount,
            openModal,
            closeModal
        }}>
            {children}
        </GlobalContext.Provider>
    );
};

export const useGlobal = () => {
    return useContext(GlobalContext);
};
