'use client';
import { useState, useEffect } from 'react';
import TableView from '@/app/components/TableView';
import AddColumnForm from '@/app/components/AddColumnForm';
import AddTableForm from '@/app/components/TableForm';
import LoadingSpinner from '../components/LoadingSpinner';
import Link from 'next/link';
import useTableKeyboard from "@/app/hooks/useTableKeyboard";
import { useAuth } from '@/app/hooks/useAuth';
import { apiClient } from '@/app/utils/api'; // Импортируем apiClient

export default function TableManager() {
  const [activeTableIndex, setActiveTableIndex] = useState(0);
  const [tables, setTables] = useState([]);
  const [expandedTable, setExpandedTable] = useState(null);
  const [editMode, setEditMode] = useState(null);
  const [showAddColumn, setShowAddColumn] = useState(null);
  const [showAddTableForm, setShowAddTableForm] = useState(false);
  const [editColumn, setEditColumn] = useState({
    oldName: '',
    newName: '',
    newType: ''
  });
  const [newColumn, setNewColumn] = useState({
    name: '',
    type: 'VARCHAR',
    isNullable: true,
    defaultValue: ''
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const { user, logout } = useAuth();

  const actions = {
    addRow: () => console.log("Добавить таблицу"),
    deleteRow: () => console.log("Удалить таблицу"),
    updateRow: () => console.log("Редактировать таблицу"),
    specialQuery: () => console.log("Спец. запрос"),
    saveResult: () => console.log("Сохранить результат"),
    backupDB: () => console.log("Бэкап БД"),
    exitApp: () => console.log("Выход")
  };

  useTableKeyboard({
    items: tables,
    activeIndex: activeTableIndex,
    setActiveIndex: setActiveTableIndex,
    actions,
    isTableList: true
  });

  const fetchTables = async () => {
    try {
      setIsLoading(true);
      setError(null);

      console.log('🔄 Fetching tables...');
      const data = await apiClient.get('/tables');
      console.log('✅ Tables fetched:', data);

      setTables(data);
    } catch (err) {
      console.error('❌ Ошибка загрузки:', err);
      setError(err.message);
      setTables([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTableAction = async (method, url, body = null) => {
    try {
      console.log(`🔄 Table action: ${method} ${url}`, body);

      let result;
      switch (method) {
        case 'POST':
          result = await apiClient.post(url, body);
          break;
        case 'PUT':
          result = await apiClient.put(url, body);
          break;
        case 'DELETE':
          result = await apiClient.delete(url);
          break;
        default:
          throw new Error(`Unsupported method: ${method}`);
      }

      console.log('✅ Table action successful:', result);
      return result;
    } catch (err) {
      console.error('❌ Table action error:', err);
      setError(err.message);
      throw err;
    }
  };

  // Обработчики действий
  const handleAddTable = async (tableData) => {
    await handleTableAction('POST', '/tables', tableData);
    await fetchTables();
  };

  const handleDeleteTable = async (tableName) => {
    if (!confirm(`Удалить таблицу ${tableName}?`)) return;
    await handleTableAction('DELETE', `/tables/${encodeURIComponent(tableName)}`);
    await fetchTables();
  };

  const handleColumnAction = async (tableName, columnName, method, data = {}) => {
    await handleTableAction(
      method,
      `/tables/${encodeURIComponent(tableName)}/columns/${encodeURIComponent(columnName)}`,
      data
    );
    await fetchTables();
  };

  useEffect(() => {
    if (user) {
      fetchTables();
    }
  }, [user]);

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

  if (isLoading) {
    return (
      <div className="p-4 bg-zinc-900 min-h-screen text-zinc-100 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="p-4 bg-zinc-900 min-h-screen text-zinc-100">
      {/* Добавляем информацию о пользователе */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-white">Управление таблицами</h1>
      </div>

      {/* Показываем кнопку добавления таблицы только для админов */}
      {user.role === 'admin' && (
        <>
          <button
            onClick={() => setShowAddTableForm(!showAddTableForm)}
            className="mb-4 bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
          >
            {showAddTableForm ? 'Скрыть форму' : 'Добавить таблицу'}
          </button>

          {showAddTableForm && (
            <div className="mb-6 p-4 bg-zinc-800 rounded-lg">
              <AddTableForm
                onSubmit={handleAddTable}
                onCancel={() => setShowAddTableForm(false)}
              />
            </div>
          )}
        </>
      )}

      {error && (
        <div className="bg-red-900/50 border border-red-700 p-4 rounded-lg mb-4">
          <div className="flex justify-between items-center">
            <span>{error}</span>
            <button onClick={() => setError(null)} className="text-red-300 hover:text-red-100">
              ×
            </button>
          </div>
        </div>
      )}

      {tables.length === 0 ? (
        <div className="text-zinc-400 p-4 bg-zinc-800 rounded-lg text-center">
          Нет доступных таблиц
          <button
            onClick={fetchTables}
            className="mt-2 block bg-blue-600 text-white px-4 py-1 rounded hover:bg-blue-700 mx-auto"
          >
            Обновить
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {tables.map((table, idx) => (
            <div key={table.name} className={`rounded-xl p-0.5 cursor-pointer ${idx === activeTableIndex ? 'bg-green-600 text-white' : ''}`}>
              <div className="flex justify-between items-center p-4 bg-zinc-700 rounded-xl">
                <Link href={`/tables/${encodeURIComponent(table.name)}`}>
                  <h2 className="font-semibold text-white hover:underline cursor-pointer">{table.name}</h2>
                </Link>
                <div className="space-x-4">
                  <button
                    onClick={() => setExpandedTable(expandedTable === table.name ? null : table.name)}
                    className="text-blue-400 hover:text-blue-300"
                  >
                    {expandedTable === table.name ? 'Скрыть' : 'Показать'}
                  </button>

                  {/* Кнопки для админов */}
                  {user.role === 'admin' && (
                    <>
                      <button
                        onClick={() => setShowAddColumn(showAddColumn === table.name ? null : table.name)}
                        className="text-green-400 hover:text-green-300"
                      >
                        {showAddColumn === table.name ? 'Отмена' : 'Добавить поле'}
                      </button>
                      <button
                        onClick={() => handleDeleteTable(table.name)}
                        className="text-red-400 hover:text-red-300"
                      >
                        Удалить
                      </button>
                    </>
                  )}
                </div>
              </div>

              {expandedTable === table.name && (
                <div className="p-4 bg-zinc-800">
                  <TableView
                    table={table}
                    onEdit={(column) => {
                      setEditMode(column.column);
                      setEditColumn({
                        oldName: column.column,
                        newName: column.column,
                        newType: column.type
                      });
                    }}
                    onDelete={(columnName) =>
                      handleColumnAction(table.name, columnName, 'DELETE')
                    }
                    canEdit={user.role === 'admin'}
                  />

                  {/* Формы только для админов */}
                  {user.role === 'admin' && (
                    <>
                      {showAddColumn === table.name && (
                        <AddColumnForm
                          onSubmit={(data) =>
                            handleColumnAction(table.name, data.name, 'POST', data)
                          }
                          onCancel={() => setShowAddColumn(null)}
                        />
                      )}

                      {editMode && (
                        <div className="mt-4 p-4 bg-zinc-700 rounded-lg">
                          <h3 className="text-white mb-2">Редактирование столбца</h3>
                          <input
                            type="text"
                            value={editColumn.newName}
                            onChange={(e) => setEditColumn({ ...editColumn, newName: e.target.value })}
                            className="bg-zinc-800 text-white p-2 rounded mb-2 w-full"
                            placeholder="Новое имя столбца"
                          />
                          <select
                            value={editColumn.newType}
                            onChange={(e) => setEditColumn({ ...editColumn, newType: e.target.value })}
                            className="bg-zinc-800 text-white p-2 rounded mb-2 w-full"
                          >
                            <option value="VARCHAR">VARCHAR</option>
                            <option value="INTEGER">INTEGER</option>
                            <option value="DATE">DATE</option>
                            <option value="BOOLEAN">BOOLEAN</option>
                            <option value="TEXT">TEXT</option>
                            <option value="SERIAL">SERIAL</option>
                          </select>
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                handleColumnAction(
                                  table.name,
                                  editColumn.oldName,
                                  'PUT',
                                  { newName: editColumn.newName, newType: editColumn.newType }
                                );
                                setEditMode(null);
                              }}
                              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
                            >
                              Сохранить
                            </button>
                            <button
                              onClick={() => setEditMode(null)}
                              className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
                            >
                              Отмена
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}