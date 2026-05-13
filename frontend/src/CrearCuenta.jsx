import React, { useState } from 'react';
import './CrearCuenta.css';
import { useNavigate } from 'react-router-dom';
import { registerUser } from './services/auth.service';
import { FaArrowLeft, FaHome } from 'react-icons/fa';

const Register = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ 
        nombre: '', 
        email: '', 
        password: '',
        confirmarPassword: '',
        rol: 'dentista'
    });
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState(null);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        if (formData.password !== formData.confirmarPassword) {
            setError('Las contraseñas no coinciden.');
            return;
        }

        try {
            await registerUser({
                nombre: formData.nombre,
                email: formData.email,
                password: formData.password,
                rol: formData.rol,
            });
            setSuccess(true);
            setTimeout(() => navigate('/login'), 2000);
        } catch (err) {
            setError('Error al registrar usuario. Intente nuevamente.');
        }
    };

    return (
        <div className="auth-wrapper" style={{ position: 'fixed', inset: 0, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div className="auth-card">
                <div className="auth-header">
                    <h2>Registro</h2>
                    <p>Crea una cuenta para gestionar turnos</p>
                </div>
                <form onSubmit={handleSubmit}>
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
                    <div className="form-group">
                        <label>Rol</label>
                        <select name="rol" className="form-control" onChange={handleChange} value={formData.rol}>
                            <option value="dentista">Dentista</option>
                            <option value="administrador">Administrador</option>
                        </select>
                    </div>
                    <button type="submit" className="btn-submit">Crear Cuenta</button>
                    {success && <div className="message success">¡Cuenta creada! Redirigiendo al inicio de sesión...</div>}
                    {error && <div className="message error">{error}</div>}
                </form>
            </div>
            <div className="bottom-buttons">
                <button type="button" onClick={() => navigate(-1)} className="btn-volver">
                    <FaArrowLeft /> 
                </button>
                <button type="button" onClick={() => navigate('/')} className="btn-menu">
                    <FaHome /> 
                </button>
            </div>
        </div>
    );
};

export default Register;