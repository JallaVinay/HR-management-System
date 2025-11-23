import React from 'react'
import {Routes, Route, Navigate} from 'react-router-dom'
import Login from './pages/Login'
import RegisterOrg from './pages/RegisterOrg'
import Employees from './pages/Employees'
import Teams from './pages/Teams'
import Logs from './pages/Logs'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'

const App = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<RegisterOrg />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/employees" replace />} />
        <Route path="employees" element={<Employees />} />
        <Route path="teams" element={<Teams />} />
        <Route path="logs" element={<Logs />} />
      </Route>
      <Route path="*" element={<Navigate to="/employees" replace />} />
    </Routes>
  )
}

export default App
