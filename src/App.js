import React from 'react';
import './App.css'
import { BrowserRouter, Routes, Route } from "react-router-dom";
import MapPage from "./pages/MapPage";
import NoPage from "./pages/NoPage";

function App() {
  return (
    <div className="App">
    <BrowserRouter>
      <Routes>
          <Route index element={<MapPage />} />
          <Route path="*" element={<NoPage />} />
      </Routes>
    </BrowserRouter>
  </div>
  );
}

export default App;