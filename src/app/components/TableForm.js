import { useState } from "react";

export default function AddTableForm() {
  const [tableName, setTableName] = useState("");
  const [columns, setColumns] = useState([{ name: "", type: "VARCHAR(255)", isPrimary: false, isNullable: true }]);
  const [message, setMessage] = useState("");

  const addColumn = () => {
    setColumns([...columns, { name: "", type: "VARCHAR(255)", isPrimary: false, isNullable: true }]);
  };

  const updateColumn = (index, key, value) => {
    const newColumns = [...columns];
    newColumns[index][key] = value;
    setColumns(newColumns);
  };

  const removeColumn = (index) => {
    const newColumns = columns.filter((_, i) => i !== index);
    setColumns(newColumns);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/tables", {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name: tableName, columns }),
      });

      const data = await response.json();
      if (response.ok) {
        setMessage(data.message);
      } else {
        setMessage(data.error || "Ошибка при создании таблицы");
      }
    } catch (error) {
      setMessage("Ошибка соединения с сервером");
    }
  };

  return (
    <div>
      <h2 className="font-2xl font-bold text-white pb-4">Добавить новую таблицу</h2>
      <form onSubmit={handleSubmit} className="w-full">
        <input className="bg-zinc-700 p-2 rounded" type="text" placeholder="Название таблицы:" value={tableName} onChange={(e) => setTableName(e.target.value)} required />
        <h3 className="py-4 font-bold">Столбцы</h3>
        {columns.map((col, index) => (
          <div className="space-x-8 space-y-4" key={index}>
            <input
              className="bg-zinc-700 p-2 rounded"
              type="text"
              placeholder="Название столбца"
              value={col.name}
              onChange={(e) => updateColumn(index, "name", e.target.value)}
              required
            />
            <select className="bg-zinc-800" value={col.type} onChange={(e) => updateColumn(index, "type", e.target.value)}>
              <option value="VARCHAR(255)">VARCHAR(255)</option>
              <option value="INTEGER">INTEGER</option>
              <option value="TEXT">TEXT</option>
              <option value="BOOLEAN">BOOLEAN</option>
              <option value="SERIAL">SERIAL</option>
            </select>
            <label>
              PK
              <input className="m-2" type="checkbox" checked={col.isPrimary} onChange={(e) => updateColumn(index, "isPrimary", e.target.checked)} />
            </label>
            <label>
              Nullable
              <input className="m-2" type="checkbox" checked={col.isNullable} onChange={(e) => updateColumn(index, "isNullable", e.target.checked)} />
            </label>
            <button className="bg-red-400 p-2 rounded hover:bg-red-800 transition"
              type="button" onClick={() => removeColumn(index)}>Удалить</button>
          </div>
        ))}
        <div className="space-x-8 py-4">
          <button className="bg-zinc-700 p-2 rounded hover:bg-zinc-900 transition" type="button" onClick={addColumn}>Добавить столбец</button>
          <button className="bg-green-500 p-2 rounded hover:bg-green-900 transition" type="submit">Создать таблицу</button>
        </div>
      </form>
      {message && <p>{message}</p>}
    </div>
  );
}
