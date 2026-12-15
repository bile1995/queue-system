import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Track from "./pages/Track";
import Login from "./pages/Login";
import Desk from "./pages/Desk";
import Admin from "./pages/Admin";
import Display from "./pages/Display";
import { useAuth } from "./auth";

function RequireRole({ roles, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/display" element={<Display />} />
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/track/:code" element={<Track />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/desk"
          element={
            <RequireRole roles={["reception", "doctor", "admin"]}>
              <Desk />
            </RequireRole>
          }
        />
        <Route
          path="/admin"
          element={
            <RequireRole roles={["admin"]}>
              <Admin />
            </RequireRole>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}