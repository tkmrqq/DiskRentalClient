// src/app/rentals/page.js
'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import LoadingSpinner from '../components/LoadingSpinner';

export default function RentalsPage() {
  const [rentals, setRentals] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/rentals?search=${searchTerm}`)
      .then(res => res.json())
      .then(data => {
        setRentals(data);
        setIsLoading(false);
      });
  }, [searchTerm]);

  if (isLoading) {
    return (
      <div className="p-4 bg-zinc-900 min-h-screen text-zinc-100 flex items-center justify-center">
        <LoadingSpinner></LoadingSpinner>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-2xl font-bold">Аренды</h1>
        <Link href="/rentals/new" className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
          Добавить аренду
        </Link>
      </div>

      <input
        type="text"
        placeholder="Поиск по договору..."
        className="mb-4 w-full p-2 border rounded-lg"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-zinc-800">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Договор</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Дата аренды</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Стоимость</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Статус</th>
              <th className="px-6 py-3"></th>
            </tr>
          </thead>
          <tbody className="bg-zinc-900 divide-y divide-zinc-700">
            {rentals.map(rental => (
              <tr key={rental.id}>
                <td className="text-gray-200 px-6 py-4 whitespace-nowrap">{rental.договор}</td>
                <td className="text-gray-200 px-6 py-4">{rental.дата_аренды}</td>
                <td className="text-gray-200 px-6 py-4">{rental.стоимость}</td>
                <td className="text-gray-200 px-6 py-4">{rental.статус}</td>
                <td className="text-gray-200 px-6 py-4 text-right">
                  <Link
                    href={`/rentals/${rental.id}/edit`}
                    className="text-blue-400 hover:text-blue-900 mr-4"
                  >
                    Редактировать
                  </Link>
                  <button
                    className="text-red-400 hover:text-red-900"
                    onClick={() => handleDelete(rental.id)}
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