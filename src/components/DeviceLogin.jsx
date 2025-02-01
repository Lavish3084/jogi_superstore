import React, { useState, useEffect } from 'react';
import './DeviceLogin.css';

export const DeviceLogin = () => {
    const [formData, setFormData] = useState({
        name: '',
        phoneNumber: '',
        deviceName: navigator.userAgent // Automatically get device info
    });
    const [loggedIn, setLoggedIn] = useState(false);
    const [message, setMessage] = useState('');

    // Check if user is already logged in on this device
    useEffect(() => {
        const deviceLogin = localStorage.getItem('deviceLogin');
        if (deviceLogin) {
            setLoggedIn(true);
            const userData = JSON.parse(deviceLogin);
            setFormData(userData);
        }
    }, []);

    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleLogin = (e) => {
        e.preventDefault();
        
        if (!formData.name || !formData.phoneNumber) {
            setMessage('Please fill in all fields');
            return;
        }

        // Save login info to localStorage
        localStorage.setItem('deviceLogin', JSON.stringify(formData));
        setLoggedIn(true);
        setMessage('Successfully logged in!');
    };

    const handleLogout = () => {
        localStorage.removeItem('deviceLogin');
        setLoggedIn(false);
        setFormData({
            name: '',
            phoneNumber: '',
            deviceName: navigator.userAgent
        });
        setMessage('');
    };

    if (loggedIn) {
        return (
            <div className="device-login-container">
                <h2>Welcome, {formData.name}!</h2>
                <div className="user-info">
                    <p>Phone: {formData.phoneNumber}</p>
                    <p>Device: {formData.deviceName}</p>
                </div>
                <button onClick={handleLogout}>Logout</button>
            </div>
        );
    }

    return (
        <div className="device-login-container">
            <h2>Device Login</h2>
            <form className="login-form" onSubmit={handleLogin}>
                <div className="form-group">
                    <input
                        type="text"
                        name="name"
                        placeholder="Enter your name"
                        value={formData.name}
                        onChange={handleInputChange}
                    />
                </div>
                
                <div className="form-group">
                    <input
                        type="tel"
                        name="phoneNumber"
                        placeholder="Enter your phone number"
                        value={formData.phoneNumber}
                        onChange={handleInputChange}
                    />
                </div>

                <button type="submit">Login Device</button>
            </form>

            {message && <div className="message">{message}</div>}
        </div>
    );
};