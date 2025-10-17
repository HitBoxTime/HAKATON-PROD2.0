import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Login from './components/Login';
import Register from './components/Register';
import { authAPI } from './services/api';

const App = () => {
  const [currentView, setCurrentView] = useState('login');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [logoUrl, setLogoUrl] = useState('/logo.png');

  useEffect(() => {
    // Проверяем авторизацию при загрузке приложения
    const token = localStorage.getItem('authToken');
    if (token) {
      checkAuth();
    }
  }, []);

  const checkAuth = async () => {
    try {
      const response = await authAPI.getCurrentUser();
      setIsAuthenticated(true);
      setUser(response.data.user);
    } catch (error) {
      localStorage.removeItem('authToken');
      setIsAuthenticated(false);
      setUser(null);
    }
  };

  const handleLoginSuccess = (userData) => {
    setIsAuthenticated(true);
    setUser(userData);
  };

  const handleRegisterSuccess = (userData) => {
    setIsAuthenticated(true);
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    setIsAuthenticated(false);
    setUser(null);
    setCurrentView('login');
  };

  const handleLogoChange = (newLogoUrl) => {
    setLogoUrl(newLogoUrl);
    // В реальном приложении здесь был бы вызов API для сохранения логотипа
    authAPI.updateLogo(newLogoUrl).catch(console.error);
  };

  if (isAuthenticated && user) {
    return (
      <div className="app">
        <Header logoUrl={logoUrl} onLogoChange={handleLogoChange} />
        <div className="auth-container">
          <h2 className="form-title">Добро пожаловать!</h2>
          <div style={{ textAlign: 'center', marginBottom: '20px' }}>
            <p>Вы вошли как: <strong>{user.full_name}</strong></p>
            <p>Телефон: {user.phone}</p>
            <p>Email: {user.email}</p>
          </div>
          <button className="submit-button" onClick={handleLogout}>
            Выйти
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <Header logoUrl={logoUrl} onLogoChange={handleLogoChange} />
      
      {currentView === 'login' ? (
        <Login 
          onSwitchToRegister={() => setCurrentView('register')}
          onLoginSuccess={handleLoginSuccess}
        />
      ) : (
        <Register 
          onSwitchToLogin={() => setCurrentView('login')}
          onRegisterSuccess={handleRegisterSuccess}
        />
      )}
    </div>
  );
};

export default App;