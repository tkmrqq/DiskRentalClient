// src/app/clients/page.js
'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import LoadingSpinner from '../components/LoadingSpinner';

export default function ClientsPage() {
  const [clients, setClients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/clients?search=${searchTerm}`)
      .then(res => res.json())
      .then(data => {
        setClients(data);
        setIsLoading(false);
      });
  }, [searchTerm]);

  if(isLoading) {
    return (
      <div className='flex justify-center items-center min-h-screen'>
        <LoadingSpinner></LoadingSpinner>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-2xl font-bold">Клиенты</h1>
        <Link href="/clients/new" className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-700">
          Добавить клиента
        </Link>
      </div>

      <input
        type="text"
        placeholder="Поиск по ФИО..."
        className="mb-4 w-full p-2 border rounded-lg"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-zinc-800">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ФИО</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Телефон</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Адрес</th>
              <th className="px-6 py-3"></th>
            </tr>
          </thead>
          <tbody className="bg-zinc-900 divide-y divide-zinc-700">
            {clients.map(client => (
              <tr key={client.id}>
                <td className="text-gray-200 px-6 py-4 whitespace-nowrap">{client.ФИО}</td>
                <td className="text-gray-200 px-6 py-4">{client.номер_телефона}</td>
                <td className="text-gray-200 px-6 py-4">{client.адрес}</td>
                <td className="text-gray-200 px-6 py-4 text-right">
                  <Link 
                    href={`/clients/${client.id}/edit`}
                    className="text-blue-400 hover:text-blue-900 mr-4"
                  >
                    Редактировать
                  </Link>
                  <button 
                    className="text-red-400 hover:text-red-900"
                    onClick={() => handleDelete(client.id)}
                  >
                    Удалить
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}