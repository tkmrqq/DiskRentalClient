import { useState } from "react";

export default function AddColumnForm({ onSubmit, onCancel }) {
  const [newColumn, setNewColumn] = useState({
    name: '',
    type: 'VARCHAR',
    isNullable: true,
    defaultValue: '',
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewColumn((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;
    setNewColumn((prev) => ({
      ...prev,
      [name]: checked,
    }));
  };

  return (
    <div className="mt-6 p-4 border border-zinc-700 rounded-lg bg-zinc-700">
      <h3 className="text-lg font-semibold mb-3 text-white">Добавить столбец</h3>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label className="block text-sm text-zinc-300 mb-1">Имя*</label>
          <input
            type="text"
            name="name"
            className="w-full p-2 rounded bg-zinc-600 border border-zinc-500 text-white"
            value={newColumn.name}
            onChange={handleInputChange}
            required
          />
        </div>
        <div>
          <label className="block text-sm text-zinc-300 mb-1">Тип*</label>
          <select
            name="type"
            className="w-full p-2 rounded bg-zinc-600 border border-zinc-500 text-white"
            value={newColumn.type}
            onChange={handleInputChange}
            required
          >
            <option value="VARCHAR">VARCHAR</option>
            <option value="INTEGER">INTEGER</option>
            <option value="SERIAL">SERIAL</option>
            <option value="DATE">DATE</option>
            <option value="BOOLEAN">BOOLEAN</option>
            <option value="TEXT">TEXT</option>
          </select>
        </div>
        <div className="flex items-end">
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              name="isNullable"
              className="h-4 w-4 text-blue-600 rounded bg-zinc-600 border-zinc-500"
              checked={newColumn.isNullable}
              onChange={handleCheckboxChange}
            />
            <span className="text-zinc-300">NULL</span>
          </label>
        </div>
        <div>
          <label className="block text-sm text-zinc-300 mb-1">Значение по умолчанию</label>
          <input
            type="text"
            name="defaultValue"
            className="w-full p-2 rounded bg-zinc-600 border border-zinc-500 text-white"
            value={newColumn.defaultValue}
            onChange={handleInputChange}
            placeholder="Необязательно"
          />
        </div>
      </div>
      <div className="flex justify-end space-x-3 mt-4">
        <button
          onClick={onCancel}
          className="text-zinc-300 hover:text-white px-4 py-2"
        >
          Отмена
        </button>
        <button
          onClick={() => onSubmit(newColumn)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
        >
          Добавить
        </button>
      </div>
    </div>
  );
}
