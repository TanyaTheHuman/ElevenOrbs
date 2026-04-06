import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import VoiceStudioPage from "./pages/VoiceStudioPage";
import PlaygroundPage from "./pages/PlaygroundPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<VoiceStudioPage />} />
        <Route path="/lab" element={<PlaygroundPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
