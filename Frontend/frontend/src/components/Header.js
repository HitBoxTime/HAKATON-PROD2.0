import React from 'react';
import AppLogo from './AppLogo';

const Header = ({ logoUrl, onLogoChange }) => {
  return (
    <div className="header">
      <AppLogo logoUrl={logoUrl} onLogoChange={onLogoChange} />
      <h1 className="app-title">Auth App</h1>
    </div>
  );
};

export default Header;