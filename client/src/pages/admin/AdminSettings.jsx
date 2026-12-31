import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext.jsx';
import PasswordStrengthMeter from '../../components/PasswordStrengthMeter.jsx';
import { getPasswordStrength } from '../../utils/passwordRules.js';

export default function AdminSettings() {
  const { user, updateProfile } = useAuth();
  const [email, setEmail] = useState(user?.email || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const emailChanged = email.trim().toLowerCase() !== user?.email;
  const passwordChanged = Boolean(newPassword);
  const credentialsChanged = emailChanged || passwordChanged;
  const passwordIsStrong = getPasswordStrength(newPassword).isValid;
  const passwordsMatch = newPassword === confirmPassword;

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!credentialsChanged) {
      toast.error('Change your email or enter a new password first');
      return;
    }
    if (!currentPassword) {
      toast.error('Enter your current password to confirm these changes');
      return;
    }
    if (passwordChanged && !passwordIsStrong) {
      toast.error('New password does not meet strength requirements');
      return;
    }
    if (passwordChanged && !passwordsMatch) {
      toast.error('New passwords do not match');
      return;
    }

    setSaving(true);
    try {
      const payload = { email: email.trim(), currentPassword };
      if (passwordChanged) payload.password = newPassword;
      const updatedUser = await updateProfile(payload);
      setEmail(updatedUser.email);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Admin account updated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not update admin account');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-gray-900">Admin Settings</h1>
        <p className="mt-1 text-sm text-gray-500">Update the email and password used to sign in to your admin account.</p>
      </div>

      <div className="max-w-2xl rounded-2xl bg-white p-5 shadow-sm sm:p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="admin-email" className="mb-1 block text-sm font-medium text-gray-700">
              Admin email
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-transparent focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            <p className="mt-1 text-xs text-gray-500">Use this email the next time you sign in.</p>
          </div>

          <div className="border-t border-gray-100 pt-5">
            <h2 className="font-semibold text-gray-800">Change password</h2>
            <p className="mt-1 text-xs text-gray-500">Leave the new password fields empty to keep your current password.</p>
          </div>

          <div>
            <label htmlFor="admin-current-password" className="mb-1 block text-sm font-medium text-gray-700">
              Current password
            </label>
            <input
              id="admin-current-password"
              type="password"
              autoComplete="current-password"
              required={credentialsChanged}
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-transparent focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div>
            <label htmlFor="admin-new-password" className="mb-1 block text-sm font-medium text-gray-700">
              New password
            </label>
            <input
              id="admin-new-password"
              type="password"
              autoComplete="new-password"
              minLength={12}
              maxLength={128}
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-transparent focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            {newPassword && <PasswordStrengthMeter password={newPassword} />}
          </div>

          <div>
            <label htmlFor="admin-confirm-password" className="mb-1 block text-sm font-medium text-gray-700">
              Confirm new password
            </label>
            <input
              id="admin-confirm-password"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-transparent focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            {confirmPassword && !passwordsMatch && (
              <p className="mt-1 text-xs text-red-500">Passwords do not match</p>
            )}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-brand-gradient px-5 py-2.5 text-sm font-semibold text-white transition-all hover:shadow-glow disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save account settings'}
          </button>
        </form>
      </div>
    </div>
  );
}
