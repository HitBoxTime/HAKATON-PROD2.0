import React from 'react';

const AppLogo = ({ logoUrl, onLogoChange }) => {
  const handleLogoUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        onLogoChange(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="logo-upload">
      <img 
        src={logoUrl} 
        alt="App Logo" 
        className="app-logo"
      />
      <input
        type="file"
        accept="image/*"
        onChange={handleLogoUpload}
        style={{ display: 'none' }}
        id="logo-upload"
      />
      <label htmlFor="logo-upload" className="logo-upload-button">
        Сменить лого
      </label>
    </div>
  );
};

export default AppLogo;