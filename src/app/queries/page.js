// src/app/queries/page.js
'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import * as XLSX from 'xlsx';

const predefinedQueries = [
    {
        id: 1,
        name: 'Клиенты с ФИО содержащим подстроку',
        description: 'Находит клиентов, у которых в ФИО содержится указанная подстрока',
        endpoint: '/api/queries/clients-with-name',
        params: [
            {
                name: 'search',
                type: 'text',
                label: 'Подстрока в ФИО',
                placeholder: 'Например: "ов" или "Во"'
            }
        ]
    },
    {
        id: 2,
        name: 'Фильмы по жанру и году',
        description: 'Находит фильмы указанного жанра, выпущенные до указанного года',
        endpoint: '/api/queries/films-by-genre-year',
        params: [
            {
                name: 'genre',
                type: 'text',
                label: 'Жанр',
                placeholder: 'Например: "Драма"'
            },
            {
                name: 'year',
                type: 'number',
                label: 'Год выпуска (меньше чем)',
                placeholder: 'Например: 2000'
            }
        ]
    },
    {
        id: 3,
        name: 'Свободные диски',
        description: 'Показывает все диски, доступные для аренды',
        endpoint: '/api/queries/available-discs',
        params: []
    },
    {
        id: 4,
        name: 'Отзывы с определенным рейтингом',
        description: 'Находит отзывы с указанным рейтингом',
        endpoint: '/api/queries/reviews-by-rating',
        params: [
            {
                name: 'rating',
                type: 'number',
                label: 'Рейтинг',
                placeholder: 'От 1 до 5',
                min: 1,
                max: 5
            }
        ]
    },
    {
        id: 5,
        name: 'Актеры в диапазоне ID',
        description: 'Находит фильмы с актерами, чьи ID в указанном диапазоне',
        endpoint: '/api/queries/actors-in-range',
        params: [
            {
                name: 'from',
                type: 'number',
                label: 'От ID',
                placeholder: 'Начальный ID'
            },
            {
                name: 'to',
                type: 'number',
                label: 'До ID',
                placeholder: 'Конечный ID'
            }
        ]
    },
    {
        id: 6,
        name: 'Аренды по стоимости',
        description: 'Находит аренды в указанном диапазоне стоимости',
        endpoint: '/api/queries/rentals-by-cost',
        params: [
            {
                name: 'from',
                type: 'number',
                label: 'От стоимости',
                placeholder: 'Минимальная сумма'
            },
            {
                name: 'to',
                type: 'number',
                label: 'До стоимости',
                placeholder: 'Максимальная сумма'
            }
        ]
    },
    {
        id: 7,
        name: 'Аренды по дате',
        description: 'Находит аренды за указанный период',
        endpoint: '/api/queries/rentals-by-date',
        params: [
            {
                name: 'from',
                type: 'date',
                label: 'Начальная дата'
            },
            {
                name: 'to',
                type: 'date',
                label: 'Конечная дата'
            }
        ]
    },
    {
        id: 8,
        name: 'Сотрудники по email',
        description: 'Находит сотрудников, чьи email начинаются с указанной строки',
        endpoint: '/api/queries/employees-by-email',
        params: [
            {
                name: 'prefix',
                type: 'text',
                label: 'Начало email',
                placeholder: 'Например: "e" или "admin"'
            }
        ]
    },
    {
        id: 9,
        name: 'Топ фильмов по рейтингу',
        description: 'Показывает лучшие фильмы по рейтингу',
        endpoint: '/api/queries/top-rated-films',
        params: [
            {
                name: 'limit',
                type: 'number',
                label: 'Количество фильмов',
                placeholder: 'Например: 10',
                defaultValue: 10
            }
        ]
    },
    {
        id: 10,
        name: 'Сотрудники с количеством аренд',
        description: 'Находит сотрудников с количеством аренд больше указанного',
        endpoint: '/api/queries/top-employees',
        params: [
            {
                name: 'min_rentals',
                type: 'number',
                label: 'Минимальное количество аренд',
                placeholder: 'Например: 100',
                defaultValue: 100
            }
        ]
    },
    {
        id: 11,
        name: 'Последние аренды',
        description: 'Показывает последние аренды',
        endpoint: '/api/queries/last-rentals',
        params: [
            {
                name: 'limit',
                type: 'number',
                label: 'Количество записей',
                placeholder: 'Например: 10',
                defaultValue: 10
            }
        ]
    },
    {
        id: 12,
        name: 'Клиенты по шаблону ФИО',
        description: 'Находит клиентов по шаблону ФИО (например, А%С%)',
        endpoint: '/api/queries/clients-by-pattern',
        params: [
            {
                name: 'pattern',
                type: 'text',
                label: 'Шаблон поиска',
                placeholder: 'Например: "А%С%"'
            }
        ]
    },
    {
        id: 13,
        name: 'Отзывы без рейтинга',
        description: 'Показывает отзывы, у которых не указан рейтинг',
        endpoint: '/api/queries/reviews-without-rating',
        params: []
    },
    {
        id: 14,
        name: 'Общая сумма аренд',
        description: 'Сумма всех аренд',
        endpoint: '/api/queries/rentals-total-sum',
        params: []
    },
    {
        id: 15,
        name: 'Средняя стоимость аренды',
        description: 'Средняя стоимость аренды',
        endpoint: '/api/queries/rentals-average-cost',
        params: []
    },
    {
        id: 16,
        name: 'Количество клиентов',
        description: 'Общее количество клиентов',
        endpoint: '/api/queries/clients-count',
        params: []
    },
    {
        id: 17,
        name: 'Максимальная стоимость аренды',
        description: 'Самая дорогая аренда',
        endpoint: '/api/queries/rentals-max-cost',
        params: []
    },
    {
        id: 18,
        name: 'Минимальная стоимость аренды',
        description: 'Самая дешевая аренда',
        endpoint: '/api/queries/rentals-min-cost',
        params: []
    },
    {
        id: 19,
        name: 'Клиенты с отзывами',
        description: 'Клиенты, которые оставляли отзывы',
        endpoint: '/api/queries/clients-with-reviews',
        params: []
    },
    {
        id: 20,
        name: 'Клиенты в диапазоне ID',
        description: 'Клиенты с ID между 10 и 20',
        endpoint: '/api/queries/clients-in-range',
        params: [
            {
                name: 'from',
                type: 'number',
                label: 'От ID',
                defaultValue: 10
            },
            {
                name: 'to',
                type: 'number',
                label: 'До ID',
                defaultValue: 20
            }
        ]
    },
    {
        id: 21,
        name: 'Завершенные аренды',
        description: 'Клиенты с завершенными арендами',
        endpoint: '/api/queries/completed-rentals',
        params: []
    },
    {
        id: 22,
        name: 'Клиенты по ID',
        description: 'Находит клиентов по списку ID',
        endpoint: '/api/queries/clients-by-ids',
        params: [
            {
                name: 'ids',
                type: 'text',
                label: 'ID через запятую',
                placeholder: 'Например: 1, 10, 20'
            }
        ]
    },
    {
        id: 23,
        name: 'Медианная стоимость аренды',
        description: 'Медианное значение стоимости аренд',
        endpoint: '/api/queries/rentals-median-cost',
        params: []
    },
    {
        id: 24,
        name: 'Аренды с суммой > 2000',
        description: 'Аренды с общей суммой больше 2000',
        endpoint: '/api/queries/high-value-rentals',
        params: []
    },
    {
        id: 25,
        name: 'Средний рейтинг по жанрам',
        description: 'Средний рейтинг фильмов по жанрам',
        endpoint: '/api/queries/genres-avg-rating',
        params: []
    },
    {
        id: 26,
        name: 'Объединение клиентов и сотрудников',
        description: 'Список всех людей (клиенты + сотрудники)',
        endpoint: '/api/queries/all-people',
        params: []
    }
];

