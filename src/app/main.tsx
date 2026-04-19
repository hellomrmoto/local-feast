import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { App } from "./App";
import { LandingPage } from "./pages/LandingPage";
import { LoginPage } from "./pages/LoginPage";
import { UploadPage } from "./pages/UploadPage";
import { EpisodePage } from "./pages/EpisodePage";
import { EpisodesPage } from "./pages/EpisodesPage";
import { BrandingPage } from "./pages/BrandingPage";
import { ComingSoonPage } from "./pages/ComingSoonPage";
import { VideoGeneratePage } from "./pages/VideoGeneratePage";
import { useAuth } from "./hooks/useAuth";

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          background: "#0F0F0F",
          color: "#FFFFFF",
        }}
      >
        <p>Loading...</p>
      </div>
    );
  }

  return user ? <>{children}</> : <Navigate to="/" />;
};

const PublicRoute: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          background: "#0F0F0F",
          color: "#FFFFFF",
        }}
      >
        <p>Loading...</p>
      </div>
    );
  }

  return user ? <Navigate to="/vendor/dashboard" /> : <>{children}</>;
};

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route
          index
          element={
            <PublicRoute>
              <LandingPage />
            </PublicRoute>
          }
        />
        <Route
          path="login"
          element={
            <PublicRoute>
              <LoginPage />
            </PublicRoute>
          }
        />

        {/* Protected Routes */}
        <Route
          element={
            <ProtectedRoute>
              <App />
            </ProtectedRoute>
          }
        >
          <Route path="vendor/dashboard" element={<UploadPage />} />
          <Route path="buyer/home" element={<EpisodesPage />} />
          <Route path="episodes" element={<EpisodesPage />} />
          <Route path="episode/:id" element={<EpisodePage />} />
          <Route path="branding" element={<BrandingPage />} />
          <Route path="video" element={<VideoGeneratePage />} />
          <Route path="schedule" element={<ComingSoonPage />} />
          <Route path="analytics" element={<ComingSoonPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
);
