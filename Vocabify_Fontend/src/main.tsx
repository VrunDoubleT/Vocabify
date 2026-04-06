import {StrictMode} from 'react'
import {createRoot} from 'react-dom/client'
import App from './App.tsx'
import {BrowserRouter} from 'react-router-dom'
import ModalProvider from './contexts/ModalContext.tsx'
import {NotificationProvider} from './contexts/NotificationContext.tsx'
import {ConfirmProvider} from './contexts/ConfirmContext.tsx'

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <BrowserRouter>
            <NotificationProvider>
                <ConfirmProvider>
                    <ModalProvider>
                        <App />
                    </ModalProvider>
                </ConfirmProvider>
            </NotificationProvider>
        </BrowserRouter>
    </StrictMode>
)
