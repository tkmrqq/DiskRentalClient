import { useState } from 'react';

function ColumnManager({ tableName, columns, onColumnChange }) {
  const [newColumnName, setNewColumnName] = useState('');
  const [newColumnType, setNewColumnType] = useState('TEXT');

  const handleAddColumn = async () => {
    if (!newColumnName) return;
    try {
      const response = await fetch(`/api/tables/${encodeURIComponent(tableName)}/columns/${encodeURIComponent(newColumnName)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: newColumnType }),
      });
      if (response.ok) {
        onColumnChange();
        setNewColumnName('');
      } else {
        console.error('Ошибка при добавлении столбца');
      }
    } catch (err) {
      console.error('Ошибка сети:', err);
    }
  };

  const handleDeleteColumn = async (columnName) => {
    try {
      const response = await fetch(`/api/tables/${encodeURIComponent(tableName)}/columns/${encodeURIComponent(columnName)}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        onColumnChange();
      } else {
        console.error('Ошибка при удалении столбца');
      }
    } catch (err) {
      console.error('Ошибка сети:', err);
    }
  };

  return (
    <div>
      <h2>Управление столбцами</h2>
      <ul>
        {columns.map((col) => (
          <li key={col}>
            {col}
            <button onClick={() => handleDeleteColumn(col)}>Удалить</button>
          </li>
        ))}
      </ul>
      <input
        type="text"
        value={newColumnName}
        onChange={(e) => setNewColumnName(e.target.value)}
        placeholder="Название нового столбца"
      />
      <select value={newColumnType} onChange={(e) => setNewColumnType(e.target.value)}>
        <option value="TEXT">Текст</option>
        <option value="INTEGER">Число</option>
        {/* Добавьте другие типы данных по необходимости */}
      </select>
      <button onClick={handleAddColumn}>Добавить столбец</button>
    </div>
  );
}

export default ColumnManager;
