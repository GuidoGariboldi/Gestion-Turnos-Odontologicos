import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'; 
import './IniciarSesion.css';
import { loginUser } from "./services/auth.service";
import { FaHome } from 'react-icons/fa';
import Swal from 'sweetalert2';

const Login = ({ onLogin }) => {
    const navigate = useNavigate(); 
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [error, setError] = useState(null);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        try {
            const data = await loginUser(formData);
            if (data.accessToken) {
                localStorage.setItem('token', data.accessToken);
                localStorage.setItem('nombre', data.nombre);
                localStorage.setItem('rol', data.rol);
                onLogin(data.nombre, data.rol);
                navigate('/');
                Swal.fire({
                    position: 'top-end',
                    icon: 'success',
                    title: `¡Bienvenido, ${data.nombre}!`,
                    showConfirmButton: false,
                    timer: 1500,
                });
            } else {
                setError('Credenciales incorrectas. Verifique sus datos.');
            }
        } catch (err) {
            setError('Credenciales incorrectas. Verifique sus datos.');
        }
    };

    return (
        <div className="auth-wrapper" style={{ position: 'fixed', inset: 0, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div className="auth-card">
                <div className="auth-header">
                    <h2>Portal Odontológico</h2>
                    <p>Ingrese sus datos para gestionar turnos</p>
                </div>
                
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Correo Electrónico</label>
                        <input 
                            type="email" 
                            name="email" 
                            className="form-control" 
                            placeholder="dr.ejemplo@clinica.com" 
                            value={formData.email} 
                            onChange={handleChange} 
                            required
                        />
                    </div>
                    
                    <div className="form-group">
                        <label>Contraseña</label>
                        <input 
                            type="password" 
                            name="password" 
                            className="form-control" 
                            placeholder="••••••••" 
                            value={formData.password} 
                            onChange={handleChange} 
                            required
                        />
                    </div>
                    
                    <button type="submit" className="btn-submit">Ingresar</button>
                    
                    {error && <div className="message error">{error}</div>}
                </form>

                <div className="separator"></div>
                <p className="signup-text">¿No tienes cuenta?</p>
                <button 
                    type="button" 
                    onClick={() => navigate('/register')}
                    className="btn-crear-cuenta"
                >
                    Crear Cuenta
                </button>
            </div>

            <div className="bottom-buttons">
                <button 
                    type="button" 
                    onClick={() => navigate('/')}
                    className="btn-menu"
                >
                    <FaHome /> 
                </button>
            </div>
        </div>
    );
};

export default Login;