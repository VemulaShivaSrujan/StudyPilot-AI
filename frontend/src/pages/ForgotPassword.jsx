
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Mail,
    Lock,
    KeyRound,
    ArrowLeft,
    Eye,
    EyeOff
} from 'lucide-react';

import api from '../services/api';
import './ForgotPassword.css';

function ForgotPassword() {
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [showOTP, setShowOTP] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [otpSent, setOtpSent] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const handleSendOTP = async (e) => {
        e.preventDefault();

        setLoading(true);
        setError('');
        setMessage('');

        try {
            const response = await api.post('/auth/forgot-password', {
                email
            });

            setOtpSent(true);
            setMessage(
                response.data.message ||
                'OTP sent successfully. Please check your email.'
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to send OTP. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();

        if (newPassword !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        setLoading(true);
        setError('');
        setMessage('');

        try {
            const response = await api.post('/auth/reset-password', {
                email,
                otp,
                newPassword,
                confirmPassword
            });

            setMessage(
                response.data.message ||
                'Password reset successfully!'
            );

            setTimeout(() => {
                navigate('/login');
            }, 1500);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to reset password. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    const handleChangeEmail = () => {
        setOtpSent(false);
        setOtp('');
        setNewPassword('');
        setConfirmPassword('');
        setShowOTP(false);
        setShowNewPassword(false);
        setShowConfirmPassword(false);
        setMessage('');
        setError('');
    };

    return (
        <div className="forgot-password-container">
            <div className="forgot-password-card">

                <div className="forgot-password-header">
                    <div className="forgot-password-icon">
                        <KeyRound size={30} />
                    </div>

                    <h1>Forgot Password?</h1>

                    <p>
                        {otpSent
                            ? 'Enter your OTP and choose a new password.'
                            : 'Enter your registered email to receive a password reset OTP.'}
                    </p>
                </div>

                {error && (
                    <div className="forgot-message error-message">
                        {error}
                    </div>
                )}

                {message && (
                    <div className="forgot-message success-message">
                        {message}
                    </div>
                )}

                {!otpSent ? (
                    <form onSubmit={handleSendOTP}>

                        <label>Email Address</label>

                        <div className="forgot-input-wrapper">
                            <Mail className="forgot-input-icon" size={18} />

                            <input
                                type="email"
                                placeholder="Enter your registered email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="forgot-submit-button"
                            disabled={loading}
                        >
                            {loading ? 'Sending OTP...' : 'Send OTP'}
                        </button>

                    </form>
                ) : (
                    <form onSubmit={handleResetPassword}>

                        <label>Email Address</label>

                        <input
                            type="email"
                            className="forgot-email-disabled"
                            value={email}
                            disabled
                        />

                        <label>Verification OTP</label>

                        <div className="forgot-input-wrapper">
                            <KeyRound className="forgot-input-icon" size={18} />

                            <input
                                type={showOTP ? 'text' : 'password'}
                                placeholder="Enter 6-digit OTP"
                                value={otp}
                                onChange={(e) =>
                                    setOtp(
                                        e.target.value
                                            .replace(/\D/g, '')
                                            .slice(0, 6)
                                    )
                                }
                                maxLength={6}
                                required
                            />

                            <button
                                type="button"
                                className="forgot-eye-button"
                                onClick={() => setShowOTP(!showOTP)}
                                aria-label={showOTP ? 'Hide OTP' : 'Show OTP'}
                            >
                                {showOTP
                                    ? <EyeOff size={19} />
                                    : <Eye size={19} />
                                }
                            </button>
                        </div>

                        <label>New Password</label>

                        <div className="forgot-input-wrapper">
                            <Lock className="forgot-input-icon" size={18} />

                            <input
                                type={showNewPassword ? 'text' : 'password'}
                                placeholder="Enter new password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                minLength={8}
                                required
                            />

                            <button
                                type="button"
                                className="forgot-eye-button"
                                onClick={() =>
                                    setShowNewPassword(!showNewPassword)
                                }
                                aria-label={
                                    showNewPassword
                                        ? 'Hide password'
                                        : 'Show password'
                                }
                            >
                                {showNewPassword
                                    ? <EyeOff size={19} />
                                    : <Eye size={19} />
                                }
                            </button>
                        </div>

                        <label>Confirm New Password</label>

                        <div className="forgot-input-wrapper">
                            <Lock className="forgot-input-icon" size={18} />

                            <input
                                type={showConfirmPassword ? 'text' : 'password'}
                                placeholder="Confirm new password"
                                value={confirmPassword}
                                onChange={(e) =>
                                    setConfirmPassword(e.target.value)
                                }
                                minLength={8}
                                required
                            />

                            <button
                                type="button"
                                className="forgot-eye-button"
                                onClick={() =>
                                    setShowConfirmPassword(!showConfirmPassword)
                                }
                                aria-label={
                                    showConfirmPassword
                                        ? 'Hide password'
                                        : 'Show password'
                                }
                            >
                                {showConfirmPassword
                                    ? <EyeOff size={19} />
                                    : <Eye size={19} />
                                }
                            </button>
                        </div>

                        <button
                            type="submit"
                            className="forgot-submit-button"
                            disabled={loading}
                        >
                            {loading
                                ? 'Resetting Password...'
                                : 'Reset Password'
                            }
                        </button>

                        <button
                            type="button"
                            className="forgot-change-email"
                            onClick={handleChangeEmail}
                        >
                            Resend OTP / Change Email
                        </button>

                    </form>
                )}

                <div className="forgot-back-link">
                    <Link to="/login">
                        <ArrowLeft size={16} />
                        Back to Login
                    </Link>
                </div>

            </div>
        </div>
    );
}

export default ForgotPassword;
