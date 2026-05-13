import { useState, useEffect } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import './Turnos.css';
import Swal from 'sweetalert2';
import Paginacion from './Paginacion';
import './Paginacion.css';
import { FaEdit } from 'react-icons/fa';
 
const API_URL = 'http://localhost:3000';
const ITEMS_POR_PAGINA = 10;
 
const Turnos = () => {
    const [turnos, setTurnos] = useState([]);
    const [todosLosTurnos, setTodosLosTurnos] = useState([]);
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [turnoEditando, setTurnoEditando] = useState(null); // null = crear, objeto = editar
    const [error, setError] = useState(null);
    const [pacientes, setPacientes] = useState([]);
    const [usuarios, setUsuarios] = useState([]);
    const [horariosDisponibles, setHorariosDisponibles] = useState([]);
    const [horariosOcupados, setHorariosOcupados] = useState([]);
    const [loading, setLoading] = useState(false);
    const [busquedaPaciente, setBusquedaPaciente] = useState('');
    const [paginaActual, setPaginaActual] = useState(1);
    const [formData, setFormData] = useState({
        id_paciente: '',
        id_usuario: '',
        fecha: '',
        hora: '',
        motivo: '',
    });
 
    const token = localStorage.getItem('token');
 
    const obtenerTurnos = async () => {
        try {
            const response = await fetch(`${API_URL}/turno`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!response.ok) { setTurnos([]); setTodosLosTurnos([]); return; }
            const data = await response.json();
            const lista = Array.isArray(data) ? data : [];
            setTurnos(lista);
            setTodosLosTurnos(lista);
            setPaginaActual(1);
        } catch (err) {
            setError('Error al cargar turnos');
            setTurnos([]);
            setTodosLosTurnos([]);
        }
    };
 
    const obtenerPacientes = async () => {
        try {
            const response = await fetch(`${API_URL}/paciente`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!response.ok) return;
            const data = await response.json();
            setPacientes(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('Error al cargar pacientes');
        }
    };
 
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
 
    const obtenerHorariosDisponibles = async (idUsuario, fecha, idTurnoExcluir = null) => {
        if (!idUsuario || !fecha) return;
        setLoading(true);
        try {
            const [resDisponibles, resOcupados] = await Promise.all([
                fetch(`${API_URL}/horario/${Number(idUsuario)}/disponibles?fecha=${fecha}`, {
                    headers: { Authorization: `Bearer ${token}` },
                }),
                fetch(`${API_URL}/turno/ocupados?idUsuario=${Number(idUsuario)}&fecha=${fecha}`, {
                    headers: { Authorization: `Bearer ${token}` },
                }),
            ]);
            const disponibles = await resDisponibles.json();
            const ocupados = await resOcupados.json();
            let ocupadosNormalizados = Array.isArray(ocupados) ? ocupados.map(h => h.substring(0, 5)) : [];
 
            // Si estamos editando, excluimos la hora actual del turno para que aparezca disponible
            if (idTurnoExcluir) {
                const turnoActual = turnos.find(t => t.id === idTurnoExcluir);
                if (turnoActual) {
                    ocupadosNormalizados = ocupadosNormalizados.filter(h => h !== turnoActual.hora.substring(0, 5));
                }
            }
 
            setHorariosDisponibles(Array.isArray(disponibles) ? disponibles : []);
            setHorariosOcupados(ocupadosNormalizados);
        } catch (err) {
            console.error('Error al cargar horarios');
        } finally {
            setLoading(false);
        }
    };
 
    useEffect(() => {
        obtenerTurnos();
        obtenerPacientes();
        obtenerUsuarios();
 
        const handleBuscar = (e) => {
            const valor = e.detail;
            if (valor.trim() === '') {
                obtenerTurnos();
                return;
            }
            const q = valor.toLowerCase();
            setTodosLosTurnos(prev => {
                const filtrados = prev.filter(t =>
                    t.paciente?.nombre?.toLowerCase().includes(q) ||
                    t.paciente?.apellido?.toLowerCase().includes(q) ||
                    `${t.paciente?.nombre} ${t.paciente?.apellido}`.toLowerCase().includes(q) ||
                    t.usuario?.nombre?.toLowerCase().includes(q) ||
                    t.motivo?.toLowerCase().includes(q)
                );
                setTurnos(filtrados);
                setPaginaActual(1);
                return prev;
            });
        };
 
        const handleNuevo = () => abrirFormularioCrear();
        window.addEventListener('buscar', handleBuscar);
        window.addEventListener('nuevoTurno', handleNuevo);
        return () => {
            window.removeEventListener('buscar', handleBuscar);
            window.removeEventListener('nuevoTurno', handleNuevo);
        };
    }, []);
 
    const abrirFormularioCrear = () => {
        setTurnoEditando(null);
        setFormData({ id_paciente: '', id_usuario: '', fecha: '', hora: '', motivo: '' });
        setBusquedaPaciente('');
        setHorariosDisponibles([]);
        setHorariosOcupados([]);
        setMostrarFormulario(true);
    };
 
    const abrirFormularioEditar = (turno) => {
        setTurnoEditando(turno);
        setFormData({
            id_paciente: turno.paciente?.id || '',
            id_usuario: turno.usuario?.id || '',
            fecha: turno.fecha || '',
            hora: turno.hora?.substring(0, 5) || '',
            motivo: turno.motivo || '',
        });
        setBusquedaPaciente(`${turno.paciente?.nombre} ${turno.paciente?.apellido}`);
        if (turno.usuario?.id && turno.fecha) {
            obtenerHorariosDisponibles(turno.usuario.id, turno.fecha, turno.id);
        }
        setMostrarFormulario(true);
    };
 
    const cerrarFormulario = () => {
        setMostrarFormulario(false);
        setTurnoEditando(null);
        setFormData({ id_paciente: '', id_usuario: '', fecha: '', hora: '', motivo: '' });
        setBusquedaPaciente('');
        setHorariosDisponibles([]);
        setHorariosOcupados([]);
    };
 
    const handleChange = async (e) => {
        const { name, value } = e.target;
        const nuevosData = { ...formData, [name]: value };
        setFormData(nuevosData);
        if (name === 'id_usuario' && nuevosData.fecha) {
            await obtenerHorariosDisponibles(value, nuevosData.fecha, turnoEditando?.id);
        }
        if (name === 'fecha' && nuevosData.id_usuario) {
            await obtenerHorariosDisponibles(nuevosData.id_usuario, value, turnoEditando?.id);
        }
    };
 
    const handleDateClick = (info) => {
        const date = new Date(info.dateStr + 'T00:00:00');
        const diaSemana = date.getDay();
        if (diaSemana === 0 || diaSemana === 6) {
            Swal.fire({
                title: 'Día no disponible',
                text: 'No hay atención los fines de semana.',
                icon: 'warning',
                draggable: true,
            });
            return;
        }
        const nuevosData = { ...formData, fecha: info.dateStr, hora: '' };
        setFormData(nuevosData);
        if (nuevosData.id_usuario) {
            obtenerHorariosDisponibles(Number(nuevosData.id_usuario), info.dateStr, turnoEditando?.id);
        }
    };
 
    const handleSeleccionarHora = (hora) => {
        setFormData({ ...formData, hora });
    };
 
    const handleCrear = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch(`${API_URL}/turno`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({
                    ...formData,
                    id_paciente: Number(formData.id_paciente),
                    id_usuario: Number(formData.id_usuario),
                }),
            });
            if (!response.ok) throw new Error();
            cerrarFormulario();
            obtenerTurnos();
            Swal.fire({ title: '¡Turno confirmado!', icon: 'success', draggable: true });
        } catch (err) {
            Swal.fire({ title: 'Error', text: 'No se pudo crear el turno.', icon: 'error', draggable: true });
        }
    };
 
    const handleEditar = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch(`${API_URL}/turno/${turnoEditando.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({
                    paciente: { id: Number(formData.id_paciente) },
                    usuario: { id: Number(formData.id_usuario) },
                    fecha: formData.fecha,
                    hora: formData.hora,
                    motivo: formData.motivo,
                }),
            });
            if (!response.ok) throw new Error();
            cerrarFormulario();
            obtenerTurnos();
            Swal.fire({ title: '¡Turno actualizado!', icon: 'success', draggable: true });
        } catch (err) {
            Swal.fire({ title: 'Error', text: 'No se pudo actualizar el turno.', icon: 'error', draggable: true });
        }
    };
 
    const handleCancelar = async (id) => {
        const resultado = await Swal.fire({
            title: '¿Cancelar turno?',
            text: 'El turno pasará al historial como cancelado.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#e74c3c',
            cancelButtonColor: '#95a5a6',
            confirmButtonText: 'Sí, cancelar',
            cancelButtonText: 'Volver',
        });
 
        if (!resultado.isConfirmed) return;
 
        try {
            await fetch(`${API_URL}/turno/${id}/cancelar`, {
                method: 'PUT',
                headers: { Authorization: `Bearer ${token}` },
            });
            obtenerTurnos();
            Swal.fire({ title: '¡Turno cancelado!', icon: 'success', draggable: true });
        } catch (err) {
            Swal.fire({ title: 'Error', text: 'No se pudo cancelar el turno.', icon: 'error', draggable: true });
        }
    };
 
    const formatearFecha = (fecha) => {
        if (!fecha) return '-';
        const [year, month, day] = fecha.split('-');
        return `${day}/${month}/${year}`;
    };
 
    const obtenerNombreDia = (fecha) => {
        if (!fecha) return '';
        const date = new Date(fecha + 'T00:00:00');
        const dias = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
        return dias[date.getDay()];
    };
 
    const pacientesFiltrados = pacientes.filter(p =>
        `${p.nombre} ${p.apellido}`.toLowerCase().includes(busquedaPaciente.toLowerCase()) ||
        p.dni.includes(busquedaPaciente)
    );
 
    const totalPaginas = Math.ceil(turnos.length / ITEMS_POR_PAGINA);
    const turnosPagina = turnos.slice(
        (paginaActual - 1) * ITEMS_POR_PAGINA,
        paginaActual * ITEMS_POR_PAGINA
    );
 
    const esEdicion = turnoEditando !== null;
 
    return (
        <div>
            {error && <div className="message error">{error}</div>}
 
            {mostrarFormulario && (
                <div className="modal-overlay">
                    <div className="modal modal-turno-grande">
                        <h3>{esEdicion ? 'Editar Turno' : 'Sacar Turno'}</h3>
                        <form onSubmit={esEdicion ? handleEditar : handleCrear}>
                            <div className="form-group">
                                <label>Paciente</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Buscar paciente por nombre o DNI..."
                                    value={busquedaPaciente}
                                    onChange={(e) => {
                                        setBusquedaPaciente(e.target.value);
                                        setFormData({ ...formData, id_paciente: '' });
                                    }}
                                />
                                {busquedaPaciente && !formData.id_paciente && (
                                    <div className="dropdown-pacientes">
                                        {pacientesFiltrados.length === 0 ? (
                                            <div className="dropdown-item">No se encontraron pacientes</div>
                                        ) : (
                                            pacientesFiltrados.map(p => (
                                                <div
                                                    key={p.id}
                                                    className="dropdown-item"
                                                    onClick={() => {
                                                        setFormData({ ...formData, id_paciente: p.id });
                                                        setBusquedaPaciente(`${p.nombre} ${p.apellido}`);
                                                    }}
                                                >
                                                    {p.nombre} {p.apellido} - DNI: {p.dni}
                                                </div>
                                            ))
                                        )}
                                    </div>
                                )}
                            </div>
 
                            <div className="form-group">
                                <label>Dentista</label>
                                <select
                                    name="id_usuario"
                                    className="form-control"
                                    value={formData.id_usuario}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">Seleccionar dentista...</option>
                                    {usuarios.map(u => (
                                        <option key={u.id} value={u.id}>{u.nombre} ({u.rol})</option>
                                    ))}
                                </select>
                            </div>
 
                            <div className="form-group">
                                <label>Motivo</label>
                                <textarea
                                    name="motivo"
                                    className="form-control"
                                    rows="3"
                                    value={formData.motivo}
                                    onChange={handleChange}
                                    placeholder="Ej: Limpieza dental, extracción, consulta general..."
                                    style={{ fontFamily: "'Segoe UI', sans-serif" }}
                                />
                            </div>
 
                            <div className="form-group">
                                <label>Seleccioná una fecha</label>
                                <div className="calendario-wrapper">
                                    <FullCalendar
                                        plugins={[dayGridPlugin, interactionPlugin]}
                                        initialView="dayGridMonth"
                                        dateClick={handleDateClick}
                                        height="auto"
                                        locale="es"
                                        initialDate={formData.fecha || new Date().toISOString().split('T')[0]}
                                        validRange={{ start: new Date().toISOString().split('T')[0] }}
                                    />
                                </div>
                                {formData.fecha && (
                                    <p style={{ marginTop: '8px', fontSize: '14px', color: '#555' }}>
                                        Fecha seleccionada: <strong>{obtenerNombreDia(formData.fecha)} {formatearFecha(formData.fecha)}</strong>
                                    </p>
                                )}
                            </div>
 
                            {formData.fecha && (
                                <div className="modal-turno-horarios">
                                    <h4>Horarios disponibles - {obtenerNombreDia(formData.fecha)} {formatearFecha(formData.fecha)}</h4>
                                    {loading ? (
                                        <p>Cargando horarios...</p>
                                    ) : horariosDisponibles.length === 0 ? (
                                        <p className="no-horarios">No hay horarios disponibles para este día</p>
                                    ) : (
                                        <div className="horarios-grid">
                                            {horariosDisponibles.map(h => {
                                                const ocupado = horariosOcupados.includes(h);
                                                return (
                                                    <button
                                                        key={h}
                                                        type="button"
                                                        className={`horario-btn ${formData.hora === h ? 'activo' : ''} ${ocupado ? 'ocupado' : ''}`}
                                                        onClick={() => !ocupado && handleSeleccionarHora(h)}
                                                        disabled={ocupado}
                                                    >
                                                        {h}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            )}
 
                            <div className="modal-botones">
                                <button type="submit" className="btn-submit" disabled={!formData.hora || !formData.id_paciente}>
                                    {esEdicion ? 'Guardar Cambios' : 'Confirmar Turno'}
                                </button>
                                <button type="button" className="btn-volver" onClick={cerrarFormulario}>Cancelar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
 
            <table className="tabla-pacientes">
                <thead>
                    <tr>
                        <th>Paciente</th>
                        <th>Dentista</th>
                        <th>Fecha</th>
                        <th>Hora</th>
                        <th>Motivo</th>
                        <th>Estado</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    {turnosPagina.length === 0 ? (
                        <tr>
                            <td colSpan="7" style={{ textAlign: 'center', color: 'black' }}>No hay turnos registrados</td>
                        </tr>
                    ) : (
                        turnosPagina.map(t => (
                            <tr key={t.id}>
                                <td>{t.paciente?.nombre} {t.paciente?.apellido}</td>
                                <td>{t.usuario?.nombre}</td>
                                <td>{formatearFecha(t.fecha)}</td>
                                <td>{t.hora}</td>
                                <td>{t.motivo || '-'}</td>
                                <td>
                                    <span className={`estado-badge estado-${t.estado}`}>{t.estado}</span>
                                </td>
                                <td>
                                    <div className="acciones-cell">
                                        <button onClick={() => abrirFormularioEditar(t)} className="btn-info">
                                            <FaEdit />
                                        </button>
                                        <button onClick={() => handleCancelar(t.id)} className="btn-eliminar">Cancelar</button>
                                    </div>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
 
            <Paginacion
                paginaActual={paginaActual}
                totalPaginas={totalPaginas}
                onCambiarPagina={setPaginaActual}
            />
        </div>
    );
};
 
export default Turnos;