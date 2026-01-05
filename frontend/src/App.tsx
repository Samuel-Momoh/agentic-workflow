import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { CreateView } from './components/CreateView';
import { LibraryView } from './components/LibraryView';
import { ItemViewer } from './components/ItemViewer';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<CreateView />} />
        <Route path="/library" element={<LibraryView />} />
        <Route path="/view/:id" element={<ItemViewer />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
