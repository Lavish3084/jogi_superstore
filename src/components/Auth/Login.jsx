import React, { useState } from 'react';

function Login({ onLogin }) {
    const [formData, setFormData] = useState({
        usernameOrPhone: '',
        password: ''
    });
    const [error, setError] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        // For demo purposes, just check if fields are not empty
        if (formData.usernameOrPhone && formData.password) {
            onLogin(formData.usernameOrPhone);
        } else {
            setError('Please fill in all fields');
        }
    };

    return (
        <div className="auth-form">
            <h2>Login</h2>
            {error && <div className="error">{error}</div>}
            <form onSubmit={handleSubmit}>
                <div>
                    <input
                        type="text"
                        placeholder="Username or Phone"
                        value={formData.usernameOrPhone}
                        onChange={(e) => setFormData({...formData, usernameOrPhone: e.target.value})}
                        required
                    />
                </div>
                <div>
                    <input
                        type="password"
                        placeholder="Password"
                        value={formData.password}
                        onChange={(e) => setFormData({...formData, password: e.target.value})}
                        required
                    />
                </div>
                <button type="submit">Login</button>
            </form>
        </div>
    );
}

export default Login;