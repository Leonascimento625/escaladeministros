import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const ForcePasswordChange: React.FC = () => {
  const { user, updateCurrentUserPassword, logout } = useAuth();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!newPassword || !confirmPassword) {
      setError('Por favor, preencha ambos os campos.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }
    if (newPassword.length < 4) {
        setError('A nova senha deve ter pelo menos 4 caracteres.');
        return;
    }
    if (newPassword === '1234') {
        setError('A nova senha não pode ser a senha padrão.');
        return;
    }
    
    updateCurrentUserPassword(newPassword);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-100 dark:bg-slate-900">
      <div className="w-full max-w-md p-8 space-y-8 bg-white dark:bg-slate-800 rounded-lg shadow-lg">
        <div>
            <h2 className="text-center text-3xl font-extrabold text-slate-900 dark:text-white">
                Redefinir Senha
            </h2>
            <p className="mt-2 text-center text-sm text-slate-600 dark:text-slate-400">
                Olá, {user?.name}. Por segurança, você precisa criar uma nova senha.
            </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            <div className="rounded-md shadow-sm -space-y-px">
                <div>
                    <label htmlFor="new-password" className="sr-only">Nova Senha</label>
                    <input
                        id="new-password"
                        name="newPassword"
                        type="password"
                        required
                        className="appearance-none rounded-none relative block w-full px-3 py-2 border border-slate-300 dark:border-slate-700 placeholder-slate-500 text-slate-900 dark:text-white dark:bg-slate-700 rounded-t-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                        placeholder="Nova Senha"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                    />
                </div>
                <div>
                    <label htmlFor="confirm-password" className="sr-only">Confirmar Nova Senha</label>
                    <input
                        id="confirm-password"
                        name="confirmPassword"
                        type="password"
                        required
                        className="appearance-none rounded-none relative block w-full px-3 py-2 border border-slate-300 dark:border-slate-700 placeholder-slate-500 text-slate-900 dark:text-white dark:bg-slate-700 rounded-b-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                        placeholder="Confirmar Nova Senha"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                </div>
            </div>
            {error && <p className="text-sm text-red-500 text-center">{error}</p>}
            <div>
                <button
                type="submit"
                className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                Salvar Nova Senha
                </button>
            </div>
        </form>
        <div className="text-sm text-center">
            <button onClick={logout} className="font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300">
                Sair
            </button>
        </div>
      </div>
    </div>
  );
};

export default ForcePasswordChange;
