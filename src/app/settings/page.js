// client/pages/settings.js
'use client'
import { useState, useEffect } from 'react';
import { useAuth } from '@/app/hooks/useAuth';
import { apiClient } from '@/app/utils/api';
import LoadingSpinner from '@/app/components/LoadingSpinner';

export default function Settings() {
  const [message, setMessage] = useState('');
  const [tables, setTables] = useState('');
  const [backups, setBackups] = useState([]);
  const [selectedBackup, setSelectedBackup] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { user, logout } = useAuth();

  // Получение списка бэкапов
  const fetchBackups = async () => {
    try {
      console.log('🔄 Fetching backups...');
      const data = await apiClient.get('/backup/list');
      console.log('✅ Backups fetched:', data);
      setBackups(data.backups || []);
    } catch (error) {
      console.error('❌ Error fetching backups:', error);
      setMessage('Ошибка загрузки списка бэкапов');
    }
  };

  useEffect(() => {
    if (user) {
      // Проверяем права доступа - только админы могут управлять бэкапами
      if (user.role !== 'admin') {
        setMessage('Доступ запрещен. Только администраторы могут управлять бэкапами.');
        return;
      }
      fetchBackups();
    }
  }, [user]);

  const handleFullBackup = async () => {
    if (!confirm('Создать полный бэкап текущей базы данных?')) return;

    setIsLoading(true);
    setMessage('');
    try {
      console.log('🔄 Creating full backup...');
      const data = await apiClient.post('/backup/full');
      console.log('✅ Full backup created:', data);
      setMessage(data.message || 'Бэкап успешно создан');
      fetchBackups();
    } catch (error) {
      console.error('❌ Full backup error:', error);
      setMessage(error.message || 'Ошибка создания бэкапа');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePartialBackup = async () => {
    if (!tables.trim()) {
      setMessage('Укажите таблицы через запятую');
      return;
    }

    const tableList = tables.split(',').map(t => t.trim()).filter(t => t);

    if (!confirm(`Создать бэкап таблиц: ${tableList.join(', ')}?`)) return;

    setIsLoading(true);
    setMessage('');
    try {
      console.log('🔄 Creating partial backup for tables:', tableList);
      const data = await apiClient.post('/backup/partial', {
        tables: tableList
      });
      console.log('✅ Partial backup created:', data);
      setMessage(data.message || 'Частичный бэкап успешно создан');
      fetchBackups();
    } catch (error) {
      console.error('❌ Partial backup error:', error);
      setMessage(error.message || 'Ошибка создания частичного бэкапа');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRestore = async () => {
    if (!selectedBackup) {
      setMessage('Выберите файл бэкапа');
      return;
    }

    if (!confirm(`Восстановить базу из бэкапа ${selectedBackup}? Текущие данные будут перезаписаны!`)) return;

    setIsLoading(true);
    setMessage('');
    try {
      console.log('🔄 Restoring from backup:', selectedBackup);
      const data = await apiClient.post('/backup/restore', {
        filename: selectedBackup
      });
      console.log('✅ Backup restored:', data);
      setMessage(data.message || 'База успешно восстановлена из бэкапа');
    } catch (error) {
      console.error('❌ Restore error:', error);
      setMessage(error.message || 'Ошибка восстановления из бэкапа');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteBackup = async (filename) => {
    if (!confirm(`Удалить бэкап ${filename}?`)) return;

    try {
      console.log('🔄 Deleting backup:', filename);
      const data = await apiClient.delete(`/backup/${encodeURIComponent(filename)}`);
      console.log('✅ Backup deleted:', data);
      setMessage(data.message || 'Бэкап успешно удален');
      fetchBackups();
    } catch (error) {
      console.error('❌ Delete backup error:', error);
      setMessage(error.message || 'Ошибка удаления бэкапа');
    }
  };

  // Показываем загрузку если проверяется аутентификация
  if (!user) {
    return (
      <div className="p-4 bg-zinc-900 min-h-screen text-zinc-100 flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner />
          <p className="mt-4">Проверка авторизации...</p>
        </div>
      </div>
    );
  }

  // Проверяем права доступа
  if (user.role !== 'admin') {
    return (
      <div className="p-4 bg-zinc-900 min-h-screen text-zinc-100">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-white">Управление бэкапами</h1>
        </div>

        <div className="bg-red-900/50 border border-red-700 p-6 rounded-lg text-center">
          <h2 className="text-xl font-bold text-red-300 mb-4">Доступ запрещен</h2>
          <p className="text-red-200">
            Только администраторы могут управлять бэкапами базы данных.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 bg-zinc-900 min-h-screen text-zinc-100">
      {/* Заголовок с информацией о пользователе */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-white">Управление бэкапами базы данных</h1>
      </div>

      {/* Сообщения */}
      {message && (
        <div className={`mb-6 p-4 rounded-lg border ${message.includes('Ошибка') || message.includes('запрещен')
          ? 'bg-red-900/50 border-red-700 text-red-200'
          : 'bg-green-900/50 border-green-700 text-green-200'
          }`}>
          <div className="flex justify-between items-center">
            <span>{message}</span>
            <button
              onClick={() => setMessage('')}
              className="text-red-300 hover:text-red-100 text-lg"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Полный бэкап */}
      <div className="bg-zinc-800 p-6 rounded-lg shadow mb-6">
        <h2 className="text-xl font-semibold mb-3 text-white">Полный бэкап</h2>
        <p className="text-zinc-400 mb-4">Создает полную копию всей базы данных</p>
        <button
          onClick={handleFullBackup}
          disabled={isLoading}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? 'Создание...' : 'Создать полный бэкап'}
        </button>
      </div>

      {/* Частичный бэкап */}
      <div className="bg-zinc-800 p-6 rounded-lg shadow mb-6">
        <h2 className="text-xl font-semibold mb-3 text-white">Частичный бэкап</h2>
        <p className="text-zinc-400 mb-2">Укажите таблицы через запятую (например: users,products,orders)</p>
        <input
          type="text"
          value={tables}
          onChange={(e) => setTables(e.target.value)}
          placeholder="Таблицы для бэкапа"
          className="bg-zinc-700 border border-zinc-600 text-white p-3 w-full mb-4 rounded-lg focus:outline-none focus:border-blue-500"
        />
        <button
          onClick={handlePartialBackup}
          disabled={isLoading || !tables.trim()}
          className="bg-yellow-600 hover:bg-yellow-700 text-white px-6 py-3 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? 'Создание...' : 'Создать частичный бэкап'}
        </button>
      </div>

      {/* Восстановление */}
      <div className="bg-zinc-800 p-6 rounded-lg shadow mb-6">
        <h2 className="text-xl font-semibold mb-3 text-white">Восстановление</h2>
        <p className="text-zinc-400 mb-4">Выберите файл бэкапа для восстановления</p>

        <div className="mb-4">
          <select
            value={selectedBackup}
            onChange={(e) => setSelectedBackup(e.target.value)}
            className="bg-zinc-700 border border-zinc-600 text-white p-3 w-full rounded-lg focus:outline-none focus:border-blue-500"
          >
            <option value="">Выберите файл...</option>
            {backups.map((backup) => (
              <option key={backup.filename} value={backup.filename}>
                {backup.filename} ({Math.round(backup.size / 1024)} KB, {new Date(backup.created).toLocaleString()})
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={handleRestore}
          disabled={isLoading || !selectedBackup}
          className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors mr-4"
        >
          {isLoading ? 'Восстановление...' : 'Восстановить из бэкапа'}
        </button>
      </div>

      {/* Список бэкапов */}
      <div className="bg-zinc-800 p-6 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4 text-white">Доступные бэкапы</h2>

        {backups.length === 0 ? (
          <p className="text-zinc-400 text-center py-4">Бэкапы не найдены</p>
        ) : (
          <div className="space-y-3">
            {backups.map((backup) => (
              <div
                key={backup.filename}
                className="flex justify-between items-center p-4 bg-zinc-700 rounded-lg hover:bg-zinc-600 transition-colors"
              >
                <div className="flex-1">
                  <div className="font-medium text-white">{backup.filename}</div>
                  <div className="text-sm text-zinc-400">
                    Размер: {Math.round(backup.size / 1024)} KB |
                    Создан: {new Date(backup.created).toLocaleString()}
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteBackup(backup.filename)}
                  className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm ml-4"
                  title="Удалить бэкап"
                >
                  Удалить
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="mt-4 text-center">
          <button
            onClick={fetchBackups}
            className="bg-zinc-600 hover:bg-zinc-700 text-white px-4 py-2 rounded text-sm"
          >
            Обновить список
          </button>
        </div>
      </div>
    </div>
  );
}