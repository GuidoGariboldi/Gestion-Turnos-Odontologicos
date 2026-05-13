import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import './PerfilPaciente.css';
import {
    FaTooth, FaUser, FaClipboardList, FaEdit, FaTrash,
    FaCalendarAlt, FaHome, FaFileAlt
} from 'react-icons/fa';
import Swal from 'sweetalert2';

const API_URL = 'http://localhost:3000';

const PerfilPaciente = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const token = localStorage.getItem('token');

    const [paciente, setPaciente] = useState(null);
    const [historial, setHistorial] = useState(null);
    const [historialTurnos, setHistorialTurnos] = useState([]);
    const [turnosActivos, setTurnosActivos] = useState([]);
    const [mostrarHistorial, setMostrarHistorial] = useState(false);
    const [mostrarActualizarPaciente, setMostrarActualizarPaciente] = useState(false);
    const [error, setError] = useState(null);

    const [formHistorial, setFormHistorial] = useState({
        intervencion_quirurgica: false,
        intervencion_quirurgica_detalle: '',
        tratamiento_medico: false,
        tratamiento_medico_detalle: '',
        reaccion_alergica: false,
        reaccion_alergica_detalle: '',
        anestesia_previa: false,
        sangrado_excesivo: false,
        cansancio_escaleras: false,
        fuma: false,
        fuma_detalle: '',
        bebe: false,
        embarazada: false,
        toma_medicamento: false,
        toma_medicamento_detalle: '',
        recibio_radiaciones: false,
    });

    const [formPaciente, setFormPaciente] = useState({
        nombre: '',
        apellido: '',
        dni: '',
        telefono: '',
        obra_social: '',
        fecha_nacimiento: '',
    });

    const obtenerPaciente = async () => {
        try {
            const response = await fetch(`${API_URL}/paciente/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!response.ok) return;
            const data = await response.json();
            setPaciente(data);
            setFormPaciente({
                nombre: data.nombre || '',
                apellido: data.apellido || '',
                dni: data.dni || '',
                telefono: data.telefono || '',
                obra_social: data.obra_social || '',
                fecha_nacimiento: data.fecha_nacimiento || '',
            });
        } catch (err) {
            setError('Error al cargar paciente');
        }
    };

    const obtenerHistorial = async () => {
        try {
            const response = await fetch(`${API_URL}/historial-clinico/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!response.ok) return;
            const data = await response.json();
            setHistorial(data);
            if (data) setFormHistorial(data);
        } catch (err) {
            console.error('Error al cargar historial');
        }
    };

    const obtenerTurnos = async () => {
        try {
            const resTurnos = await fetch(`${API_URL}/turno/paciente/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (resTurnos.ok) {
                const data = await resTurnos.json();
                setTurnosActivos(Array.isArray(data) ? data : []);
            }
            const resHistorial = await fetch(`${API_URL}/turno/historial/paciente/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (resHistorial.ok) {
                const data = await resHistorial.json();
                setHistorialTurnos(Array.isArray(data) ? data : []);
            }
        } catch (err) {
            console.error('Error al cargar turnos');
        }
    };

    useEffect(() => {
        obtenerPaciente();
        obtenerHistorial();
        obtenerTurnos();
    }, []);

    const handleChangeHistorial = (e) => {
        const { name, value, type, checked } = e.target;
        setFormHistorial({ ...formHistorial, [name]: type === 'checkbox' ? checked : value });
    };

    const handleChangePaciente = (e) => {
        const { name, value } = e.target;
        setFormPaciente({ ...formPaciente, [name]: value });
    };

    const handleGuardarHistorial = async (e) => {
        e.preventDefault();
        try {
            const method = historial ? 'PUT' : 'POST';
            const response = await fetch(`${API_URL}/historial-clinico/${id}`, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(formHistorial),
            });
            if (!response.ok) throw new Error();
            await obtenerHistorial();
            setMostrarHistorial(false);
            Swal.fire({
                title: historial ? '¡Historial actualizado!' : '¡Historial guardado!',
                icon: 'success',
                draggable: true,
            });
        } catch (err) {
            Swal.fire({
                title: 'Error',
                text: 'No se pudo guardar el historial clínico.',
                icon: 'error',
                draggable: true,
            });
        }
    };

    const handleActualizarPaciente = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch(`${API_URL}/paciente/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(formPaciente),
            });
            if (!response.ok) throw new Error();
            await obtenerPaciente();
            setMostrarActualizarPaciente(false);
            Swal.fire({
                title: '¡Paciente actualizado!',
                icon: 'success',
                draggable: true,
            });
        } catch (err) {
            Swal.fire({
                title: 'Error',
                text: 'No se pudo actualizar el paciente.',
                icon: 'error',
                draggable: true,
            });
        }
    };

    const handleEliminar = async () => {
        const resultado = await Swal.fire({
            title: '¿Estás seguro?',
            text: `Se eliminarán TODOS los datos de ${paciente?.nombre} ${paciente?.apellido}, incluyendo historial clínico y turnos.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#e74c3c',
            cancelButtonColor: '#95a5a6',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar',
        });

        if (!resultado.isConfirmed) return;

        try {
            const response = await fetch(`${API_URL}/paciente/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!response.ok) throw new Error();
            Swal.fire({
                title: '¡Eliminado!',
                text: 'El paciente fue eliminado correctamente.',
                icon: 'success',
                draggable: true,
            }).then(() => navigate('/'));
        } catch (err) {
            Swal.fire({
                title: 'Error',
                text: 'No se pudo eliminar el paciente.',
                icon: 'error',
                draggable: true,
            });
        }
    };

    const formatearFecha = (fecha) => {
        if (!fecha) return '-';
        const [year, month, day] = fecha.split('-');
        return `${day}/${month}/${year}`;
    };

    const todosLosTurnos = [
        ...turnosActivos.map(t => ({ ...t, fuente: 'activo' })),
        ...historialTurnos.map(t => ({ ...t, fuente: 'historial' })),
    ].sort((a, b) => {
        if (a.fecha < b.fecha) return 1;
        if (a.fecha > b.fecha) return -1;
        return 0;
    });

    if (!paciente) return <div className="perfil-loading">Cargando...</div>;

    return (
        <div className="perfil-wrapper">
            <nav className="navbar">
                <span className="navbar-titulo"><FaTooth /> Portal Odontológico</span>
                <button onClick={() => navigate('/')} className="btn-volver"><FaHome /> Volver al Menú</button>
            </nav>

            <div className="perfil-hero" style={{ position: 'fixed', inset: 0, overflowY: 'auto', padding: '80px 30px 30px 30px', backgroundColor: '#e8f4fd' }}>
                <div className="perfil-content">

                    <div className="perfil-fila-superior">

                        {/* TARJETA PACIENTE */}
                        <div className="perfil-card">
                            <div className="perfil-card-header">
                                <h2><FaUser /> {paciente.nombre} {paciente.apellido}</h2>
                            </div>
                            <div className="perfil-card-datos">
                                <div className="perfil-dato">
                                    <span className="perfil-dato-label">DNI</span>
                                    <span className="perfil-dato-valor">{paciente.dni}</span>
                                </div>
                                <div className="perfil-dato">
                                    <span className="perfil-dato-label">Teléfono</span>
                                    <span className="perfil-dato-valor">{paciente.telefono || '-'}</span>
                                </div>
                                <div className="perfil-dato">
                                    <span className="perfil-dato-label">Obra Social</span>
                                    <span className="perfil-dato-valor">{paciente.obra_social || '-'}</span>
                                </div>
                                <div className="perfil-dato">
                                    <span className="perfil-dato-label">Fecha de Nacimiento</span>
                                    <span className="perfil-dato-valor">{paciente.fecha_nacimiento || '-'}</span>
                                </div>
                            </div>
                            <div className="perfil-historial-btn">
                                {historial ? (
                                    <button className="btn-historial" onClick={() => setMostrarHistorial(true)}>
                                        <FaClipboardList /> Historial Clínico
                                    </button>
                                ) : (
                                    <button className="btn-completar-historial" onClick={() => setMostrarHistorial(true)}>
                                        <FaFileAlt /> Completar Historial Clínico
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* TABLA TURNOS */}
                        <div className="perfil-turnos">
                            <h3><FaCalendarAlt /> Historial de Turnos</h3>
                            <table className="tabla-pacientes">
                                <thead>
                                    <tr>
                                        <th>Fecha</th>
                                        <th>Hora</th>
                                        <th>Dentista</th>
                                        <th>Motivo</th>
                                        <th>Estado</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {todosLosTurnos.length === 0 ? (
                                        <tr>
                                            <td colSpan="5" style={{ textAlign: 'center', color: 'black' }}>No hay turnos registrados</td>
                                        </tr>
                                    ) : (
                                        todosLosTurnos.map((t, index) => (
                                            <tr key={index}>
                                                <td>{formatearFecha(t.fecha)}</td>
                                                <td>{t.hora?.substring(0, 5)}</td>
                                                <td>{t.usuario?.nombre || '-'}</td>
                                                <td>{t.motivo || '-'}</td>
                                                <td>
                                                    <span className={`estado-badge estado-${t.estado}`}>
                                                        {t.estado}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* BOTONES ABAJO */}
                    <div className="perfil-botones-inferiores">
                        <button className="btn-activo" onClick={() => setMostrarActualizarPaciente(true)}><FaEdit /> Actualizar Paciente</button>
                        <button className="btn-eliminar" onClick={handleEliminar}><FaTrash /> Eliminar Paciente</button>
                    </div>

                    {error && <div className="message error">{error}</div>}
                </div>
            </div>

            {/* MODAL HISTORIAL CLINICO */}
            {mostrarHistorial && (
                <div className="modal-overlay">
                    <div className="modal modal-grande">
                        <h3>{historial ? <><FaClipboardList /> Historial Clínico</> : <><FaFileAlt /> Completar Historial Clínico</>}</h3>
                        <form onSubmit={handleGuardarHistorial}>
                            <div className="form-group checkbox-group">
                                <label><input type="checkbox" name="intervencion_quirurgica" checked={formHistorial.intervencion_quirurgica} onChange={handleChangeHistorial} /> ¿Tuvo intervenciones quirúrgicas/hospitalización en los últimos 2 años?</label>
                            </div>
                            {formHistorial.intervencion_quirurgica && (
                                <div className="form-group sub-pregunta">
                                    <label>¿Por qué?</label>
                                    <input type="text" name="intervencion_quirurgica_detalle" className="form-control" value={formHistorial.intervencion_quirurgica_detalle} onChange={handleChangeHistorial} required />
                                </div>
                            )}
                            <div className="form-group checkbox-group">
                                <label><input type="checkbox" name="tratamiento_medico" checked={formHistorial.tratamiento_medico} onChange={handleChangeHistorial} /> ¿Está bajo tratamiento médico por alguna enfermedad?</label>
                            </div>
                            {formHistorial.tratamiento_medico && (
                                <div className="form-group sub-pregunta">
                                    <label>¿Cuál?</label>
                                    <input type="text" name="tratamiento_medico_detalle" className="form-control" value={formHistorial.tratamiento_medico_detalle} onChange={handleChangeHistorial} required />
                                </div>
                            )}
                            <div className="form-group checkbox-group">
                                <label><input type="checkbox" name="reaccion_alergica" checked={formHistorial.reaccion_alergica} onChange={handleChangeHistorial} /> ¿Tuvo reacciones alérgicas a algún medicamento?</label>
                            </div>
                            {formHistorial.reaccion_alergica && (
                                <div className="form-group sub-pregunta">
                                    <label>¿Cuál?</label>
                                    <input type="text" name="reaccion_alergica_detalle" className="form-control" value={formHistorial.reaccion_alergica_detalle} onChange={handleChangeHistorial} required />
                                </div>
                            )}
                            <div className="form-group checkbox-group">
                                <label><input type="checkbox" name="anestesia_previa" checked={formHistorial.anestesia_previa} onChange={handleChangeHistorial} /> ¿Recibió anestesia con anterioridad?</label>
                            </div>
                            <div className="form-group checkbox-group">
                                <label><input type="checkbox" name="sangrado_excesivo" checked={formHistorial.sangrado_excesivo} onChange={handleChangeHistorial} /> ¿Cuando se lastima o extrae un diente, le sangra excesivamente?</label>
                            </div>
                            <div className="form-group checkbox-group">
                                <label><input type="checkbox" name="cansancio_escaleras" checked={formHistorial.cansancio_escaleras} onChange={handleChangeHistorial} /> ¿Se cansa al caminar o subir escaleras?</label>
                            </div>
                            <div className="form-group checkbox-group">
                                <label><input type="checkbox" name="fuma" checked={formHistorial.fuma} onChange={handleChangeHistorial} /> ¿Fuma?</label>
                            </div>
                            {formHistorial.fuma && (
                                <div className="form-group sub-pregunta">
                                    <label>¿Cuánto?</label>
                                    <input type="text" name="fuma_detalle" className="form-control" value={formHistorial.fuma_detalle} onChange={handleChangeHistorial} required />
                                </div>
                            )}
                            <div className="form-group checkbox-group">
                                <label><input type="checkbox" name="bebe" checked={formHistorial.bebe} onChange={handleChangeHistorial} /> ¿Bebe?</label>
                            </div>
                            <div className="form-group checkbox-group">
                                <label><input type="checkbox" name="embarazada" checked={formHistorial.embarazada} onChange={handleChangeHistorial} /> ¿Está embarazada?</label>
                            </div>
                            <div className="form-group checkbox-group">
                                <label><input type="checkbox" name="toma_medicamento" checked={formHistorial.toma_medicamento} onChange={handleChangeHistorial} /> ¿Toma algún medicamento?</label>
                            </div>
                            {formHistorial.toma_medicamento && (
                                <div className="form-group sub-pregunta">
                                    <label>¿Cuáles?</label>
                                    <input type="text" name="toma_medicamento_detalle" className="form-control" value={formHistorial.toma_medicamento_detalle} onChange={handleChangeHistorial} required />
                                </div>
                            )}
                            <div className="form-group checkbox-group">
                                <label><input type="checkbox" name="recibio_radiaciones" checked={formHistorial.recibio_radiaciones} onChange={handleChangeHistorial} /> ¿Ha recibido radiaciones?</label>
                            </div>
                            <div className="modal-botones">
                                <button type="submit" className="btn-activo">{historial ? 'Actualizar' : 'Guardar'}</button>
                                <button type="button" className="btn-volver" onClick={() => setMostrarHistorial(false)}>Cancelar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL ACTUALIZAR PACIENTE */}
            {mostrarActualizarPaciente && (
                <div className="modal-overlay">
                    <div className="modal">
                        <h3><FaEdit /> Actualizar Paciente</h3>
                        <form onSubmit={handleActualizarPaciente}>
                            <div className="form-group">
                                <label>Nombre</label>
                                <input type="text" name="nombre" className="form-control" value={formPaciente.nombre} onChange={handleChangePaciente} required />
                            </div>
                            <div className="form-group">
                                <label>Apellido</label>
                                <input type="text" name="apellido" className="form-control" value={formPaciente.apellido} onChange={handleChangePaciente} required />
                            </div>
                            <div className="form-group">
                                <label>DNI</label>
                                <input type="text" name="dni" className="form-control" value={formPaciente.dni} onChange={handleChangePaciente} required />
                            </div>
                            <div className="form-group">
                                <label>Teléfono</label>
                                <input type="tel" name="telefono" className="form-control" value={formPaciente.telefono} onChange={handleChangePaciente} />
                            </div>
                            <div className="form-group">
                                <label>Obra Social</label>
                                <input type="text" name="obra_social" className="form-control" value={formPaciente.obra_social} onChange={handleChangePaciente} />
                            </div>
                            <div className="form-group">
                                <label>Fecha de Nacimiento</label>
                                <input type="date" name="fecha_nacimiento" className="form-control" value={formPaciente.fecha_nacimiento} onChange={handleChangePaciente} />
                            </div>
                            <div className="modal-botones">
                                <button type="submit" className="btn-activo">Actualizar</button>
                                <button type="button" className="btn-volver" onClick={() => setMostrarActualizarPaciente(false)}>Cancelar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PerfilPaciente;