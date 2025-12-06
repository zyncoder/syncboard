import React from 'react';
import { HashRouter, Routes, Route, Navigate, useParams } from 'react-router-dom';
import { ClipboardRoom } from './components/ClipboardRoom';
import { v4 as uuidv4 } from 'uuid';

// Redirects root to a fresh UUID room
const RootRedirect: React.FC = () => {
  return <Navigate to={`/${uuidv4()}`} replace />;
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<RootRedirect />} />
        <Route path="/:roomId" element={<ClipboardRoom />} />
      </Routes>
    </HashRouter>
  );
};

export default App;