import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout/Layout.tsx';
import Home from './pages/Home/Home.tsx';
import Projects from './pages/Projects/Projects.tsx';
import Gallery from './pages/Gallery/Gallery.tsx';

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="projects" element={<Projects />} />
        <Route path="gallery" element={<Gallery />} />
        {/* Old links and unknown paths go home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
