import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import './Estadisticas.css';
 
const API_URL = 'http://localhost:3000';
const COLORES = ['#2980b9', '#e74c3c', '#f39c12', '#27ae60', '#8e44ad', '#16a085'];
const ANO_ACTUAL = new Date().getFullYear();
 
const Estadisticas = () => {
    const [datos, setDatos] = useState(null);
    const [loadingGeneral, setLoadingGeneral] = useState(true);
 
    const [estados, setEstados] = useState([]);
    const [loadingEstados, setLoadingEstados] = useState(false);
 
    const [usuarios, setUsuarios] = useState([]);
    const [usuarioSeleccionado, setUsuarioSeleccionado] = useState('');
    const [anioSeleccionado, setAnioSeleccionado] = useState(ANO_ACTUAL);
 
    const token = localStorage.getItem('token');
 
    const obtenerUsuarios = async () => {
        try {
            const response = await fetch(`${API_URL}/usuario`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!response.ok) return;
            const data = await response.json();
            setUsuarios(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('Error al cargar usuarios');
        }
    };
 
    // Carga los datos generales (tarjetas, por mes, por dentista) filtrando solo por año
    const obtenerDatosGenerales = async (anio) => {
        setLoadingGeneral(true);
        try {
            const response = await fetch(`${API_URL}/turno/estadisticas?anio=${anio}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!response.ok) return;
            const data = await response.json();
            setDatos(data);
        } catch (err) {
            console.error('Error al cargar estadísticas generales');
        } finally {
            setLoadingGeneral(false);
        }
    };
 
    // Carga solo los estados, filtrando por usuario
    const obtenerEstados = async (idUsuario) => {
        setLoadingEstados(true);
        try {
            const params = idUsuario ? `?idUsuario=${idUsuario}` : '';
            const response = await fetch(`${API_URL}/turno/estadisticas/estados${params}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!response.ok) return;
            const data = await response.json();
            setEstados(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('Error al cargar estados');
        } finally {
            setLoadingEstados(false);
        }
    };
 
    useEffect(() => {
        obtenerUsuarios();
        obtenerDatosGenerales(ANO_ACTUAL);
        obtenerEstados('');
    }, []);
 
    // Cuando cambia el año, solo recarga los datos generales
    useEffect(() => {
        obtenerDatosGenerales(anioSeleccionado);
    }, [anioSeleccionado]);
 
    // Cuando cambia el usuario, solo recarga los estados
    useEffect(() => {
        obtenerEstados(usuarioSeleccionado);
    }, [usuarioSeleccionado]);
 
    const opcionesAnio = [];
    for (let y = 2023; y <= ANO_ACTUAL + 1; y++) {
        opcionesAnio.push(y);
    }
 
    if (loadingGeneral) return <div className="estadisticas-loading">Cargando estadísticas...</div>;
    if (!datos) return <div className="estadisticas-loading">No hay datos disponibles</div>;
 
    return (
        <div className="estadisticas-container">
            <h2 className="estadisticas-titulo">Estadísticas del Consultorio</h2>
 
            {/* TARJETAS RESUMEN — datos generales, sin filtro */}
            <div className="estadisticas-tarjetas">
                <div className="estadistica-tarjeta azul">
                    <span className="estadistica-numero">{datos.totales.todos}</span>
                    <span className="estadistica-label">Total Turnos</span>
                </div>
                <div className="estadistica-tarjeta verde">
                    <span className="estadistica-numero">{datos.estados.find(e => e.nombre === 'Completados')?.valor || 0}</span>
                    <span className="estadistica-label">Completados</span>
                </div>
                <div className="estadistica-tarjeta rojo">
                    <span className="estadistica-numero">{datos.estados.find(e => e.nombre === 'Cancelados')?.valor || 0}</span>
                    <span className="estadistica-label">Cancelados</span>
                </div>
                <div className="estadistica-tarjeta naranja">
                    <span className="estadistica-numero">{datos.estados.find(e => e.nombre === 'Pendientes')?.valor || 0}</span>
                    <span className="estadistica-label">Pendientes</span>
                </div>
            </div>
 
            <div className="estadisticas-graficos">
 
                {/* GRAFICO TURNOS POR MES — filtro solo por año */}
                <div className="estadisticas-grafico-card full-width">
                    <div className="grafico-header">
                        <h3>Turnos por Mes</h3>
                        <select
                            className="filtro-select"
                            value={anioSeleccionado}
                            onChange={(e) => setAnioSeleccionado(Number(e.target.value))}
                        >
                            {opcionesAnio.map(y => (
                                <option key={y} value={y}>{y}</option>
                            ))}
                        </select>
                    </div>
                    {datos.porMes.every(m => m.total === 0) ? (
                        <p className="sin-datos">Sin datos para {anioSeleccionado}</p>
                    ) : (
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={datos.porMes}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="mes" />
                                <YAxis allowDecimals={false} />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="total" fill="#2980b9" name="Turnos" />
                            </BarChart>
                        </ResponsiveContainer>
                    )}
                </div>
 
                {/* GRAFICO ESTADO DE TURNOS — filtro solo por usuario */}
                <div className="estadisticas-grafico-card">
                    <div className="grafico-header">
                        <h3>Estado de Turnos</h3>
                        <select
                            className="filtro-select"
                            value={usuarioSeleccionado}
                            onChange={(e) => setUsuarioSeleccionado(e.target.value)}
                        >
                            <option value="">Todos los dentistas</option>
                            {usuarios.map(u => (
                                <option key={u.id} value={u.id}>{u.nombre}</option>
                            ))}
                        </select>
                    </div>
                    {loadingEstados ? (
                        <p className="sin-datos">Cargando...</p>
                    ) : estados.every(e => e.valor === 0) ? (
                        <p className="sin-datos">Sin datos disponibles</p>
                    ) : (
                        <ResponsiveContainer width="100%" height={250}>
                            <PieChart>
                                <Pie
                                    data={estados}
                                    dataKey="valor"
                                    nameKey="nombre"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={90}
                                    label={({ nombre, valor }) => `${nombre}: ${valor}`}
                                >
                                    {estados.map((_, index) => (
                                        <Cell key={index} fill={COLORES[index % COLORES.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    )}
                </div>
 
                {/* GRAFICO TURNOS POR DENTISTA — sin filtro */}
                <div className="estadisticas-grafico-card">
                    <h3>Turnos por Dentista</h3>
                    {datos.porDentista.length === 0 ? (
                        <p className="sin-datos">Sin datos disponibles</p>
                    ) : (
                        <ResponsiveContainer width="100%" height={250}>
                            <PieChart>
                                <Pie
                                    data={datos.porDentista}
                                    dataKey="total"
                                    nameKey="nombre"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={90}
                                    label={({ nombre, total }) => `${nombre}: ${total}`}
                                >
                                    {datos.porDentista.map((_, index) => (
                                        <Cell key={index} fill={COLORES[index % COLORES.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    )}
                </div>
 
            </div>
        </div>
    );
};
 
export default Estadisticas;