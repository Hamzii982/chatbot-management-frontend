import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthProvider";
import AdminLayout from "./layouts/AdminLayout";
import PublicLayout from "./layouts/PublicLayout";
import PrivateRoute from "./components/PrivateRoute";

import Dashboard from "./pages/Dashboard";
import Models from "./pages/Models";
import Chatbots from "./pages/Chatbots";
import TokenUsage from "./pages/TokenUsage";

// New frontend pages
import Home from "./pages/frontend/Home";
import About from "./pages/frontend/About";
import Chat from "./pages/frontend/Chat";
import Login from "./pages/frontend/Login";
import Playground from "./pages/Playground";
import Statistics from "./pages/Statistics";
import Profile from "./pages/Profile";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>

          {/* PUBLIC ROUTES */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/chat/:id" element={<Chat />} />
            <Route path="/about" element={<About />} />
            <Route path="/login" element={<Login />} />
          </Route>

          {/* ADMIN ROUTES */}
          <Route 
            path="/admin" 
            element={
              <PrivateRoute>
                <AdminLayout />
              </PrivateRoute>
            }
          >
            <Route index path="dashboard" element={<Dashboard />} />
            <Route path="statistics" element={<Statistics />} />
            <Route path="models" element={<Models />} />
            <Route path="chatbots" element={<Chatbots />} />
            <Route path="playground" element={<Playground />} />
            <Route path="token-usage" element={<TokenUsage />} />
            <Route path="profile" element={<Profile />} />
            <Route path="*" element={<div>Page Not Found</div>} />
          </Route>

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}