"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { useAuth } from '@/app/hooks/useAuth';
import { apiClient } from '@/app/utils/api';

export default function TablesDropdown() {
    const [open, setOpen] = useState(false);
    const [tables, setTables] = useState([]);
    const [loading, setLoading] = useState(true);

    // Загружаем таблицы при монтировании
    useEffect(() => {
        async function fetchTables() {
            try {
                const res = await fetch("/api/tables");
                const data = await apiClient.get('/tables');
                setTables(data.map((t) => t.name)); // достаем только name
            } catch (err) {
                console.error("Ошибка загрузки таблиц:", err);
            } finally {
                setLoading(false);
            }
        }
        fetchTables();
    }, []);

    return (
        <div className="relative">
            {/* Кнопка меню */}
            <button
                onClick={() => setOpen(!open)}
                className="flex items-center gap-1 px-4 py-2 text-gray-200 hover:text-blue-600 transition"
            >
                Список Таблиц
                <ChevronDown
                    className={`w-4 h-4 transition ${open ? "rotate-180" : ""}`}
                />
            </button>

            {/* Выпадающее меню */}
            {open && (
                <div className="absolute mt-2 w-56 bg-zinc-800 rounded-lg shadow-lg border border-zinc-700 max-h-80 overflow-y-auto z-50">
                    {loading ? (
                        <p className="px-4 py-2 text-gray-400">Загрузка...</p>
                    ) : tables.length > 0 ? (
                        tables.map((table) => (
                            <Link
                                key={table}
                                href={`/tables/${encodeURIComponent(table)}`}
                                className="block px-4 py-2 text-gray-200 hover:bg-blue-600 hover:text-white rounded-md"
                                onClick={() => setOpen(false)}
                            >
                                {table}
                            </Link>
                        ))
                    ) : (
                        <p className="px-4 py-2 text-gray-400">Нет доступных таблиц</p>
                    )}
                </div>
            )}
        </div>
    );
}
