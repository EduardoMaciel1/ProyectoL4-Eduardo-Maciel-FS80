import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './modulos/autenticacion/AuthProvider';
import { RutaProtegida } from './rutas/RutaProtegida';
import { RutaPublica } from './rutas/RutaPublica';
import { Login } from './paginas/Login';
import { Registro } from './paginas/Registro';
import { Tareas } from './paginas/Tareas';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/login"
            element={
              <RutaPublica>
                <Login />
              </RutaPublica>
            }
          />
          <Route
            path="/registro"
            element={
              <RutaPublica>
                <Registro />
              </RutaPublica>
            }
          />
          <Route
            path="/dashboard"
            element={
              <RutaProtegida>
                <Tareas vista="dashboard" />
              </RutaProtegida>
            }
          />
          <Route
            path="/tareas"
            element={
              <RutaProtegida>
                <Tareas vista="tareas" />
              </RutaProtegida>
            }
          />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;