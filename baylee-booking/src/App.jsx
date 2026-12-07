import Login from "./login.jsx";
import FinishLogin from "./FinishLogin.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";
import { Navigate, Route, Routes } from "react-router-dom";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/finish-login" element={<FinishLogin />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <main><h1>Dashboard</h1><p>You’re signed in.</p></main>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute requiredRole="admin">
            <main><h1>Admin</h1><p>Admin access granted.</p></main>
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
