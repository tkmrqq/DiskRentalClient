'use client';
import React from 'react';

export default function ModalForm({
  columns,
  formData,
  onChange,
  onSubmit,
  onCancel,
  isEditing
}) {
  return (
    <div className="fixed inset-0 backdrop-blur-2xl flex justify-center items-center z-50">
      <div className="bg-zinc-900 text-white rounded-xl p-6 w-full max-w-xl shadow-lg">
        <h2 className="text-xl font-bold mb-4">
          {isEditing ? 'Редактировать запись' : 'Новая запись'}
        </h2>
        <form onSubmit={onSubmit} className="space-y-4">
          {columns.map((col) => (
            <div key={col} className="flex flex-col">
              <label className="text-zinc-300">{col}</label>
              <input
                type="text"
                value={formData[col]}
                onChange={(e) => onChange(col, e.target.value)}
                className="px-3 py-2 border rounded bg-zinc-800 text-white"
              />
            </div>
          ))}
          <div className="flex justify-end gap-4 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 rounded border border-zinc-500 hover:bg-zinc-800"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-800"
            >
              Сохранить
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