export default function QueriesPage() {
    const [selectedQuery, setSelectedQuery] = useState(null);
    const [params, setParams] = useState({});
    const [results, setResults] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [customQueries, setCustomQueries] = useState([]);

    // Загрузка сохраненных запросов из localStorage при монтировании компонента
    useEffect(() => {
        const savedQueries = localStorage.getItem('customQueries');
        if (savedQueries) {
            setCustomQueries(JSON.parse(savedQueries));
        }
    }, []);

    // Сохранение кастомных запросов в localStorage
    const saveCustomQueriesToLocalStorage = (queries) => {
        localStorage.setItem('customQueries', JSON.stringify(queries));
    };

    const handleSaveCustomQuery = (query) => {
        const newCustomQueries = [...customQueries, query];
        setCustomQueries(newCustomQueries);
        saveCustomQueriesToLocalStorage(newCustomQueries);
    };

    const handleChange = (e, paramName) => {
        setParams(prev => ({ ...prev, [paramName]: e.target.value }));
    };

    const executeQuery = async () => {
        if (!selectedQuery) return;
        setIsLoading(true);
        try {
            const url = new URL(selectedQuery.endpoint, window.location.origin);
            Object.entries(params).forEach(([key, val]) => url.searchParams.set(key, val));

            const res = await fetch(url);
            const data = await res.json();
            setResults(data);
        } catch (e) {
            console.error('Ошибка выполнения запроса:', e);
        } finally {
            setIsLoading(false);
        }
    };

    const exportExcel = () => {
        if (!results.length) return;
        const ws = XLSX.utils.json_to_sheet(results);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Results');
        XLSX.writeFile(wb, 'results.xlsx');
    };

    const handleSelectCustomQuery = (query) => {
        setSelectedQuery(query);
        setParams(query?.params?.reduce((acc, p) => {
            acc[p.name] = p.defaultValue || '';
            return acc;
        }, {}) || {});
        setResults([]);
    };

    return (
        <div className="p-6 bg-zinc-900 text-white min-h-screen">
            <div className='flex flex-row gap-4'>
                <h1 className="text-3xl font-bold mb-6">Предопределенные запросы</h1>
                <Link href={"/queries/custom"}>
                    <button className='px-4 py-2 bg-yellow-600 hover:bg-yellow-700 rounded text-white disabled:opacity-50'>Custom Query</button>
                </Link>
            </div>
            <select
                className="mb-4 p-3 border rounded w-full bg-zinc-800 text-white"
                onChange={(e) => {
                    const query = predefinedQueries.find(q => q.id === +e.target.value);
                    setSelectedQuery(query);
                    setParams(query?.params?.reduce((acc, p) => {
                        acc[p.name] = p.defaultValue || '';
                        return acc;
                    }, {}) || {});
                    setResults([]);
                }}
            >
                <option value="">Выберите запрос...</option>
                {predefinedQueries.map(q => (
                    <option key={q.id} value={q.id}>{q.name}</option>
                ))}
            </select>

            {selectedQuery && (
                <div className="mb-6">
                    <h2 className="text-xl font-semibold mb-2">{selectedQuery.name}</h2>
                    <p className="text-sm mb-4 text-zinc-400">{selectedQuery.description}</p>
                    {selectedQuery.params.map(param => (
                        <div key={param.name} className="mb-4">
                            <label className="block mb-1">{param.label}</label>
                            <input
                                type={param.type}
                                placeholder={param.placeholder || ''}
                                min={param.min}
                                max={param.max}
                                value={params[param.name] || ''}
                                onChange={(e) => handleChange(e, param.name)}
                                className="w-full p-2 bg-zinc-800 border border-zinc-700 rounded text-white"
                            />
                        </div>
                    ))}
                    <button
                        onClick={executeQuery}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded text-white disabled:opacity-50"
                        disabled={isLoading}
                    >
                        {isLoading ? 'Выполнение...' : 'Выполнить'}
                    </button>
                </div>
            )}

            {results.length > 0 && typeof results[0] === 'object' ? (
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
                    <button
                        onClick={exportExcel}
                        className="mt-4 px-4 py-2 bg-green-600 hover:bg-green-700 rounded text-white"
                    >
                        Экспортировать в Excel
                    </button>
                </div>
            ) : null}
        </div>
    );
}