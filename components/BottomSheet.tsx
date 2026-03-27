
import React from 'react';

interface BottomSheetProps {
  children: React.ReactNode;
  title?: string;
  isOpen: boolean;
  onClose?: () => void;
  isNightMode?: boolean;
}

const BottomSheet: React.FC<BottomSheetProps> = ({ children, title, isOpen, isNightMode = false }) => {
  if (!isOpen) return null;

  return (
    <div className="absolute inset-x-0 bottom-0 z-50 transition-transform duration-500 animate-in slide-in-from-bottom-full">
      <div className={`rounded-t-[40px] shadow-[0_-8px_40px_rgba(0,0,0,0.12)] flex flex-col max-h-[75vh] overflow-hidden ${isNightMode ? 'glass-panel-dark' : 'glass-panel'}`}>
        {/* Grab Handle */}
        <div className="flex justify-center p-3">
          <div className={`w-12 h-1.5 rounded-full ${isNightMode ? 'bg-slate-700' : 'bg-slate-200'}`} />
        </div>
        
        {title && (
          <div className="px-8 pb-1">
            <h2 className={`text-xl font-black tracking-tight ${isNightMode ? 'text-white' : 'text-slate-900'}`}>{title}</h2>
          </div>
        )}
        
        <div className="flex-1 overflow-y-auto px-8 pb-10">
          {children}
        </div>
      </div>
    </div>
  );
};

export default BottomSheet;
