import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { X, Copy, Check } from 'lucide-react';

interface QRCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  url: string;
}

export const QRCodeModal: React.FC<QRCodeModalProps> = ({ isOpen, onClose, url }) => {
  const [copied, setCopied] = React.useState(false);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-surface border border-secondary/20 rounded-xl shadow-2xl max-w-sm w-full p-6 relative animate-fade-in-up">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
        >
          <X size={24} />
        </button>

        <div className="text-center mb-6">
          <h3 className="text-xl font-bold text-white mb-2">Join Room</h3>
          <p className="text-sm text-gray-400">Scan to join via mobile</p>
        </div>

        <div className="flex justify-center mb-6 p-4 bg-white rounded-lg w-fit mx-auto">
          <QRCodeSVG value={url} size={200} />
        </div>

        <div className="flex items-center gap-2 bg-background/50 p-3 rounded-lg border border-white/5 mb-4">
          <span className="text-xs text-gray-400 truncate flex-1 font-mono">{url}</span>
          <button 
            onClick={handleCopy}
            className="text-primary hover:text-white transition-colors p-1"
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
          </button>
        </div>
        
        <button 
          onClick={onClose}
          className="w-full py-2 bg-secondary/20 hover:bg-secondary/30 text-white rounded-lg font-medium transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  );
};