import { Routes, Route, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import './App.css';
import IniciarSesion from './IniciarSesion';
import CrearCuenta from './CrearCuenta';
import { logout } from './services/auth.service';
import dienteFull from './assets/DienteFull.png';
import Pacientes from './Pacientes';
import PerfilPaciente from './PerfilPaciente';
import Usuarios from './Usuarios';
import Turnos from './Turnos';
import Estadisticas from './Estadisticas';
import { FaTooth, FaCalendarAlt, FaUserMd, FaLock, FaSignOutAlt, FaSearch, FaChartBar } from 'react-icons/fa';
import Swal from 'sweetalert2';

const API_URL = 'http://localhost:3000';

function Home({ usuario, rol, handleLogout, navigate }) {
  const [seccionActiva, setSeccionActiva] = useState(null);
  const [contadores, setContadores] = useState({ pacientes: 0, turnos: 0, usuarios: 0 });
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!token) return;

    const fetchContadores = async () => {
      try {
        const [resPacientes, resUsuarios, resTurnos] = await Promise.all([
          fetch(`${API_URL}/paciente`, { headers: { Authorization: `Bearer ${token}` } }),
          fetch(`${API_URL}/usuario`, { headers: { Authorization: `Bearer ${token}` } }),
          fetch(`${API_URL}/turno`, { headers: { Authorization: `Bearer ${token}` } }),
        ]);
        const pacientes = await resPacientes.json();
        const usuarios = await resUsuarios.json();
        const turnos = await resTurnos.json();
        setContadores({
          pacientes: Array.isArray(pacientes) ? pacientes.length : 0,
          turnos: Array.isArray(turnos) ? turnos.length : 0,
          usuarios: Array.isArray(usuarios) ? usuarios.length : 0,
        });
      } catch (err) {
        console.error('Error al cargar contadores');
      }
    };

    fetchContadores();
  }, [token]);

  const iniciales = usuario ? usuario.charAt(0).toUpperCase() : '';

  const renderContenido = () => {
    if (!seccionActiva) return null;
    if (seccionActiva === 'pacientes') return <Pacientes />;
    if (seccionActiva === 'turnos') return <Turnos />;
    if (seccionActiva === 'usuarios') return <Usuarios />;
    if (seccionActiva === 'estadisticas') return <Estadisticas />;
  };

  return (
    <div className="panel-container">
      <nav className="navbar">
        <span className="navbar-titulo"><FaTooth /> Portal Odontológico</span>
        {usuario ? (
          <div className="navbar-derecha">
            <div className="avatar">{iniciales}</div>
            <span className="navbar-saludo">Bienvenido, {usuario}</span>
            <button onClick={handleLogout}><FaSignOutAlt /> Cerrar Sesión</button>
          </div>
        ) : (
          <button onClick={() => navigate('/login')}>Iniciar Sesión</button>
        )}
      </nav>

      <div className="hero">
        <img src={dienteFull} alt="Logo" className="hero-imagen" />
        <h2>CONSULTORIO ODONTOLOGICO</h2>
        <p> - Cristina Bruno - Jimena Calderon -</p>
      </div>

      <div className="panel-inferior">
        {!usuario ? (
          <div className="bloqueado">
            <p className="texto-bloqueado"><FaLock /> Inicie Sesión Para Desbloquear</p>
            <button className="btn-activo" onClick={() => navigate('/login')}>
              Iniciar Sesión
            </button>
          </div>
        ) : (
          <div className="parent">
            <div className="div1 sidebar">
              <div className="sidebar-consultorio">
                <span>Consultorio</span>
              </div>
              <hr className="sidebar-separador" />

              <button
                className={`sidebar-btn ${seccionActiva === 'pacientes' ? 'activo' : ''}`}
                onClick={() => setSeccionActiva('pacientes')}
              >
                <FaTooth /> Pacientes
                <span className="sidebar-contador">{contadores.pacientes}</span>
              </button>
              <button
                className={`sidebar-btn ${seccionActiva === 'turnos' ? 'activo' : ''}`}
                onClick={() => setSeccionActiva('turnos')}
              >
                <FaCalendarAlt /> Turnos
                <span className="sidebar-contador">{contadores.turnos}</span>
              </button>
              <button
                className={`sidebar-btn ${seccionActiva === 'estadisticas' ? 'activo' : ''}`}
                onClick={() => setSeccionActiva('estadisticas')}
              >
                <FaChartBar /> Estadísticas
              </button>
              {rol === 'administrador' && (
                <button
                  className={`sidebar-btn ${seccionActiva === 'usuarios' ? 'activo' : ''}`}
                  onClick={() => setSeccionActiva('usuarios')}
                >
                  <FaUserMd /> Usuarios
                  <span className="sidebar-contador">{contadores.usuarios}</span>
                </button>
              )}
            </div>

            <div className="div2">
              {seccionActiva && seccionActiva !== 'estadisticas' && (
                <div className="input-buscar-wrapper">
                  <FaSearch />
                  <input
                    type="text"
                    placeholder={`Buscar en ${seccionActiva}...`}
                    className="input-buscar"
                    onChange={(e) => {
                      const event = new CustomEvent('buscar', { detail: e.target.value });
                      window.dispatchEvent(event);
                    }}
                  />
                </div>
              )}
            </div>

            <div className="div3">
              {seccionActiva === 'pacientes' && (
                <button
                  className="btn-activo"
                  onClick={() => {
                    const event = new CustomEvent('nuevoPaciente');
                    window.dispatchEvent(event);
                  }}
                >
                  + Nuevo Paciente
                </button>
              )}
              {seccionActiva === 'turnos' && (
                <button
                  className="btn-activo"
                  onClick={() => {
                    const event = new CustomEvent('nuevoTurno');
                    window.dispatchEvent(event);
                  }}
                >
                  + Sacar Turno
                </button>
              )}
              {seccionActiva === 'usuarios' && (
                <button
                  className="btn-activo"
                  onClick={() => {
                    const event = new CustomEvent('nuevoUsuario');
                    window.dispatchEvent(event);
                  }}
                >
                  + Crear Usuario
                </button>
              )}
            </div>

            <div className="div4">
              {seccionActiva ? (
                <div className="fade-in" key={seccionActiva}>
                  {renderContenido()}
                </div>
              ) : (
                <div className="contenido-vacio">
                  <p>Seleccioná una sección del menú</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function App() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);
  const [rol, setRol] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const nombre = localStorage.getItem('nombre');
    const rolGuardado = localStorage.getItem('rol');
    if (token && nombre) {
      setUsuario(nombre);
      setRol(rolGuardado);
    }
  }, []);

  const handleLogout = () => {
    Swal.fire({
      title: '¿Cerrar sesión?',
      text: '¿Estás seguro que querés salir?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, salir',
      cancelButtonText: 'Cancelar',
    }).then((result) => {
      if (result.isConfirmed) {
        logout();
        setUsuario(null);
        setRol(null);
        Swal.fire({
          position: 'top-end',
          icon: 'success',
          title: 'Sesión cerrada',
          showConfirmButton: false,
          timer: 1500,
        });
      }
    });
  };

  const handleLogin = (nombre, rolUsuario) => {
    setUsuario(nombre);
    setRol(rolUsuario);
  };

  return (
    <div className="App">
      <Routes>
        <Route path="/" element={<Home usuario={usuario} rol={rol} handleLogout={handleLogout} navigate={navigate} />} />
        <Route path="/login" element={<IniciarSesion onLogin={handleLogin} />} />
        <Route path="/register" element={<CrearCuenta />} />
        <Route path="/pacientes/:id" element={<PerfilPaciente />} />
      </Routes>
    </div>
  );
}

export default App;