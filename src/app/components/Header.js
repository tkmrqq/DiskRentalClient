"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import FileMenu from "./FileMenu";
import { useRouter } from "next/navigation"; // Используем next/navigation вместо next/router
import TablesDropdown from "./TablesDropDown";
import { useAuth } from '@/app/hooks/useAuth'; // Добавляем хук аутентификации

export default function Header() {
    const [showMenu, setShowMenu] = useState(false);
    const { user, logout } = useAuth(); // Получаем состояние аутентификации
    const router = useRouter();

    useEffect(() => {
        const listener = (e) => handleHotkeys(e, setShowMenu);
        window.addEventListener("keydown", listener);
        return () => window.removeEventListener("keydown", listener);
    }, []);

    const handleLogout = () => {
        logout();
        router.push('/'); // Перенаправляем на главную после выхода
    };

    return (
        <header className="bg-zinc-900 shadow-sm border-b border-zinc-700">
            <nav className="max-w-7xl mx-auto px-4 py-3">
                <div className="flex gap-6 items-center">
                    {/* Логотип */}
                    <Link
                        href="/"
                        className="text-xl font-bold text-blue-600 hover:text-blue-400 transition-colors"
                    >
                        DVD Rental
                    </Link>

                    {/* Основная навигация - показываем только авторизованным пользователям */}
                    {user && (
                        <div className="flex gap-4">
                            <Link
                                href="/"
                                className="text-gray-200 hover:text-blue-400 transition-colors"
                            >
                                Главная
                            </Link>
                            <Link
                                href="/tables"
                                className="text-gray-200 hover:text-blue-400 transition-colors"
                            >
                                Таблицы
                            </Link>

                            {/* Настройки показываем только админам */}
                            {user.role === 'admin' && (
                                <Link
                                    href="/settings"
                                    className="text-gray-200 hover:text-blue-400 transition-colors"
                                >
                                    Настройки
                                </Link>
                            )}

                            <Link
                                href="/queries"
                                className="text-gray-200 hover:text-blue-400 transition-colors"
                            >
                                Запросы
                            </Link>
                        </div>
                    )}

                    {/* Dropdown со списком таблиц - только для авторизованных */}
                    {user && <TablesDropdown />}

                    {/* Меню "File" - только для авторизованных */}
                    {user && <FileMenu showMenu={showMenu} setShowMenu={setShowMenu} />}

                    {/* Кнопка Войти/Выйти */}
                    <div className="ml-auto">
                        {user ? (
                            <div className="flex items-center gap-4">
                                {/* Информация о пользователе */}
                                <div className="text-sm text-gray-300">
                                    <span className="text-blue-400 font-medium">{user.username}</span>
                                    <span className="text-gray-500 mx-1">•</span>
                                    <span className={`text-xs px-2 py-1 rounded ${user.role === 'admin'
                                        ? 'bg-green-900/50 text-green-400'
                                        : 'bg-blue-900/50 text-blue-400'
                                        }`}>
                                        {user.role === 'admin' ? 'Админ' : 'Пользователь'}
                                    </span>
                                </div>

                                {/* Кнопка выхода */}
                                <button
                                    onClick={handleLogout}
                                    className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm transition-colors"
                                >
                                    Выйти
                                </button>
                            </div>
                        ) : (
                            /* Кнопка входа */
                            <Link
                                href="/auth/login"
                                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm transition-colors"
                            >
                                Войти
                            </Link>
                        )}
                    </div>
                </div>
            </nav>
        </header>
    );
}

function handleHotkeys(e, setShowMenu) {
    if (e.key === "F10") {
        e.preventDefault();
        setShowMenu((prev) => !prev);
    }

    if (e.key === "Escape") {
        setShowMenu(false);
    }
}