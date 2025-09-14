export default function TableView({
    table,
    editMode,
    editColumn,
    onEditStart,
    onEditCancel,
    onEditSubmit,
    onDeleteColumn
  }) {
    return (
      <table className="w-full border-collapse mb-6">
        <thead>
          <tr className="bg-zinc-700">
            <th className="text-left p-3 border border-zinc-600">Столбец</th>
            <th className="text-left p-3 border border-zinc-600">Тип</th>
            <th className="text-left p-3 border border-zinc-600">NULL</th>
            <th className="text-left p-3 border border-zinc-600">Значение по умолчанию</th>
            <th className="text-left p-3 border border-zinc-600">Ключ</th>
            <th className="text-left p-3 border border-zinc-600">Действия</th>
          </tr>
        </thead>
        <tbody>
          {table.columns.map((col, idx) => (
            <tr key={`${table.name}-${col.column}-${idx}`} className="hover:bg-zinc-700">
              {editMode === col.column ? (
                <>
                  <td className="p-3 border border-zinc-600">
                    <input
                      type="text"
                      name="newName"
                      className="w-full p-1 rounded bg-zinc-600 border border-zinc-500 text-white"
                      value={editColumn.newName}
                      onChange={(e) => onEdit({...col, [e.target.name]: e.target.value})}
                    />
                  </td>
                  <td className="p-3 border border-zinc-600">
                    <select
                      name="newType"
                      className="w-full p-1 rounded bg-zinc-600 border border-zinc-500 text-white"
                      value={editColumn.newType}
                      onChange={(e) => onEdit({...col, [e.target.name]: e.target.value})}
                    >
                      <option value="VARCHAR">VARCHAR</option>
                      <option value="INTEGER">INTEGER</option>
                      <option value="SERIAL">SERIAL</option>
                      <option value="DATE">DATE</option>
                      <option value="BOOLEAN">BOOLEAN</option>
                      <option value="TEXT">TEXT</option>
                    </select>
                  </td>
                  <td className="p-3 border border-zinc-600 text-center">—</td>
                  <td className="p-3 border border-zinc-600 text-center">—</td>
                  <td className="p-3 border border-zinc-600 text-center">
                    {col.key && <span className="bg-yellow-600 text-white px-2 py-1 rounded text-xs">{col.key}</span>}
                  </td>
                  <td className="p-3 border border-zinc-600 text-center space-x-2">
                    <button
                      onClick={onEditSubmit}
                      className="text-green-400 hover:text-green-300"
                    >
                      Сохранить
                    </button>
                    <button
                      onClick={onEditCancel}
                      className="text-zinc-400 hover:text-zinc-300"
                    >
                      Отмена
                    </button>
                  </td>
                </>
              ) : (
                <>
                  <td className="p-3 border border-zinc-600">{col.column}</td>
                  <td className="p-3 border border-zinc-600 text-blue-300">{col.type}</td>
                  <td className="p-3 border border-zinc-600 text-center">
                    {col.nullable === 'YES' ? '✓' : '✗'}
                  </td>
                  <td className="p-3 border border-zinc-600 text-center">
                    {col.default || '—'}
                  </td>
                  <td className="p-3 border border-zinc-600 text-center">
                    {col.key && <span className="bg-yellow-600 text-white px-2 py-1 rounded text-xs">{col.key}</span>}
                  </td>
                  <td className="p-3 border border-zinc-600 text-center space-x-2">
                    <button
                      onClick={() => onEdit(col)}
                      className="text-blue-400 hover:text-blue-300"
                    >
                      Изменить
                    </button>
                    {col.key !== 'PK' && (
                      <button
                        onClick={() => onDeleteColumn(col.column)}
                        className="text-red-400 hover:text-red-300"
                      >
                        Удалить
                      </button>
                    )}
                  </td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    );
  }