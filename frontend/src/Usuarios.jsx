import React, { useState, useEffect } from 'react';
import './Usuarios.css';
import { FaClock, FaTrash } from 'react-icons/fa';
import Swal from 'sweetalert2';

const API_URL = 'http://localhost:3000';

const DIAS = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes'];

const Usuarios = () => {
    const [usuarios, setUsuarios] = useState([]);
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [mostrarHorarios, setMostrarHorarios] = useState(false);
    const [usuarioSeleccionado, setUsuarioSeleccionado] = useState(null);
    const [error, setError] = useState(null);
    const [errorPassword, setErrorPassword] = useState(null);

    const token = localStorage.getItem('token');

    const [formData, setFormData] = useState({
        nombre: '',
        email: '',
        password: '',
        confirmarPassword: '',
        rol: 'dentista',
    });

    const [horarios, setHorarios] = useState({
        lunes: { hora_inicio_manana: '', hora_fin_manana: '', hora_inicio_tarde: '', hora_fin_tarde: '' },
        martes: { hora_inicio_manana: '', hora_fin_manana: '', hora_inicio_tarde: '', hora_fin_tarde: '' },
        miercoles: { hora_inicio_manana: '', hora_fin_manana: '', hora_inicio_tarde: '', hora_fin_tarde: '' },
        jueves: { hora_inicio_manana: '', hora_fin_manana: '', hora_inicio_tarde: '', hora_fin_tarde: '' },
        viernes: { hora_inicio_manana: '', hora_fin_manana: '', hora_inicio_tarde: '', hora_fin_tarde: '' },
    });

    const obtenerUsuarios = async () => {
        try {
            const response = await fetch(`${API_URL}/usuario`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!response.ok) { setUsuarios([]); return; }
            const data = await response.json();
            setUsuarios(Array.isArray(data) ? data : []);
        } catch (err) {
            setError('Error al cargar usuarios');
            setUsuarios([]);
        }
    };

    const obtenerHorarios = async (idUsuario) => {
        try {
            const response = await fetch(`${API_URL}/horario/${idUsuario}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!response.ok) return;
            const data = await response.json();
            const nuevosHorarios = { ...horarios };
            data.forEach(h => {
                nuevosHorarios[h.dia_semana] = {
                    hora_inicio_manana: h.hora_inicio_manana || '',
                    hora_fin_manana: h.hora_fin_manana || '',
                    hora_inicio_tarde: h.hora_inicio_tarde || '',
                    hora_fin_tarde: h.hora_fin_tarde || '',
                };
            });
            setHorarios(nuevosHorarios);
        } catch (err) {
            console.error('Error al cargar horarios');
        }
    };

    useEffect(() => {
        obtenerUsuarios();

        const handleBuscar = async (e) => {
            const valor = e.detail;
            if (valor.trim() === '') { obtenerUsuarios(); return; }
            const data = await obtenerUsuarios();
            const q = valor.toLowerCase();
            setUsuarios(prev => prev.filter(u =>
                u.nombre.toLowerCase().includes(q) ||
                u.email.toLowerCase().includes(q)
            ));
        };

        const handleNuevo = () => setMostrarFormulario(true);
        window.addEventListener('buscar', handleBuscar);
        window.addEventListener('nuevoUsuario', handleNuevo);
        return () => {
            window.removeEventListener('buscar', handleBuscar);
            window.removeEventListener('nuevoUsuario', handleNuevo);
        };
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (e.target.name === 'confirmarPassword' || e.target.name === 'password') {
            setErrorPassword(null);
        }
    };

    const handleCrear = async (e) => {
        e.preventDefault();
        if (formData.password !== formData.confirmarPassword) {
            setErrorPassword('Las contraseñas no coinciden');
            return;
        }
        try {
            const response = await fetch(`${API_URL}/usuario`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({
                    nombre: formData.nombre,
                    email: formData.email,
                    password: formData.password,
                    rol: formData.rol,
                }),
            });
            if (!response.ok) throw new Error();
            setMostrarFormulario(false);
            setFormData({ nombre: '', email: '', password: '', confirmarPassword: '', rol: 'dentista' });
            obtenerUsuarios();
            Swal.fire({
                title: '¡Usuario creado!',
                icon: 'success',
                draggable: true,
            });
        } catch (err) {
            Swal.fire({
                title: 'Error',
                text: 'No se pudo crear el usuario.',
                icon: 'error',
                draggable: true,
            });
        }
    };

    const handleEliminar = async (id) => {
        const resultado = await Swal.fire({
            title: '¿Estás seguro?',
            text: 'Se eliminará el usuario y todos sus datos.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#e74c3c',
            cancelButtonColor: '#95a5a6',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar',
        });

        if (!resultado.isConfirmed) return;

        try {
            await fetch(`${API_URL}/usuario/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` },
            });
            obtenerUsuarios();
            Swal.fire({
                title: '¡Eliminado!',
                text: 'El usuario fue eliminado correctamente.',
                icon: 'success',
                draggable: true,
            });
        } catch (err) {
            Swal.fire({
                title: 'Error',
                text: 'No se pudo eliminar el usuario.',
                icon: 'error',
                draggable: true,
            });
        }
    };

    const abrirHorarios = async (usuario) => {
        setUsuarioSeleccionado(usuario);
        await obtenerHorarios(usuario.id);
        setMostrarHorarios(true);
    };

    const handleChangeHorario = (dia, campo, valor) => {
        setHorarios({ ...horarios, [dia]: { ...horarios[dia], [campo]: valor } });
    };

    const handleGuardarHorarios = async (e) => {
        e.preventDefault();
        try {
            for (const dia of DIAS) {
                await fetch(`${API_URL}/horario/${usuarioSeleccionado.id}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                    body: JSON.stringify({ dia_semana: dia, ...horarios[dia] }),
                });
            }
            setMostrarHorarios(false);
            Swal.fire({
                title: '¡Horarios guardados!',
                icon: 'success',
                draggable: true,
            });
        } catch (err) {
            Swal.fire({
                title: 'Error',
                text: 'No se pudieron guardar los horarios.',
                icon: 'error',
                draggable: true,
            });
        }
    };

    return (
        <div>
            {error && <div className="message error">{error}</div>}

            {/* MODAL CREAR USUARIO */}
            {mostrarFormulario && (
                <div className="modal-overlay">
                    <div className="modal">
                        <h3>Nuevo Usuario</h3>
                        <form onSubmit={handleCrear}>
                            <div className="form-group">
                                <label>Nombre</label>
                                <input type="text" name="nombre" className="form-control" onChange={handleChange} required />
                            </div>
                            <div className="form-group">
                                <label>Email</label>
                                <input type="email" name="email" className="form-control" onChange={handleChange} required />
                            </div>
                            <div className="form-group">
                                <label>Contraseña</label>
                                <input type="password" name="password" className="form-control" onChange={handleChange} required />
                            </div>
                            <div className="form-group">
                                <label>Confirmar Contraseña</label>
                                <input type="password" name="confirmarPassword" className="form-control" onChange={handleChange} required />
                            </div>
                            {errorPassword && <div className="message error">{errorPassword}</div>}
                            <div className="form-group">
                                <label>Rol</label>
                                <select name="rol" className="form-control" onChange={handleChange} value={formData.rol}>
                                    <option value="dentista">Dentista</option>
                                    <option value="administrador">Administrador</option>
                                </select>
                            </div>
                            <div className="modal-botones">
                                <button type="submit" className="btn-activo">Guardar</button>
                                <button type="button" className="btn-volver" onClick={() => setMostrarFormulario(false)}>Cancelar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL HORARIOS */}
            {mostrarHorarios && (
                <div className="modal-overlay">
                    <div className="modal modal-grande">
                        <h3>Horarios de {usuarioSeleccionado?.nombre}</h3>
                        <form onSubmit={handleGuardarHorarios}>
                            {DIAS.map(dia => (
                                <div key={dia} className="horario-dia">
                                    <h4 className="horario-dia-titulo">{dia.charAt(0).toUpperCase() + dia.slice(1)}</h4>
                                    <div className="horario-fila">
                                        <span className="horario-label">Mañana:</span>
                                        <input type="time" className="form-control horario-input" value={horarios[dia].hora_inicio_manana} onChange={(e) => handleChangeHorario(dia, 'hora_inicio_manana', e.target.value)} />
                                        <span>a</span>
                                        <input type="time" className="form-control horario-input" value={horarios[dia].hora_fin_manana} onChange={(e) => handleChangeHorario(dia, 'hora_fin_manana', e.target.value)} />
                                    </div>
                                    <div className="horario-fila">
                                        <span className="horario-label">Tarde:</span>
                                        <input type="time" className="form-control horario-input" value={horarios[dia].hora_inicio_tarde} onChange={(e) => handleChangeHorario(dia, 'hora_inicio_tarde', e.target.value)} />
                                        <span>a</span>
                                        <input type="time" className="form-control horario-input" value={horarios[dia].hora_fin_tarde} onChange={(e) => handleChangeHorario(dia, 'hora_fin_tarde', e.target.value)} />
                                    </div>
                                </div>
                            ))}
                            <div className="modal-botones">
                                <button type="submit" className="btn-activo">Guardar Horarios</button>
                                <button type="button" className="btn-volver" onClick={() => setMostrarHorarios(false)}>Cancelar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <table className="tabla-pacientes">
                <thead>
                    <tr>
                        <th>Nombre</th>
                        <th>Email</th>
                        <th>Rol</th>
                        <th>Contraseña</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    {usuarios.length === 0 ? (
                        <tr>
                            <td colSpan="5" style={{ textAlign: 'center', color: 'black' }}>No hay usuarios registrados</td>
                        </tr>
                    ) : (
                        usuarios.map(u => (
                            <tr key={u.id}>
                                <td>{u.nombre}</td>
                                <td>{u.email}</td>
                                <td>{u.rol}</td>
                                <td>••••••••</td>
                                <td>
                                    <div className="acciones-cell">
                                        <button onClick={() => abrirHorarios(u)} className="btn-horarios">
                                            <FaClock />
                                        </button>
                                        <button onClick={() => handleEliminar(u.id)} className="btn-eliminar">
                                            <FaTrash />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
};

export default Usuarios;