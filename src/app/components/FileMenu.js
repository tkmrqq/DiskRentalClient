"use client";

export default function FileMenu({ showMenu, setShowMenu }) {

    const handleAction = (action) => {
        console.log(action);
        setShowMenu(false);
    };

    return (
        <div className="ml-auto relative">
            <button
                className="text-gray-200 hover:text-blue-600"
                onClick={() => setShowMenu((prev) => !prev)}
            >
                HotKeys
            </button>
            {showMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-zinc-800 border border-zinc-700 rounded shadow-lg">
                    <button
                        className="w-full text-left px-4 py-2 hover:bg-zinc-700 text-gray-200"
                        onClick={() => handleAction("Добавить запись (Ctrl+A)")}
                    >
                        Add Record (Alt+A)
                    </button>
                    <button
                        className="w-full text-left px-4 py-2 hover:bg-zinc-700 text-gray-200"
                        onClick={() => handleAction("Просмотр данных (Ctrl+V)")}
                    >
                        View Records (Alt+V)
                    </button>
                    <button
                        className="w-full text-left px-4 py-2 hover:bg-zinc-700 text-gray-200"
                        onClick={() => handleAction("Удалить запись (Ctrl+D)")}
                    >
                        Delete Record (Alt+D)
                    </button>
                    <button
                        className="w-full text-left px-4 py-2 hover:bg-zinc-700 text-gray-200"
                        onClick={() => handleAction("Обновить запись (Ctrl+U)")}
                    >
                        Update Record (Alt+U)
                    </button>
                    <button
                        className="w-full text-left px-4 py-2 hover:bg-zinc-700 text-gray-200"
                        onClick={() => handleAction("Специальный запрос (Ctrl+Q)")}
                    >
                        Special Query (Alt+Q)
                    </button>
                    <button
                        className="w-full text-left px-4 py-2 hover:bg-zinc-700 text-gray-200"
                        onClick={() => handleAction("Сохранить результат (Ctrl+S)")}
                    >
                        Save Result (Alt+S)
                    </button>
                    <button
                        className="w-full text-left px-4 py-2 hover:bg-zinc-700 text-gray-200"
                        onClick={() => handleAction("Создать бэкап (Ctrl+B)")}
                    >
                        Backup Database (Alt+B)
                    </button>
                    <hr className="border-zinc-700" />
                    <button
                        className="w-full text-left px-4 py-2 hover:bg-zinc-700 text-red-400"
                        onClick={() => handleAction("Выход (Ctrl+E)")}
                    >
                        Exit (Alt+E)
                    </button>
                </div>
            )}
        </div>
    );
}
