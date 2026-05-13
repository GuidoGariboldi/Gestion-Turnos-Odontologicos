import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Pacientes.css';
import { FaEye, FaTrash } from 'react-icons/fa';
import Swal from 'sweetalert2';
import Paginacion from './Paginacion';
import './Paginacion.css';
 
const API_URL = 'http://localhost:3000';
const ITEMS_POR_PAGINA = 10;
 
const Pacientes = () => {
    const navigate = useNavigate();
    const [pacientes, setPacientes] = useState([]);
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [error, setError] = useState(null);
    const [usuarios, setUsuarios] = useState([]);
    const [paginaActual, setPaginaActual] = useState(1);
    const [formData, setFormData] = useState({
        nombre: '',
        apellido: '',
        dni: '',
        telefono: '',
        obra_social: '',
        fecha_nacimiento: '',
        compartido: false,
        usuariosCompartidos: [],
    });
 
    const token = localStorage.getItem('token');
 
    const obtenerPacientes = async () => {
        try {
            const response = await fetch(`${API_URL}/paciente`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!response.ok) { setPacientes([]); return; }
            const data = await response.json();
            setPacientes(Array.isArray(data) ? data : []);
            setPaginaActual(1);
        } catch (err) {
            setError('Error al cargar pacientes');
            setPacientes([]);
        }
    };
 
    const obtenerUsuarios = async () => {
        try {
            const response = await fetch(`${API_URL}/usuario`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!response.ok) { setUsuarios([]); return; }
            const data = await response.json();
            setUsuarios(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('Error al cargar usuarios');
            setUsuarios([]);
        }
    };
 
    useEffect(() => {
        obtenerPacientes();
        obtenerUsuarios();
 
        const handleBuscar = async (e) => {
            const valor = e.detail;
            if (valor.trim() === '') { obtenerPacientes(); return; }
            try {
                const response = await fetch(`${API_URL}/paciente/buscar?q=${valor}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                if (!response.ok) { setPacientes([]); return; }
                const data = await response.json();
                setPacientes(Array.isArray(data) ? data : []);
                setPaginaActual(1);
            } catch (err) {
                setError('Error al buscar pacientes');
            }
        };
 
        const handleNuevo = () => setMostrarFormulario(true);
        window.addEventListener('buscar', handleBuscar);
        window.addEventListener('nuevoPaciente', handleNuevo);
        return () => {
            window.removeEventListener('buscar', handleBuscar);
            window.removeEventListener('nuevoPaciente', handleNuevo);
        };
    }, []);
 
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
    };
 
    const agregarUsuarioCompartido = () => {
        setFormData({ ...formData, usuariosCompartidos: [...formData.usuariosCompartidos, ''] });
    };
 
    const cambiarUsuarioCompartido = (index, value) => {
        const nuevos = [...formData.usuariosCompartidos];
        nuevos[index] = value;
        setFormData({ ...formData, usuariosCompartidos: nuevos });
    };
 
    const eliminarUsuarioCompartido = (index) => {
        const nuevos = formData.usuariosCompartidos.filter((_, i) => i !== index);
        setFormData({ ...formData, usuariosCompartidos: nuevos });
    };
 
    const handleCrear = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch(`${API_URL}/paciente`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify(formData),
            });
            if (!response.ok) throw new Error();
            setMostrarFormulario(false);
            setFormData({ nombre: '', apellido: '', dni: '', telefono: '', obra_social: '', fecha_nacimiento: '', compartido: false, usuariosCompartidos: [] });
            obtenerPacientes();
            Swal.fire({
                title: '¡Paciente creado!',
                icon: 'success',
                draggable: true,
            });
        } catch (err) {
            Swal.fire({
                title: 'Error',
                text: 'No se pudo crear el paciente.',
                icon: 'error',
                draggable: true,
            });
        }
    };
 
    const handleEliminar = async (id) => {
        const resultado = await Swal.fire({
            title: '¿Estás seguro?',
            text: 'Se eliminará el paciente y todos sus datos.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#e74c3c',
            cancelButtonColor: '#95a5a6',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar',
        });
 
        if (!resultado.isConfirmed) return;
 
        try {
            await fetch(`${API_URL}/paciente/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` },
            });
            obtenerPacientes();
            Swal.fire({
                title: '¡Eliminado!',
                text: 'El paciente fue eliminado correctamente.',
                icon: 'success',
                draggable: true,
            });
        } catch (err) {
            Swal.fire({
                title: 'Error',
                text: 'No se pudo eliminar el paciente.',
                icon: 'error',
                draggable: true,
            });
        }
    };
 
    const totalPaginas = Math.ceil(pacientes.length / ITEMS_POR_PAGINA);
    const pacientesPagina = pacientes.slice(
        (paginaActual - 1) * ITEMS_POR_PAGINA,
        paginaActual * ITEMS_POR_PAGINA
    );
 
    return (
        <div>
            {error && <div className="message error">{error}</div>}
 
            {mostrarFormulario && (
                <div className="modal-overlay">
                    <div className="modal">
                        <h3>Nuevo Paciente</h3>
                        <form onSubmit={handleCrear}>
                            <div className="form-group">
                                <label>Nombre</label>
                                <input type="text" name="nombre" className="form-control" onChange={handleChange} required />
                            </div>
                            <div className="form-group">
                                <label>Apellido</label>
                                <input type="text" name="apellido" className="form-control" onChange={handleChange} required />
                            </div>
                            <div className="form-group">
                                <label>DNI</label>
                                <input type="text" name="dni" className="form-control" onChange={handleChange} required />
                            </div>
                            <div className="form-group">
                                <label>Teléfono</label>
                                <input type="tel" name="telefono" className="form-control" onChange={handleChange} />
                            </div>
                            <div className="form-group">
                                <label>Obra Social</label>
                                <input type="text" name="obra_social" className="form-control" onChange={handleChange} />
                            </div>
                            <div className="form-group">
                                <label>Fecha de Nacimiento</label>
                                <input type="date" name="fecha_nacimiento" className="form-control" onChange={handleChange} />
                            </div>
                            <div className="form-group checkbox-group">
                                <label>
                                    <input type="checkbox" name="compartido" onChange={handleChange} />
                                    Compartir con otros usuarios
                                </label>
                            </div>
 
                            {formData.compartido && (
                                <div className="form-group">
                                    <label>Usuarios con acceso</label>
                                    {formData.usuariosCompartidos.map((uid, index) => (
                                        <div key={index} className="usuario-compartido-row">
                                            <select
                                                className="form-control"
                                                value={uid}
                                                onChange={(e) => cambiarUsuarioCompartido(index, e.target.value)}
                                                required
                                            >
                                                <option value="">Seleccionar usuario...</option>
                                                {usuarios.map(u => (
                                                    <option key={u.id} value={u.id}>
                                                        {u.nombre} ({u.rol})
                                                    </option>
                                                ))}
                                            </select>
                                            <button type="button" className="btn-eliminar" onClick={() => eliminarUsuarioCompartido(index)}>
                                                <FaTrash />
                                            </button>
                                        </div>
                                    ))}
                                    <button type="button" className="btn-agregar-usuario" onClick={agregarUsuarioCompartido}>
                                        + Agregar usuario
                                    </button>
                                </div>
                            )}
 
                            <div className="modal-botones">
                                <button type="submit" className="btn-activo">Guardar</button>
                                <button type="button" className="btn-volver" onClick={() => setMostrarFormulario(false)}>Cancelar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
 
            <table className="tabla-pacientes">
                <thead>
                    <tr>
                        <th>Nombre</th>
                        <th>Apellido</th>
                        <th>DNI</th>
                        <th>Teléfono</th>
                        <th>Obra Social</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    {pacientesPagina.length === 0 ? (
                        <tr>
                            <td colSpan="6" style={{ textAlign: 'center', color: 'black' }}>No hay pacientes registrados</td>
                        </tr>
                    ) : (
                        pacientesPagina.map(p => (
                            <tr key={p.id}>
                                <td>{p.nombre}</td>
                                <td>{p.apellido}</td>
                                <td>{p.dni}</td>
                                <td>{p.telefono || '-'}</td>
                                <td>{p.obra_social || '-'}</td>
                                <td>
                                    <div className="acciones-cell">
                                        <button onClick={() => navigate(`/pacientes/${p.id}`)} className="btn-info">
                                            <FaEye />
                                        </button>
                                        <button onClick={() => handleEliminar(p.id)} className="btn-eliminar">
                                            <FaTrash />
                                        </button>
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
 
export default Pacientes;
 