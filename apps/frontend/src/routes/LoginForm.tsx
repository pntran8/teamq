import React, {useEffect, useState} from 'react';
import '../mystyles.css';
import '../../public/hospitalblurry.jpg';  /* background image */

import 'boxicons/css/boxicons.min.css';  /* Import the username and password icons */

const LoginForm: React.FC = () => {
    // Define state for the username, password, and rememberMe checkbox
    const [username, setUsername] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [rememberMe, setRememberMe] = useState<boolean>(false);

// Run on component mount to check if credentials exist in localStorage
    useEffect(() => {
        // Check localStorage for saved username and password
        const savedUsername = localStorage.getItem('username');
        const savedPassword = localStorage.getItem('password');

        //if found, enter the saved credentials
        if (savedUsername && savedPassword) {
            setUsername(savedUsername);
            setPassword(savedPassword);
            setRememberMe(true);
        }
    }, []);

    // Form submission
    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();

        // Save the credentials to localStorage if "Remember me" is checked
        if (rememberMe) {
            localStorage.setItem('username', username);
            localStorage.setItem('password', password);
        } else {
            // else, if "Remember me" is not checked, clear credentials from localStorage
            localStorage.removeItem('username');
            localStorage.removeItem('password');
        }

        // log the credentials/ login process
        console.log(`Logged in with Username: ${username} and Password: ${password}`);
    };

    /* Elements and components */
    return (
        <div className="page-container" style={{ backgroundImage: `url(../../public/hospitalblurry.jpg)` }}>
            <div className="gradient-overlay"></div>

        <div className="background-image-container">
            <div className="wrapper">
                <form onSubmit={handleSubmit}>

                    <h1>Login</h1>
                    <div className="input-box">
                        <input
                            type="text"
                            placeholder="Username"
                            required
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                        <i className="bx bxs-user"></i>
                    </div>
                    <div className="input-box">
                        <input
                            type="password"
                            placeholder="Password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                        <i className="bx bxs-lock-alt"></i>
                    </div>

                    <div className="remember-forgot">
                        <label>
                            <input
                                type="checkbox"
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                            />
                            Remember me

                        </label>
                    </div>

                    <button type="submit" className="btn">
                        Login
                    </button>
                </form>
            </div>
        </div>
        </div>

    );
};

export default LoginForm;