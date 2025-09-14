// src/app/queries/custom/page.js
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function CustomQueriesPage() {
    const [customQueries, setCustomQueries] = useState([]);
    const [selectedQuery, setSelectedQuery] = useState(null);
    const [results, setResults] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [params, setParams] = useState({});
    const [newQuery, setNewQuery] = useState({ name: '', sql: '', description: '', params: [] });

    // Загрузка сохраненных запросов из localStorage
    useEffect(() => {
        const savedQueries = localStorage.getItem('customQueries');
        if (savedQueries) {
            setCustomQueries(JSON.parse(savedQueries));
        }
    }, []);

    const executeQuery = async (sql, params) => {
        setIsLoading(true);
        try {
            const res = await fetch('/api/queries/custom-query', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sql, params }),
            });
            const data = await res.json();
            setResults(data);
        } catch (e) {
            console.error('Ошибка выполнения запроса:', e);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSelectQuery = (query) => {
        setSelectedQuery(query);
        setParams(query.params || {});
        setResults([]);
    };

    const handleSaveNewQuery = () => {
        const newQueries = [...customQueries, newQuery];
        setCustomQueries(newQueries);
        localStorage.setItem('customQueries', JSON.stringify(newQueries));
        setNewQuery({ name: '', sql: '', description: '', params: [] });
    };

    const handleExecuteNewQuery = () => {
        executeQuery(newQuery.sql, params);
    };

    return (
        <div className="p-6 bg-zinc-900 text-white min-h-screen">
            <div className="flex flex-row gap-4">
                <h1 className="text-3xl font-bold mb-6">Сохраненные запросы</h1>
            </div>

            <div className="mb-6">
                <h2 className="text-xl font-semibold mb-4">Добавить новый запрос</h2>
                <div>
                    <label className="block text-sm mb-2">Имя запроса:</label>
                    <input
                        type="text"
                        value={newQuery.name}
                        onChange={(e) => setNewQuery({ ...newQuery, name: e.target.value })}
                        className="w-full p-3 bg-zinc-800 border border-zinc-700 rounded text-white"
                    />
                </div>

                <div className="mt-4">
                    <label className="block text-sm mb-2">Описание запроса:</label>
                    <input
                        type="text"
                        value={newQuery.description}
                        onChange={(e) => setNewQuery({ ...newQuery, description: e.target.value })}
                        className="w-full p-3 bg-zinc-800 border border-zinc-700 rounded text-white"
                    />
                </div>

                <div className="mt-4">
                    <label className="block text-sm mb-2">SQL запрос:</label>
                    <textarea
                        value={newQuery.sql}
                        onChange={(e) => setNewQuery({ ...newQuery, sql: e.target.value })}
                        className="w-full p-3 bg-zinc-800 border border-zinc-700 rounded text-white"
                        rows="4"
                    />
                </div>

                <div className="mt-4">
                    <button
                        onClick={handleSaveNewQuery}
                        className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded text-white"
                    >
                        Сохранить запрос
                    </button>
                </div>

                <div className="mt-4">
                    <button
                        onClick={handleExecuteNewQuery}
                        className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded text-white"
                    >
                        Выполнить запрос
                    </button>
                </div>
            </div>

            {customQueries.length === 0 ? (
                <p>Нет сохраненных запросов.</p>
            ) : (
                <div>
                    <h2 className="text-xl font-semibold mb-4">Выберите запрос:</h2>
                    <select
                        className="mb-4 p-3 border rounded w-full bg-zinc-800 text-white"
                        onChange={(e) => handleSelectQuery(customQueries.find(q => q.name === e.target.value))}
                    >
                        <option value="">Выберите запрос...</option>
                        {customQueries.map((query) => (
                            <option key={query.name} value={query.name}>{query.name}</option>
                        ))}
                    </select>

                    {selectedQuery && (
                        <div className="mb-6">
                            <h2 className="text-xl font-semibold mb-2">{selectedQuery.name}</h2>
                            <p className="text-sm mb-4 text-zinc-400">{selectedQuery.description}</p>

                            {/* Вывод параметров для запроса, если они есть */}
                            {selectedQuery.params?.map((param) => (
                                <div key={param.name} className="mb-4">
                                    <label className="block mb-1">{param.label}</label>
                                    <input
                                        type={param.type}
                                        placeholder={param.placeholder || ''}
                                        min={param.min}
                                        max={param.max}
                                        value={params[param.name] || ''}
                                        onChange={(e) => setParams({ ...params, [param.name]: e.target.value })}
                                        className="w-full p-2 bg-zinc-800 border border-zinc-700 rounded text-white"
                                    />
                                </div>
                            ))}

                            <button
                                onClick={() => executeQuery(selectedQuery.sql, params)}
                                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded text-white disabled:opacity-50"
                                disabled={isLoading}
                            >
                                {isLoading ? 'Выполнение...' : 'Выполнить'}
                            </button>
                        </div>
                    )}
                </div>
            )}

            {results.length > 0 && typeof results[0] === 'object' && (
                <div>
                    <h3 className="text-xl font-semibold mb-2">Результаты:</h3>
                    <div className="overflow-auto max-h-[500px] border border-zinc-700 rounded mb-4">
                        <table className="w-full text-sm border-collapse">
                            <thead className="bg-zinc-800 sticky top-0">
                                <tr>
                                    {Object.keys(results[0]).map((key, idx) => (
                                        <th key={idx} className="border px-2 py-1">{key}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {results.map((row, i) => (
                                    <tr key={i}>
                                        {Object.values(row).map((val, idx) => (
                                            <td key={idx} className="border px-2 py-1">{val}</td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
