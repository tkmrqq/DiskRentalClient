import Link from 'next/link';

export default function DynamicTable({ columns, data, tableName, onEditRow, onDeleteRow, activeRowIndex }) {
  return (
    <div className="bg-white rounded-lg shadow overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-zinc-800">
          <tr>
            {columns.map(column => (
              <th
                key={column}
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase"
              >
                {column}
              </th>
            ))}
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
              Действия
            </th>
          </tr>
        </thead>
        <tbody className="bg-zinc-900 divide-y divide-zinc-700">
          {data.map((row, index) => (
            <tr key={index}
              className={index === activeRowIndex ? 'bg-zinc-800 text-white' : ''}
            >
              {columns.map(column => (
                <td
                  key={column}
                  className="text-gray-200 px-6 py-4 whitespace-nowrap"
                >
                  {row[column]}
                </td>
              ))}
              <td className="text-gray-200 px-6 py-4 text-right space-x-4">
                <button
                  className="text-blue-400 hover:text-blue-900"
                  onClick={() => onEditRow(row)}>
                  Редактировать
                </button>
                <button
                  className="text-red-400 hover:text-red-900"
                  onClick={() => onDeleteRow(row.id)}
                >
                  Удалить
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}