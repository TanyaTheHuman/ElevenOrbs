import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import VoiceShellLayout from "./layouts/VoiceShellLayout";
import VoiceStudioPage from "./pages/VoiceStudioPage";
import PlaygroundPage from "./pages/PlaygroundPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<VoiceShellLayout />}>
          <Route path="/lab" element={<PlaygroundPage />} />
          <Route path="/studio" element={<VoiceStudioPage />} />
        </Route>
        <Route path="/" element={<Navigate to="/lab" replace />} />
        <Route path="*" element={<Navigate to="/lab" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
