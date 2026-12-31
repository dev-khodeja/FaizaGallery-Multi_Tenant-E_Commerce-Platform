import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios.js';
import { useOrg } from '../context/OrgContext.jsx';
import PasswordStrengthMeter from '../components/PasswordStrengthMeter.jsx';
import { getPasswordStrength } from '../utils/passwordRules.js';

const STEPS = { EMAIL: 1, OTP: 2, RESET: 3 };

export default function ForgotPassword() {
  const { apiBase, routeBase } = useOrg();
  const navigate = useNavigate();
  const base = routeBase;
  const authBase = `${apiBase}/auth`;
  const [step, setStep] = useState(STEPS.EMAIL);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { isValid: isPasswordStrong } = getPasswordStrength(newPassword);
  const passwordsMatch = newPassword && newPassword === confirmPassword;

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.post(`${authBase}/forgot-password`, { email });
      toast.success('If that email exists, an OTP has been sent.');
      setStep(STEPS.OTP);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const { data } = await api.post(`${authBase}/verify-otp`, { email, otp });
      setResetToken(data.resetToken);
      setStep(STEPS.RESET);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid or expired OTP');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    if (!isPasswordStrong) {
      setError('Please choose a stronger password that meets all requirements below.');
      return;
    }
    if (!passwordsMatch) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post(`${authBase}/reset-password`, { resetToken, newPassword });
      toast.success('Password reset — please log in.');
      navigate(`${base}/login`, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Reset failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-sm mx-auto px-4 py-16">
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <h1 className="text-xl font-display font-bold text-gray-900 mb-1">Reset Password</h1>
        <p className="text-sm text-gray-500 mb-6">
          {step === STEPS.EMAIL && "Enter your account email and we'll send you a verification code."}
          {step === STEPS.OTP && `Enter the 6-digit code we sent to ${email}.`}
          {step === STEPS.RESET && 'Choose a new password for your account.'}
        </p>

        {step === STEPS.EMAIL && (
          <form onSubmit={handleRequestOtp} className="space-y-4">
            <div>
              <label className="text-sm text-gray-600 block mb-1">Email</label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-brand-gradient text-white font-semibold py-2.5 rounded-full disabled:opacity-50 hover:shadow-glow transition-all"
            >
              {submitting ? 'Sending...' : 'Send OTP'}
            </button>
          </form>
        )}

        {step === STEPS.OTP && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div>
              <label className="text-sm text-gray-600 block mb-1">Verification Code</label>
              <input
                required
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm tracking-[0.3em] text-center font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500"
                placeholder="000000"
              />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={submitting || otp.length !== 6}
              className="w-full bg-brand-gradient text-white font-semibold py-2.5 rounded-full disabled:opacity-50 hover:shadow-glow transition-all"
            >
              {submitting ? 'Verifying...' : 'Verify Code'}
            </button>
            <button
              type="button"
              onClick={() => setStep(STEPS.EMAIL)}
              className="w-full text-sm text-gray-500 hover:text-brand-600"
            >
              Use a different email
            </button>
          </form>
        )}

        {step === STEPS.RESET && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div>
              <label className="text-sm text-gray-600 block mb-1">New Password</label>
              <div className="relative">
                <input
                  required
                  type={showNewPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 pr-20 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 px-3 text-sm text-brand-600 hover:text-brand-700"
                >
                  {showNewPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              <PasswordStrengthMeter password={newPassword} />
            </div>
            <div>
              <label className="text-sm text-gray-600 block mb-1">Confirm New Password</label>
              <div className="relative">
                <input
                  required
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 pr-20 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 px-3 text-sm text-brand-600 hover:text-brand-700"
                >
                  {showConfirmPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              {confirmPassword && !passwordsMatch && (
                <p className="text-xs text-red-500 mt-1">Passwords do not match</p>
              )}
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-brand-gradient text-white font-semibold py-2.5 rounded-full disabled:opacity-50 hover:shadow-glow transition-all"
            >
              {submitting ? 'Saving...' : 'Reset Password'}
            </button>
          </form>
        )}

        <p className="text-sm text-gray-500 mt-4 text-center">
          Remembered your password?{' '}
          <Link to={`${base}/login`} className="text-brand-600 hover:underline font-medium">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
