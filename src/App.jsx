import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import ActivityPage from './pages/ActivityPage';
import CalendarPage from './pages/CalendarPage';
import GraphPage from './pages/GraphPage';

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="calendar" element={<CalendarPage />} />
          <Route path="graph" element={<GraphPage />} />
          <Route path="study" element={<ActivityPage type="study" />} />
          <Route path="workout" element={<ActivityPage type="workout" />} />
          <Route path="sleep" element={<ActivityPage type="sleep" />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
