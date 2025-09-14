"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import FileMenu from "./FileMenu";
import { useRouter } from "next/router";
import TablesDropdown from "./TablesDropDown";

export default function Header() {
    const [showMenu, setShowMenu] = useState(false);

    useEffect(() => {
        const listener = (e) => handleHotkeys(e, setShowMenu);
        window.addEventListener("keydown", listener);
        return () => window.removeEventListener("keydown", listener);
    }, []);

    return (
        <header className="bg-zinc-900 shadow-sm">
            <nav className="max-w-7xl mx-auto px-4 py-4">
                <div className="flex gap-6 items-center">
                    <Link
                        href="/"
                        className="text-xl font-bold text-blue-600 hover:text-white transition"
                    >
                        DVD Rental
                    </Link>
                    <div className="flex gap-4">
                        <Link href="/settings" className="text-gray-200 hover:text-blue-600">
                            Настройки
                        </Link>
                        <Link href="/tables" className="text-gray-200 hover:text-blue-600">
                            Таблицы
                        </Link>
                        <Link href="/queries" className="text-gray-200 hover:text-blue-600">
                            Кверис
                        </Link>
                    </div>

                    {/* Dropdown со списком таблиц */}
                    <TablesDropdown />
                    {/* Меню "File" */}
                    <FileMenu showMenu={showMenu} setShowMenu={setShowMenu} />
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