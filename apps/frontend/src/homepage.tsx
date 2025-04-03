
import React from 'react';

const Homepage: React.FC = () => {
    return (
        <div>
            <h1>Welcome to Our Hospital</h1>
            <p>Your health is our priority. We provide top-notch medical services to ensure your well-being.</p>
            <a href="/request-device" className="button">Request a Medical Device</a>
        </div>
    );
};

export default Homepage;
