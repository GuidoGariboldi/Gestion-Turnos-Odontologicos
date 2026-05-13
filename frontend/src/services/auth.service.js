const API_URL = 'http://localhost:3000';

export const loginUser = async ({ email, password }) => {
    const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
        throw new Error('Credenciales incorrectas');
    }

    return response.json();
};

export const registerUser = async ({ nombre, email, password, rol }) => {
    const response = await fetch(`${API_URL}/usuario`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, email, password, rol }),
    });

    if (!response.ok) {
        throw new Error('Error al registrar usuario');
    }

    return response.json();
};

export const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('nombre');
    localStorage.removeItem('rol');
};

export const isAuthenticated = () => {
    return !!localStorage.getItem('token');
};