
import React from 'react';
import { useStore } from '../context/StoreContext';
import { User, UserRole } from '../types';
import { useNotification } from '../context/NotificationContext';

const UserManagement: React.FC = () => {
  const { users, updateUserRole, updateUserPassword } = useStore();
  const { addNotification } = useNotification();


  const handleRoleChange = (userId: number, newRole: UserRole) => {
    updateUserRole(userId, newRole);
  };

  const handleResetPassword = (user: User) => {
    if (window.confirm('Tem certeza de que deseja redefinir a senha deste usuário?')) {
        updateUserPassword(user.id, '1234');
        addNotification(`A senha de ${user.name} foi redefinida.`);
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white dark:bg-slate-800 p-6 rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold mb-6">Gerenciamento de Usuários</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
          <thead className="bg-slate-50 dark:bg-slate-700">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Nome</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Email</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Função</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Ações</th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-slate-800 divide-y divide-slate-200 dark:divide-slate-700">
            {users.map(user => (
              <tr key={user.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-white">{user.name}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{user.email}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{user.role}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  {user.role === UserRole.ADMIN ? (
                    <button 
                      onClick={() => handleRoleChange(user.id, UserRole.MINISTER)} 
                      className="text-yellow-600 hover:text-yellow-900 dark:text-yellow-400 dark:hover:text-yellow-200"
                      // Prevent demoting the last admin or oneself, simple logic for demo
                      disabled={users.filter(u => u.role === UserRole.ADMIN).length <= 1}
                    >
                      Rebaixar para Ministro
                    </button>
                  ) : (
                    <button 
                      onClick={() => handleRoleChange(user.id, UserRole.ADMIN)} 
                      className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-200"
                    >
                      Promover para Admin
                    </button>
                  )}
                   <button 
                    onClick={() => handleResetPassword(user)}
                    className="ml-4 text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-200"
                  >
                    Redefinir Senha
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserManagement;
