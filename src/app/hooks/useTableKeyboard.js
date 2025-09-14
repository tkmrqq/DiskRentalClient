'use client';
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from 'react-toastify';

/**
 * useTableKeyboard
 * @param {Array} items - массив объектов таблиц или строк
 * @param {Object} actions - функции для хоткеев: addRow, deleteRow, updateRow, specialQuery, saveResult, backupDB, exitApp
 * @param {boolean} isTableList - true если это список таблиц, false если записи
 * @param {Function} setActiveIndex - state setter для активного индекса
 */



export default function useTableKeyboard({ items, actions, isTableList = true, activeIndex, setActiveIndex }) {
    const router = useRouter();

    function viewTable(e) {
        e.preventDefault();
        if (isTableList) {
            const table = items[activeIndex];
            if (table) router.push(`/tables/${encodeURIComponent(table.name)}`);
        }
    }

    async function backup() {
        try {
            console.log("pressed")
            const response = await fetch('/api/backup/full', { method: 'POST' });
            if (!response.ok) throw new Error(response.statusText);
            const data = await response.json();

            // откладываем вызов toast, чтобы DOM уже был готов
            setTimeout(() => toast.success('Бэкап успешно выполнен!'), 0);
        } catch (error) {
            console.error(error);
            setTimeout(() => toast.error(`Ошибка бэкапа: ${error.message}`), 0);
        }
    }


    useEffect(() => {
        const handleKey = (e) => {
            if (!items || items.length === 0) return;

            // SHIFT + буква для действий
            if (e.shiftKey) {
                switch (e.key.toLowerCase()) {
                    case "v":
                        viewTable(e);
                        break;
                    case "a": e.preventDefault(); actions.addRow?.(); break;
                    case "d": e.preventDefault(); actions.deleteRow?.(); break;
                    case "u": e.preventDefault(); actions.updateRow?.(); break;
                    case "q":
                        e.preventDefault();
                        router.push('/queries/custom')
                        break;
                    case "s": e.preventDefault(); actions.saveResult?.(); break;
                    case "b":
                        e.preventDefault();
                        backup()
                        break;
                    case "e": e.preventDefault(); actions.exitApp?.(); break;
                    default: break;
                }
            } else {
                switch (e.key) {
                    case "ArrowDown":
                        e.preventDefault();
                        setActiveIndex((prev) => Math.min(prev + 1, items.length - 1));
                        break;
                    case "ArrowUp":
                        e.preventDefault();
                        setActiveIndex((prev) => Math.max(prev - 1, 0));
                        break;
                    case "Escape":
                        e.preventDefault();
                        actions.cancelDialog?.();
                        break;
                    default: break;
                }
            }
        };

        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, [items, activeIndex, actions, router, isTableList, setActiveIndex]);
}
