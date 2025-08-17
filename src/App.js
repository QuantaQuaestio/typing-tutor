import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import TypingTest from './pages/TypingTest';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/typing/:id" element={<TypingTest />} />
      </Routes>
    </Router>
  );
}

export default App;

