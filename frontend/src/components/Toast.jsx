const Toast = ({ message, type = 'success' }) => {
  const styles = {
    success: 'bg-green-700 text-white',
    error: 'bg-red-600 text-white',
    info: 'bg-amber-600 text-white',
  };

  return (
    <div className={`fixed right-4 top-20 z-50 rounded-lg px-4 py-3 shadow-lg ${styles[type] || styles.success}`}>
      {message}
    </div>
  );
};

export default Toast;
