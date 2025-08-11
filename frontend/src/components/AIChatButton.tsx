import React from 'react';
import { MessageSquare } from 'lucide-react';
import { BsChatDots } from 'react-icons/bs';

interface AIChatButtonProps {
  onClick: () => void;
  isOpen: boolean;
}

const AIChatButton: React.FC<AIChatButtonProps> = ({ onClick, isOpen }) => {
  if (isOpen) return null;
  
  return (
    <button
      onClick={onClick}
      style={{
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        width: '60px',
        height: '60px',
        borderRadius: '50%',
        backgroundColor: '#6366f1',
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: 'none',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
        cursor: 'pointer',
        zIndex: 1000,
        transition: 'transform 0.2s, box-shadow 0.2s'
      }}
      onMouseOver={(e) => {
        e.currentTarget.style.transform = 'scale(1.05)';
        e.currentTarget.style.boxShadow = '0 6px 16px rgba(0, 0, 0, 0.2)';
      }}
      onMouseOut={(e) => {
        e.currentTarget.style.transform = 'scale(1)';
        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
      }}
    >
      <div style={{ position: 'relative' }}>
        <BsChatDots size={24} />
        <span 
          style={{
            position: 'absolute',
            top: '-5px',
            right: '-5px',
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            backgroundColor: '#10b981',
            border: '2px solid #6366f1'
          }}
        />
      </div>
    </button>
  );
};

export default AIChatButton;