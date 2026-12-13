import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

window.React = React;
import('./App.jsx').then(() => {
  const root = createRoot(document.getElementById('root'));
  root.render(React.createElement(window.DameonLandingApp));
});
