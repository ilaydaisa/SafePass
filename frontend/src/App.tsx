import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Vault from './pages/Vault';
import Subscription from './pages/Subscription';
import { useWalletStore } from './store/walletStore';

function App() {
  const { isConnected } = useWalletStore();

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route
          path="/dashboard"
          element={isConnected ? <Dashboard /> : <Navigate to="/" />}
        />
        <Route
          path="/vault"
          element={isConnected ? <Vault /> : <Navigate to="/" />}
        />
        <Route
          path="/subscription"
          element={isConnected ? <Subscription /> : <Navigate to="/" />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
