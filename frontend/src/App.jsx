import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import Navbar from "./components/layout/Navbar";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import PinDetail from "./pages/PinDetail";
import CreatePin from "./pages/CreatePin";
import Profile from "./pages/Profile";
import Search from "./pages/Search";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/*" element={
              <>
                <Navbar />
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/pin/:id" element={<PinDetail />} />
                  <Route path="/create" element={<CreatePin />} />
                  <Route path="/profile/:id" element={<Profile />} />
                  <Route path="/search" element={<Search />} />
                </Routes>
              </>
            } />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
