export default function ErrorMessage({ message, onClose, className = '' }) {
    return (
      <div className={`p-4 bg-red-900/50 border border-red-700 rounded-lg text-red-200 ${className}`}>
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <h3 className="font-semibold mb-1">Ошибка</h3>
            <p>{message}</p>
          </div>
          <button 
            onClick={onClose}
            className="ml-4 text-red-300 hover:text-white"
            aria-label="Закрыть сообщение об ошибке"
          >
            &times;
          </button>
        </div>
      </div>
    );
  }