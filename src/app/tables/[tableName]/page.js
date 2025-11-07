'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import DynamicTable from '@/app/components/DynamicTable';
import LoadingSpinner from '@/app/components/LoadingSpinner';
import ModalForm from '@/app/components/ModalForm';
import useTableKeyboard from '@/app/hooks/useTableKeyboard';
import { useAuth } from '@/app/hooks/useAuth'; // Добавляем хук аутентификации
import { apiClient } from '@/app/utils/api'; // Добавляем API клиент

export default function TablePage() {
  const [activeRowIndex, setActiveRowIndex] = useState(0);
  const [tableData, setTableData] = useState({ columns: [], data: [] });
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({});
  const [columns, setColumns] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState(null);

  const params = useParams();
  const { user } = useAuth(); // Получаем информацию о пользователе

  const decodedTableName = params?.tableName ? decodeURIComponent(params.tableName) : null;

  const fetchData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      console.log('🔄 Fetching table data for:', decodedTableName);

      const data = await apiClient.get(`/tables/${encodeURIComponent(decodedTableName)}`);
      console.log('✅ Table data fetched:', data);

      setTableData(data);

      // Инициализация формы и колонок
      if (data.columns.length > 0) {
        const colNames = data.columns.map(col => col.column);
        setColumns(colNames);
        const empty = colNames.reduce((acc, col) => ({ ...acc, [col]: '' }), {});
        setFormData(empty);
      }
    } catch (err) {
      console.error('❌ Ошибка загрузки данных:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (decodedTableName && user) {
      fetchData();
    }
  }, [decodedTableName, user]);

  const handleChange = (key, value) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setError(null);

      const url = `/tables/${encodeURIComponent(decodedTableName)}/rows` +
        (editingId ? `/${editingId}` : '');

      console.log('🔄 Submitting form data:', { url, formData, editingId });

      if (editingId) {
        await apiClient.put(url, formData);
      } else {
        await apiClient.post(url, formData);
      }

      console.log('✅ Form submitted successfully');
      setShowModal(false);
      setEditingId(null);
      await fetchData();
    } catch (err) {
      console.error('❌ Form submission error:', err);
      setError(err.message);
      alert(`Ошибка: ${err.message}`);
    }
  };

  const handleEditRow = (row) => {
    setEditingId(row.id);
    setFormData(row);
    setShowModal(true);
  };

  const handleDeleteRow = async (id) => {
    if (!confirm('Удалить эту запись?')) return;

    try {
      setError(null);
      console.log('🔄 Deleting row:', id);

      await apiClient.delete(`/tables/${encodeURIComponent(decodedTableName)}/rows/${id}`);

      console.log('✅ Row deleted successfully');
      await fetchData();
    } catch (err) {
      console.error('❌ Delete error:', err);
      setError(err.message);
      alert(`Ошибка: ${err.message}`);
    }
  };

  const handleAddNewRow = () => {
    // Проверяем права доступа для добавления записей
    if (user?.role !== 'admin') {
      alert('Только администраторы могут добавлять записи');
      return;
    }

    setEditingId(null);
    const empty = columns.reduce((acc, col) => ({ ...acc, [col]: '' }), {});
    setFormData(empty);
    setShowModal(true);
  };

  const handleExportToExcel = () => {
    const ws = XLSX.utils.json_to_sheet(tableData.data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, decodedTableName);
    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    saveAs(new Blob([wbout], { type: 'application/octet-stream' }), `${decodedTableName}.xlsx`);
  };

  const actions = {
    addRow: handleAddNewRow,
    deleteRow: () => {
      if (user?.role !== 'admin') {
        alert('Только администраторы могут удалять записи');
        return;
      }
      handleDeleteRow(tableData.data[activeRowIndex]?.id);
    },
    updateRow: (row) => {
      if (user?.role !== 'admin') {
        alert('Только администраторы могут редактировать записи');
        return;
      }
      handleEditRow(row);
    },
    specialQuery: () => console.log("Спец. запрос"),
    saveResult: () => console.log("Сохранить результат"),
    backupDB: () => console.log("Бэкап БД"),
    exitApp: () => console.log("Выход"),
  };

  useTableKeyboard({
    items: tableData.data,
    activeIndex: activeRowIndex,
    setActiveIndex: setActiveRowIndex,
    actions,
    isTableList: false
  });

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
      <div className="p-4 min-h-screen text-zinc-100 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="p-6 bg-zinc-900 min-h-screen text-zinc-100">
      {/* Добавляем информацию о пользователе */}
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-2xl font-bold capitalize text-white">
          {decodedTableName.replace(/_/g, ' ')}
        </h1>
        <div className='flex gap-4'>
          <button
            onClick={handleExportToExcel}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Экспорт в Excel
          </button>

          {/* Кнопка добавления только для админов */}
          {user.role === 'admin' && (
            <button
              onClick={handleAddNewRow}
              className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors"
            >
              Добавить запись
            </button>
          )}
        </div>
      </div>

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

      <DynamicTable
        columns={columns}
        data={tableData.data}
        tableName={decodedTableName}
        onEditRow={user.role === 'admin' ? handleEditRow : undefined} // Только для админов
        onDeleteRow={user.role === 'admin' ? handleDeleteRow : undefined} // Только для админов
        activeRowIndex={activeRowIndex}
        canEdit={user.role === 'admin'} // Передаем права доступа
      />

      {showModal && (
        <ModalForm
          columns={columns}
          formData={formData}
          onChange={handleChange}
          onSubmit={handleSubmit}
          onCancel={() => setShowModal(false)}
          isEditing={editingId !== null}
        />
      )}
    </div>
  );
}