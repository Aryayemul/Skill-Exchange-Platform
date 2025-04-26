import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LandingPage from "./Sections/LandingPage";
import RegistrationPage from "./Sections/RegistrationPage"; 
import SkillsExchange from "./Sections/HomePage";
import LoginPage from "./Sections/LoginPage";
import DiagnosticPage from "./Sections/DiagnosticPage";
import ProtectedRoute from "./Components/ProtectedRoute";
import Navigation from "./Components/Navigation";
import { UserProvider } from "./contexts/UserContext";
import ChatPage from "./Sections/ChatPage";
import CallPage from "./Sections/CallPage";
import RequestsPage from "./Sections/RequestsPage";
import ProfilePage from "./Sections/ProfilePage";
import "./index.css";
import "./App.css";
import AboutPage from "./Sections/AboutPage";
import ContactPage from "./Sections/ContactPage";
import TempPage from "./Sections/TempPage";
// import ProfilePage from "./Sections/ProfilePage"

function App() {
  return (
    <UserProvider>
      <Router>
        <Navigation />
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<TempPage />} />
          <Route path="/temp" element={<TempPage />} />
          <Route path="/registration" element={<RegistrationPage />} /> 
          <Route path="/login" element={<LoginPage />} />
          <Route path="/diagnostic" element={<DiagnosticPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          
          {/* Protected routes - require authentication */}
          <Route element={<ProtectedRoute />}>
            <Route path="/homepage" element={<SkillsExchange />} />
            {/* Add other protected routes here */}
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/chat/:userId" element={<ChatPage />} />
            <Route path="/requests" element={<RequestsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/call" element={<CallPage />} />
            <Route path="/call/:userId" element={<CallPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>
        </Routes>
      </Router>
    </UserProvider>
  );
}

export default App;

