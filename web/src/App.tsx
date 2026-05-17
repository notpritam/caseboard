import { Routes, Route } from "react-router-dom";
import Landing from "./routes/landing";
import Play from "./routes/play";
import Board from "./routes/board";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/play/:sessionId" element={<Play />} />
      <Route path="/board/:slug" element={<Board />} />
    </Routes>
  );
}
