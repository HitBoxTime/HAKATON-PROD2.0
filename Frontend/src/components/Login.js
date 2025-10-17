import React, { useState } from 'react';
import { authAPI } from '../services/api';

const Login = ({ onSwitchToRegister, onLoginSuccess }) => {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [checkingPhone, setCheckingPhone] = useState(false);
  const [userExists, setUserExists] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handlePhoneCheck = async () => {
    if (!phone.trim()) {
      setError('Введите номер телефона');
      return;
    }

    setCheckingPhone(true);
    setError('');

    try {
      const response = await authAPI.checkPhone(phone);
      setUserExists(response.data.exists);
    } catch (error) {
      setError(error.response?.data?.error || 'Ошибка при проверке номера телефона');
    } finally {
      setCheckingPhone(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    
    if (!phone || !password) {
      setError('Заполните все поля');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await authAPI.login(phone, password);
      localStorage.setItem('authToken', response.data.access_token);
      onLoginSuccess(response.data.user);
    } catch (error) {
      setError(error.response?.data?.error || 'Ошибка при входе');
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneChange = (e) => {
    const value = e.target.value;
    setPhone(value);
    // Сбрасываем состояние при изменении номера
    if (userExists !== null) {
      setUserExists(null);
      setPassword('');
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleLogin}>
        <h2 className="form-title">Вход в систему</h2>
        
        {error && <div className="error-message">{error}</div>}

        <div className="form-group">
          <input
            type="tel"
            className="form-input"
            placeholder="Введите номер телефона (+79991234567)"
            value={phone}
            onChange={handlePhoneChange}
            disabled={loading}
          />
        </div>

        {!userExists && userExists !== null && (
          <div className="toggle-auth">
            <p>Пользователь не найден.</p>
            <span className="toggle-link" onClick={onSwitchToRegister}>
              Зарегистрироваться
            </span>
          </div>
        )}

        {userExists && (
          <>
            <div className="form-group">
              <input
                type={showPassword ? "text" : "password"}
                className="form-input"
                placeholder="Введите пароль"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
              />
            </div>
            
            <div className="form-group">
              <label>
                <input
                  type="checkbox"
                  checked={showPassword}
                  onChange={(e) => setShowPassword(e.target.value)}
                />
                Показать пароль
              </label>
            </div>

            <button 
              type="submit" 
              className="submit-button"
              disabled={loading}
            >
              {loading ? 'Вход...' : 'Войти'}
            </button>
          </>
        )}

        {userExists === null && (
          <button 
            type="button" 
            className="submit-button"
            onClick={handlePhoneCheck}
            disabled={checkingPhone || loading}
          >
            {checkingPhone ? 'Проверка...' : 'Продолжить'}
          </button>
        )}

        {userExists === null && (
          <div className="toggle-auth">
            Нет аккаунта?{' '}
            <span className="toggle-link" onClick={onSwitchToRegister}>
              Зарегистрироваться
            </span>
          </div>
        )}
      </form>
    </div>
  );
};