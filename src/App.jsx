import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Request from "./pages/Request";
import Delivery from "./pages/Delivery";
import Pickup from "./pages/Pickup";
import "./App.css";
import SparepartDashboard from "./pages/SparepartDashboard";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
      <Route path="/" element={<Navigate to="/request" />} />
      <Route path="/system-request/dashboard" element={<Dashboard />} />
      <Route path="/sparepart/dashboard" element={<SparepartDashboard />} />
      <Route path="/request" element={<Request />} />
      <Route path="/request/pickup-part-import" element={<Pickup />} />
      <Route path="/request/delivery-part" element={<Delivery />} />
      </Routes>
    </BrowserRouter>
  );
}
