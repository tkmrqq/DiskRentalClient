// client/pages/settings.js
'use client'
import { useState, useEffect } from 'react';

export default function Settings() {
  const [message, setMessage] = useState('');
  const [tables, setTables] = useState('');
  const [backups, setBackups] = useState([]);
  const [selectedBackup, setSelectedBackup] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Получение списка бэкапов
  const fetchBackups = async () => {
    try {
      const response = await fetch('/api/backup/list');
      const data = await response.json();
      setBackups(data.backups || []);
    } catch (error) {
      console.error('Error fetching backups:', error);
    }
  };

  useEffect(() => {
    fetchBackups();
  }, []);

  const handleFullBackup = async () => {
    if (!confirm('Создать полный бэкап текущей базы данных?')) return;
    
    setIsLoading(true);
    try {
      const response = await fetch('/api/backup/full', {
        method: 'POST'
      });
      const data = await response.json();
      setMessage(data.message || data.error);
      fetchBackups();
    } catch (error) {
      setMessage('Ошибка соединения');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePartialBackup = async () => {
    if (!tables.trim()) {
      setMessage('Укажите таблицы через запятую');
      return;
    }
    
    if (!confirm(`Создать бэкап таблиц: ${tables}?`)) return;
    
    setIsLoading(true);
    try {
      const response = await fetch('/api/backup/partial', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          tables: tables.split(',').map(t => t.trim()).filter(t => t)
        }),
      });
      const data = await response.json();
      setMessage(data.message || data.error);
      fetchBackups();
    } catch (error) {
      setMessage('Ошибка соединения');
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
    try {
      const response = await fetch('/api/backup/restore', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ filename: selectedBackup }),
      });
      const data = await response.json();
      setMessage(data.message || data.error);
    } catch (error) {
      setMessage('Ошибка соединения');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-4 max-w-4xl">
      <h1 className="text-2xl font-bold mb-6">Управление бэкапами базы данных</h1>
      
      {/* Сообщения */}
      {message && (
        <div className={`mb-4 p-3 rounded ${message.includes('Ошибка') ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
          {message}
        </div>
      )}
      
      {/* Полный бэкап */}
      <div className="bg-zinc-900 p-4 rounded-lg shadow mb-6">
        <h2 className="text-xl font-semibold mb-3">Полный бэкап</h2>
        <p className="text-gray-600 mb-4">Создает полную копию всей базы данных</p>
        <button
          onClick={handleFullBackup}
          disabled={isLoading}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded disabled:opacity-50"
        >
          {isLoading ? 'Создание...' : 'Создать полный бэкап'}
        </button>
      </div>
      
      {/* Частичный бэкап */}
      <div className="bg-zinc-900 p-4 rounded-lg shadow mb-6">
        <h2 className="text-xl font-semibold mb-3">Частичный бэкап</h2>
        <p className="text-gray-600 mb-2">Укажите таблицы через запятую (например: users,products,orders)</p>
        <input
          type="text"
          value={tables}
          onChange={(e) => setTables(e.target.value)}
          placeholder="Таблицы для бэкапа"
          className="border p-2 w-full mb-3 rounded"
        />
        <button
          onClick={handlePartialBackup}
          disabled={isLoading || !tables.trim()}
          className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded"
        >
          {isLoading ? 'Создание...' : 'Создать частичный бэкап'}
        </button>
      </div>
      
      {/* Восстановление */}
      <div className="bg-zinc-900 p-4 rounded-lg shadow mb-6">
        <h2 className="text-xl font-semibold mb-3">Восстановление</h2>
        <p className="text-gray-600 mb-2">Выберите файл бэкапа для восстановления</p>
        
        <div className="mb-3">
          <select
            value={selectedBackup}
            onChange={(e) => setSelectedBackup(e.target.value)}
            className="border p-2 w-full rounded"
          >
            <option className='bg-zinc-900' value="">Выберите файл...</option>
            {backups.map((backup) => (
              <option className='bg-zinc-900' key={backup.filename} value={backup.filename}>
                {backup.filename} ({Math.round(backup.size / 1024)} KB, {new Date(backup.created).toLocaleString()})
              </option>
            ))}
          </select>
        </div>
        
        <button
          onClick={handleRestore}
          disabled={isLoading || !selectedBackup}
          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded"
        >
          {isLoading ? 'Восстановление...' : 'Восстановить из бэкапа'}
        </button>
      </div>
    </div>
  );
}