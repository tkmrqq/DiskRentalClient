'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import DynamicTable from '@/app/components/DynamicTable';
import LoadingSpinner from '@/app/components/LoadingSpinner';
import ModalForm from '@/app/components/ModalForm';
import useTableKeyboard from '@/app/hooks/useTableKeyboard';

export default function TablePage() {
  const [activeRowIndex, setActiveRowIndex] = useState(0);
  const [tableData, setTableData] = useState({ columns: [], data: [] });
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({});
  const [columns, setColumns] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const params = useParams();

  const decodedTableName = params?.tableName ? decodeURIComponent(params.tableName) : null;

  const fetchData = async () => {
    try {
      const res = await fetch(`/api/tables/${encodeURIComponent(decodedTableName)}`);
      if (!res.ok) throw new Error('Ошибка загрузки данных');
      const data = await res.json();
      setTableData(data);

      // Инициализация формы и колонок
      if (data.columns.length > 0) {
        const colNames = data.columns.map(col => col.column);
        setColumns(colNames);
        const empty = colNames.reduce((acc, col) => ({ ...acc, [col]: '' }), {});
        setFormData(empty);
      }
    } catch (err) {
      console.error('Ошибка загрузки данных:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (decodedTableName) {
      fetchData();
    }
  }, [decodedTableName]);

  const handleChange = (key, value) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const url = `/api/tables/${encodeURIComponent(decodedTableName)}/rows` +
      (editingId ? `/${editingId}` : '');
    const method = editingId ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });

    if (res.ok) {
      setShowModal(false);
      setEditingId(null);
      await fetchData();
    } else {
      const error = await res.json();
      alert(`Ошибка: ${error.error}`);
    }
  };

  const handleEditRow = (row) => {
    setEditingId(row.id);
    setFormData(row);
    setShowModal(true);
  };

  const handleDeleteRow = async (id) => {
    if (!confirm('Удалить эту запись?')) return;

    const res = await fetch(`/api/tables/${encodeURIComponent(decodedTableName)}/rows/${id}`, {
      method: 'DELETE',
    });

    if (res.ok) {
      await fetchData();
    } else {
      const error = await res.json();
      alert(`Ошибка: ${error.error}`);
    }
  };

  const handleAddNewRow = () => {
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
    deleteRow: () => handleDeleteRow(tableData.data[activeRowIndex]?.id),
    updateRow: (row) => handleEditRow(row),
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

  if (isLoading) {
    return (
      <div className="p-4 min-h-screen text-zinc-100 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-2xl font-bold capitalize">
          {decodedTableName.replace(/_/g, ' ')}
        </h1>
        <div className='flex gap-4'>
          <button
            onClick={handleExportToExcel}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-800"
          >
            Экспорт в Excel
          </button>
          <button
            onClick={handleAddNewRow}
            className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-700"
          >
            Добавить запись
          </button>
        </div>
      </div>

      <DynamicTable
        columns={columns}
        data={tableData.data}
        tableName={decodedTableName}
        onEditRow={handleEditRow}
        onDeleteRow={handleDeleteRow}
        activeRowIndex={activeRowIndex}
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
