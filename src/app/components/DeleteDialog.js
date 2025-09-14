import { useState } from 'react';

export default function DeleteDialog({ itemId, onConfirm }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button 
        className="text-red-600 hover:text-red-900"
        onClick={() => setIsOpen(true)}
      >
        Удалить
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-6 rounded-lg">
            <h3 className="text-lg font-medium mb-4">Подтвердите удаление</h3>
            <p className="mb-4">Вы уверены, что хотите удалить эту запись?</p>
            <div className="flex justify-end gap-4">
              <button
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
                onClick={() => setIsOpen(false)}
              >
                Отмена
              </button>
              <button
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                onClick={() => {
                  onConfirm(itemId);
                  setIsOpen(false);
                }}
              >
                Удалить
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}