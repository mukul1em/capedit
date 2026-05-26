import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "./lib/store/auth";
import { ToastViewport } from "./lib/toast";
import { ErrorBoundary } from "./lib/ErrorBoundary";
import { Landing } from "./screens/Landing";
import { Auth } from "./screens/Auth";
import { Onboarding } from "./screens/Onboarding";
import { Shell } from "./screens/_Shell";
import { Home } from "./screens/Home";
import { Projects } from "./screens/Projects";
import { Templates } from "./screens/Templates";
import { BrandKit } from "./screens/BrandKit";
import { Settings } from "./screens/Settings";
import { Billing } from "./screens/Billing";
import { Upload } from "./screens/Upload";
import { Editor } from "./screens/Editor";
import { ExportPage } from "./screens/Export";
import { Share } from "./screens/Share";

function Protected({ children }: { children: React.ReactNode }) {
  const user = useAuth((s) => s.user);
  const loc = useLocation();
  if (!user) return <Navigate to="/auth" replace state={{ from: loc.pathname }} />;
  if (!user.onboarded && loc.pathname !== "/onboarding")
    return <Navigate to="/onboarding" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <ErrorBoundary scope="app">
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/auth" element={<Auth />} />
        <Route
          path="/onboarding"
          element={
            <Protected>
              <Onboarding />
            </Protected>
          }
        />
        <Route
          element={
            <Protected>
              <Shell />
            </Protected>
          }
        >
          <Route path="/home" element={<Home />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:folder" element={<Projects />} />
          <Route path="/templates" element={<Templates />} />
          <Route path="/brand" element={<BrandKit />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/settings/billing" element={<Billing />} />
        </Route>
        <Route
          path="/new"
          element={
            <Protected>
              <Upload />
            </Protected>
          }
        />
        <Route
          path="/edit/:projectId"
          element={
            <Protected>
              <Editor />
            </Protected>
          }
        />
        <Route
          path="/edit/:projectId/export"
          element={
            <Protected>
              <ExportPage />
            </Protected>
          }
        />
        <Route path="/share/:shareId" element={<Share />} />
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>
      <ToastViewport />
    </ErrorBoundary>
  );
}
