import Login from "./login.jsx";
import FinishLogin from "./FinishLogin.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";
import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import LandingPage from "./pages/LandingPage.jsx";
import BookingPage from "./pages/BookingPage.jsx";
import AdminCalendarPage from "./pages/AdminCalendarPage.jsx";
import CustomerHistoryPage from "./pages/CustomerHistoryPage.jsx";

function CustomerAppointmentsRoute() {
  return (
    <ProtectedRoute>
      <CustomerHistoryPage />
    </ProtectedRoute>
  );
}

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/book" element={<BookingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/finish-login" element={<FinishLogin />} />
        <Route path="/dashboard" element={<CustomerAppointmentsRoute />} />
        <Route path="/history" element={<CustomerAppointmentsRoute />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminCalendarPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Layout>
  );
}

export default App;
