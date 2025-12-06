import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { QRCodeModal } from './QRCodeModal';
import { Wifi, WifiOff, Users, QrCode, ClipboardCopy, Loader2, AlertTriangle } from 'lucide-react';
import { MessageType } from '../types';

// Use environment variable if available (for production), otherwise localhost
// Note: On Netlify/Production, this should be 'wss://your-backend.com'
const WS_URL = (import.meta as any).env?.VITE_WS_URL || 'ws://localhost:8080';

export const ClipboardRoom: React.FC = () => {
  const { roomId } = useParams<{ roomId: string }>();
  const [content, setContent] = useState<string>('');
  const [userCount, setUserCount] = useState<number>(0);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [isConnecting, setIsConnecting] = useState<boolean>(true);
  const [showQR, setShowQR] = useState<boolean>(false);
  const [connectionError, setConnectionError] = useState<boolean>(false);
  
  const ws = useRef<WebSocket | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  // Construct the shareable URL (using current window location for simplicity in this demo)
  const shareUrl = window.location.href;

  const connect = useCallback(() => {
    if (!roomId) return;
    
    setIsConnecting(true);
    setConnectionError(false);

    try {
      const socket = new WebSocket(WS_URL);

      socket.onopen = () => {
        setIsConnected(true);
        setIsConnecting(false);
        setConnectionError(false);
        // Join the room immediately
        socket.send(JSON.stringify({
          type: MessageType.JOIN,
          roomId: roomId
        }));
      };

      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          switch (data.type) {
            case MessageType.SYNC:
            case MessageType.UPDATE:
              // Only update if content is different to avoid cursor jumps if possible,
              // though for a simple shared clipboard, direct set is usually acceptable.
              // To improve UX, we could check document.activeElement
              setContent(prev => {
                if (prev !== data.payload) {
                   return data.payload;
                }
                return prev;
              });
              break;
            case MessageType.COUNT:
              setUserCount(data.payload);
              break;
          }
        } catch (e) {
          console.error("Failed to parse WS message", e);
        }
      };

      socket.onclose = () => {
        setIsConnected(false);
        setIsConnecting(false);
        // Simple reconnect logic could go here
      };

      socket.onerror = () => {
        setConnectionError(true);
        setIsConnecting(false);
      };

      ws.current = socket;
    } catch (e) {
      setConnectionError(true);
      setIsConnecting(false);
    }
  }, [roomId]);

  useEffect(() => {
    connect();
    return () => {
      ws.current?.close();
    };
  }, [connect]);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newText = e.target.value;
    setContent(newText);
    
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify({
        type: MessageType.UPDATE,
        roomId: roomId,
        payload: newText
      }));
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(content);
    // Could add toast here
  };

  return (
    <div className="flex flex-col h-screen w-full bg-background relative">
      {/* Header */}
      <header className="h-16 border-b border-white/5 bg-surface/50 backdrop-blur-md flex items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center shadow-lg shadow-primary/20">
            <ClipboardCopy className="text-white w-4 h-4" />
          </div>
          <h1 className="font-bold text-lg tracking-tight hidden sm:block">SyncBoard</h1>
        </div>

        <div className="flex items-center gap-3 sm:gap-6">
          <div className="flex items-center gap-2 text-sm text-gray-400 bg-black/20 py-1 px-3 rounded-full border border-white/5">
            <Users size={14} />
            <span>{userCount} online</span>
          </div>

          <div className="h-4 w-px bg-white/10 hidden sm:block"></div>

          <div className="flex items-center gap-2">
             {isConnecting ? (
               <span className="flex items-center gap-2 text-xs text-yellow-500">
                 <Loader2 size={14} className="animate-spin" /> Connecting
               </span>
             ) : connectionError ? (
               <span className="flex items-center gap-2 text-xs text-red-500 font-medium bg-red-500/10 px-2 py-1 rounded">
                 <AlertTriangle size={14} /> Offline
               </span>
             ) : isConnected ? (
               <span className="flex items-center gap-2 text-xs text-emerald-400 font-medium bg-emerald-500/10 px-2 py-1 rounded">
                 <Wifi size={14} /> Live
               </span>
             ) : (
                <span className="flex items-center gap-2 text-xs text-gray-500">
                 <WifiOff size={14} /> Disconnected
               </span>
             )}
          </div>

          <button 
            onClick={() => setShowQR(true)}
            className="ml-2 p-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-all border border-primary/20"
            title="Share Room"
          >
            <QrCode size={18} />
          </button>
        </div>
      </header>

      {/* Main Board */}
      <main className="flex-1 relative group">
        <textarea
          ref={textareaRef}
          value={content}
          onChange={handleTextChange}
          placeholder="Type or paste something to start sharing..."
          className="w-full h-full bg-transparent resize-none p-6 sm:p-8 outline-none text-gray-200 font-mono text-base sm:text-lg leading-relaxed placeholder:text-gray-700 selection:bg-primary/30"
          spellCheck={false}
          autoFocus
        />
        
        {/* Floating Action Button for Mobile / Convenience */}
        <div className="absolute bottom-6 right-6 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <button 
              onClick={copyToClipboard}
              className="bg-primary text-white p-3 rounded-full shadow-lg hover:bg-blue-500 transition-transform hover:scale-105 active:scale-95"
            >
              <CopyIcon />
            </button>
        </div>
        
        {connectionError && (
          <div className="absolute inset-0 z-10 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
             <div className="bg-surface border border-red-500/20 p-6 rounded-xl max-w-md w-full text-center shadow-2xl">
                <div className="w-12 h-12 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4 text-red-500">
                   <AlertTriangle />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Connection Failed</h3>
                <p className="text-gray-400 mb-6">
                  Ensure the backend server is running on <code className="bg-black/30 px-1 py-0.5 rounded text-gray-300">{WS_URL}</code>.
                </p>
                <button 
                  onClick={connect} 
                  className="w-full py-2 bg-white text-black font-bold rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Retry Connection
                </button>
             </div>
          </div>
        )}
      </main>

      <QRCodeModal isOpen={showQR} onClose={() => setShowQR(false)} url={shareUrl} />
    </div>
  );
};

// Helper Icon
const CopyIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
);