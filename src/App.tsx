import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import DashboardLayout from "./layouts/DashboardLayout";
import Dashboard from "./pages/system-request/dashboard";
import PartsOrders from "./pages/system-request/parts";
import Request from "./pages/Request";
import Pickup from "./pages/Pickup";
import Delivery from "./pages/Delivery";
import "./App.css";
import "./styles/workspace.css";
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/request" replace />} />
        <Route path="/system-request" element={<DashboardLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="parts" element={<PartsOrders />} />
        </Route>
        <Route
          path="/sparepart/*"
          element={<Navigate to="/system-request/parts" replace />}
        />
        <Route path="/request" element={<Request />} />
        <Route path="/request/pickup-part-import" element={<Pickup />} />
        <Route path="/request/delivery-part" element={<Delivery />} />
        <Route
          path="*"
          element={<Navigate to="/system-request/dashboard" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}
