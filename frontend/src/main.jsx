import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router'
import { Toaster } from 'react-hot-toast';
import { TimerProvider } from './context/TimerContext';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <TimerProvider>
        <App />
      </TimerProvider>
      <Toaster position="bottom-center" toastOptions={{ style: { background: 'oklch(var(--b1))', color: 'oklch(var(--bc))', border: '1px solid oklch(var(--bc) / 0.12)', borderRadius: '0.9rem' } }} />
    </BrowserRouter>
  </StrictMode>,
)
