// src/app/films/page.js
'use client';
import { useState, useEffect } from 'react';

export default function FilmsPage() {
  const [films, setFilms] = useState([]);
  const [genre, setGenre] = useState('');
  const [year, setYear] = useState('');

  // Загрузка всех фильмов при монтировании
  useEffect(() => {
    fetch('/api/films')
      .then(res => res.json())
      .then(data => setFilms(data));
  }, []);

  // Фильтрация фильмов
  const handleFilter = () => {
    fetch(`/api/films/genre?genre=${encodeURIComponent(genre)}&year=${year}`)
      .then(res => res.json())
      .then(data => setFilms(data));
  };

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Фильмы</h1>

      {/* Фильтры */}
      <div className="mb-4 space-x-4">
        <input
          type="text"
          placeholder="Жанр"
          className="p-2 border rounded"
          value={genre}
          onChange={(e) => setGenre(e.target.value)}
        />
        <input
          type="number"
          placeholder="Год выпуска"
          className="p-2 border rounded"
          value={year}
          onChange={(e) => setYear(e.target.value)}
        />
        <button
          onClick={handleFilter}
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          Применить фильтр
        </button>
      </div>

      {/* Таблица фильмов */}
      <div className="bg-zinc-800 rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className='bg-zinc-800'>
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Название</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Год выпуска</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Жанр</th>
            </tr>
          </thead>
          <tbody className="bg-zinc-900 divide-y divide-gray-200">
            {films.map((film) => (
              <tr key={film.id}>
                <td className="text-gray-200 px-4 py-2">{film.название}</td>
                <td className="text-gray-200 px-4 py-2">{film.год_выпуска}</td>
                <td className="text-gray-200 px-4 py-2">{film.жанр}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}