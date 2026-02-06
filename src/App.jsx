import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { GlobalProvider } from './context/GlobalContext';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Accounts from './pages/Accounts';
import CategoryAnalysis from './pages/CategoryAnalysis';
import Login from './pages/Login';
import Register from './pages/Register';
import TransactionModal from './components/TransactionModal';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <GlobalProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route path="/" element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }>
              <Route index element={<Dashboard />} />
              <Route path="transactions" element={<Transactions />} />
              <Route path="accounts" element={<Accounts />} />
              <Route path="analysis" element={<CategoryAnalysis />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <TransactionModal />
        </Router>
      </GlobalProvider>
    </AuthProvider>
  );
}

export default App;
