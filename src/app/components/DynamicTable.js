// app/components/DynamicTable.jsx
export default function DynamicTable({
  columns,
  data,
  tableName,
  onEditRow,
  onDeleteRow,
  activeRowIndex,
  canEdit = false // Добавляем пропс для прав доступа
}) {
  return (
    <div className="overflow-x-auto bg-zinc-800 rounded-lg">
      <table className="min-w-full">
        <thead>
          <tr className="border-b border-zinc-700">
            {columns.map((column) => (
              <th key={column} className="px-4 py-3 text-left text-zinc-300 font-semibold">
                {column}
              </th>
            ))}
            {canEdit && ( // Показываем колонку действий только если есть права
              <th className="px-4 py-3 text-left text-zinc-300 font-semibold">
                Действия
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {data.map((row, index) => (
            <tr
              key={row.id || index}
              className={`border-b border-zinc-700 hover:bg-zinc-750 ${index === activeRowIndex ? 'bg-green-900/30' : ''
                }`}
            >
              {columns.map((column) => (
                <td key={column} className="px-4 py-3 text-zinc-100">
                  {row[column] !== null && row[column] !== undefined
                    ? String(row[column])
                    : '-'
                  }
                </td>
              ))}
              {canEdit && ( // Показываем кнопки действий только если есть права
                <td className="px-4 py-3">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => onEditRow?.(row)}
                      className="text-blue-400 hover:text-blue-300 text-sm px-2 py-1 rounded hover:bg-blue-900/30"
                    >
                      Редакт.
                    </button>
                    <button
                      onClick={() => onDeleteRow?.(row.id)}
                      className="text-red-400 hover:text-red-300 text-sm px-2 py-1 rounded hover:bg-red-900/30"
                    >
                      Удалить
                    </button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      {data.length === 0 && (
        <div className="text-center py-8 text-zinc-400">
          Нет данных для отображения
        </div>
      )}
    </div>
  );
}