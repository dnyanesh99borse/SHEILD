
import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Card } from '../../components/ui/Components.jsx';
import { useAuth } from '../../context/useAuth';
import './Login.css';
import {
    sendMSG91Otp,
    verifyMSG91Otp
} from '../../utils/msg91.js';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

function Login() {
    const [mode, setMode] = useState('register');
    const [otpStage, setOtpStage] = useState(false);

    const [name, setName] = useState('');
    const [mobile, setMobile] = useState('');
    const [email, setEmail] = useState('');
    const [identity, setIdentity] = useState('normal_user');
    const [otp, setOtp] = useState('');

    const [error, setError] = useState('');
    const [info, setInfo] = useState('');

    const { completeLogin } = useAuth();
    const [isLoading, setIsLoading] = useState(false);

    const navigate = useNavigate();
    const location = useLocation();

    const validateMobile = (number) => {
        return /^[6-9]\d{9}$/.test(number);
    };


    const [msg91RequestId, setMsg91RequestId] = useState('');


    const handleSendOtp = async (e) => {
        e.preventDefault();
        setError('');
        setInfo('');

        if (!validateMobile(mobile)) {
            setError('Please enter a valid 10-digit Indian mobile number.');
            return;
        }

        if (mode === 'register') {
            if (!name.trim()) {
                setError('Please enter your full name.');
                return;
            }

            if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                setError('Please enter a valid email address.');
                return;
            }
        }

        setIsLoading(true);

        try {
            const response = await sendMSG91Otp(mobile);

            const requestId =
                response?.message ||
                response?.reqId ||
                response?.requestId;

            if (!requestId) {
                throw new Error('MSG91 did not return an OTP request ID.');
            }

            setMsg91RequestId(requestId);
            setOtp('');
            setOtpStage(true);
            setInfo('OTP sent successfully to your mobile number.');
        } catch (err) {
            console.error('MSG91 Send OTP Error:', err);
            setError(
                typeof err === 'string'
                    ? err
                    : err?.message || 'Unable to send OTP. Please try again.'
            );
        } finally {
            setIsLoading(false);
        }
    };





    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setError('');
        setInfo('');

        if (!/^\d{6}$/.test(otp)) {
            setError('Please enter a valid 6-digit OTP.');
            return;
        }

        if (!msg91RequestId) {
            setError('OTP session not found. Please request a new OTP.');
            return;
        }

        setIsLoading(true);

        try {
            // Verify OTP through MSG91
            const verification = await verifyMSG91Otp(
                otp,
                msg91RequestId
            );

            // Extract MSG91 access token
            const accessToken =
                typeof verification === 'string'
                    ? verification
                    : verification?.['access-token'] ||
                    verification?.accessToken ||
                    verification?.token ||
                    (verification?.type === 'success' ? verification?.message : null);

            if (!accessToken) {
                throw new Error('MSG91 did not return an access token. Please try again.');
            }

            // Send verified token to SHIELD backend
            const response = await fetch(
                `${API_BASE}/api/auth/verify-otp`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        mobile,
                        accessToken,
                        purpose: mode,
                        ...(mode === 'register' && {
                            name: name.trim(),
                            email: email.trim() || null,
                            identity
                        })
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'SHIELD authentication failed.'
                );
            }

            if (!data.user || !data.token) {
                throw new Error(
                    'Authentication response is incomplete.'
                );
            }

            // Complete SHIELD login
            completeLogin(data.user, data.token);

            const destination =
                location.state?.from?.pathname || '/';

            navigate(destination, { replace: true });

        } catch (err) {
            console.error('OTP Verification Error:', err);

            setError(
                typeof err === 'string'
                    ? err
                    : err?.message || 'OTP verification failed.'
            );
        } finally {
            setIsLoading(false);
        }
    };



    const switchMode = (newMode) => {
        setMode(newMode);
        setOtpStage(false);
        setError('');
        setInfo('');
        setOtp('');
        setMsg91RequestId('');
    };

    const handleBack = () => {
        setOtpStage(false);
        setOtp('');
        setError('');
        setInfo('');
        setMsg91RequestId('');
    };

    return (
        <div className="login-page">
            <div className="login-container">

                <div className="login-header">
                    <h1>
                        {otpStage
                            ? 'Verify Your Mobile Number'
                            : mode === 'register'
                                ? 'Join SHIELD'
                                : 'Welcome Back'}
                    </h1>

                    <p>
                        {otpStage
                            ? `Enter the 6-digit verification code for ${mobile}`
                            : mode === 'register'
                                ? 'Register and become part of a more equal society.'
                                : 'Sign in to access the Gender Equity Intelligence Platform.'}
                    </p>
                </div>

                <Card>
                    {!otpStage && (
                        <div className="auth-mode-switch">
                            <button
                                type="button"
                                className={mode === 'register' ? 'active' : ''}
                                onClick={() => switchMode('register')}
                            >
                                Register
                            </button>

                            <button
                                type="button"
                                className={mode === 'login' ? 'active' : ''}
                                onClick={() => switchMode('login')}
                            >
                                Login
                            </button>
                        </div>
                    )}

                    {error && (
                        <div className="login-error">
                            {error}
                        </div>
                    )}

                    {info && (
                        <div className="login-info">
                            {info}
                        </div>
                    )}

                    {!otpStage ? (
                        <form className="login-form" onSubmit={handleSendOtp}>

                            {mode === 'register' && (
                                <>
                                    <div className="form-group">
                                        <label htmlFor="name">Full Name *</label>
                                        <input
                                            id="name"
                                            type="text"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            placeholder="Enter your full name"
                                            required
                                            maxLength={100}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="email">
                                            Email Address (Optional)
                                        </label>
                                        <input
                                            id="email"
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="Enter your email address"
                                        />
                                    </div>
                                </>
                            )}

                            <div className="form-group">
                                <label htmlFor="mobile">Mobile Number *</label>

                                <div className="mobile-input-wrapper">
                                    <span>+91</span>
                                    <input
                                        id="mobile"
                                        type="tel"
                                        value={mobile}
                                        onChange={(e) =>
                                            setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))
                                        }
                                        placeholder="Enter 10-digit mobile number"
                                        required
                                        inputMode="numeric"
                                        maxLength={10}
                                    />
                                </div>
                            </div>

                            {mode === 'register' && (
                                <div className="form-group">
                                    <label htmlFor="identity">Your Identity *</label>

                                    <select
                                        id="identity"
                                        value={identity}
                                        onChange={(e) => setIdentity(e.target.value)}
                                        required
                                    >
                                        <option value="normal_user">Normal User</option>
                                        <option value="student">Student</option>
                                        <option value="government_staff">Government Staff</option>
                                        <option value="ngo_user">NGO Representative</option>
                                        <option value="educator">Teacher / Educator</option>
                                        <option value="researcher">Researcher</option>
                                    </select>
                                </div>
                            )}

                            <button type="submit" className="btn-submit" disabled={isLoading}>
                                {isLoading ? 'Sending OTP...' : 'Send OTP'}
                            </button>

                            <p className="auth-security-note">
                                Your mobile number will be used for secure account verification.
                            </p>

                        </form>
                    ) : (
                        <form className="login-form" onSubmit={handleVerifyOtp}>

                            <div className="form-group">
                                <label htmlFor="otp">Enter 6-Digit OTP</label>

                                <input
                                    id="otp"
                                    type="text"
                                    value={otp}
                                    onChange={(e) =>
                                        setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
                                    }
                                    placeholder="Enter verification code"
                                    maxLength={6}
                                    inputMode="numeric"
                                    autoComplete="one-time-code"
                                    required
                                />
                            </div>

                            <button type="submit" className="btn-submit" disabled={isLoading}>
                                {isLoading ? 'Verifying...' : 'Verify OTP'}
                            </button>

                            <button
                                type="button"
                                className="auth-back-button"
                                onClick={handleBack}
                            >
                                Change Mobile Number
                            </button>

                        </form>
                    )}
                </Card>

                <div className="auth-footer">
                    <p>
                        By continuing, you agree and respect the privacy of other users.
                    </p>
                </div>

            </div>
        </div>
    );
}

export default Login;
