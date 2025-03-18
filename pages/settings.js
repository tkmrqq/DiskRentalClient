// client/pages/settings.js
const handleBackup = () => {
    fetch('/api/backup', { method: 'POST' });
  };
  
  const handleRestore = () => {
    fetch('/api/restore', { method: 'POST' });
  };
  
  return (
    <div>
      <button onClick={handleBackup}>Создать бэкап</button>
      <button onClick={handleRestore}>Восстановить БД</button>
    </div>
  );