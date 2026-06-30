import { useEffect, useState } from 'react';

interface AlertProps {
  message: string;
  type: 'success' | 'error' | 'info';
  onClose?: () => void;
}

export default function Alert({ message, type, onClose }: AlertProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      if (onClose) onClose();
    }, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  if (!visible) return null;

  const colors = {
    success: 'bg-green-100 border-green-400 text-green-700',
    error: 'bg-red-100 border-red-400 text-red-700',
    info: 'bg-blue-100 border-blue-400 text-blue-700',
  };

  return (
    <div className={`border-l-4 p-4 mb-4 rounded ${colors[type]}`} role="alert">
      <div className="flex justify-between items-center">
        <span className="text-sm">{message}</span>
        <button
          onClick={() => { setVisible(false); if (onClose) onClose(); }}
          className="ml-2 text-lg leading-none font-bold opacity-75 hover:opacity-100"
        >
          &times;
        </button>
      </div>
    </div>
  );
}
