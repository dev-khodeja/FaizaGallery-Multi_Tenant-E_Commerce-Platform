import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext.jsx';
import PasswordStrengthMeter from '../../components/PasswordStrengthMeter.jsx';
import { getPasswordStrength } from '../../utils/passwordRules.js';

export default function DashboardSettings() {
  const { user, updateProfile } = useAuth();
  const [profileForm, setProfileForm] = useState({ name: user?.name || '', email: user?.email || '' });
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [savingPassword, setSavingPassword] = useState(false);

  const { isValid: isPasswordStrong } = getPasswordStrength(passwordForm.newPassword);
  const passwordsMatch = passwordForm.newPassword && passwordForm.newPassword === passwordForm.confirmPassword;

  const handleProfileChange = (e) => setProfileForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  const handlePasswordChange = (e) => setPasswordForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateProfile({ name: profileForm.name, email: profileForm.email });
      toast.success('Profile updated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Update failed');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!isPasswordStrong) {
      toast.error('New password does not meet strength requirements');
      return;
    }
    if (!passwordsMatch) {
      toast.error('New passwords do not match');
      return;
    }
    setSavingPassword(true);
    try {
      await updateProfile({
        currentPassword: passwordForm.currentPassword,
        password: passwordForm.newPassword,
      });
      toast.success('Password changed');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Password change failed');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-gray-900">Account Settings</h1>
        <p className="text-gray-500 text-sm mt-1">Manage your personal information and password.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-6">
        <h2 className="font-semibold text-gray-800 mb-4">Personal Information</h2>
        <form onSubmit={handleProfileSubmit} className="space-y-4 max-w-md">
          <div>
            <label className="text-sm text-gray-600 block mb-1">Full Name</label>
            <input
              required
              name="name"
              value={profileForm.name}
              onChange={handleProfileChange}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-sm text-gray-600 block mb-1">Email</label>
            <input
              required
              type="email"
              name="email"
              value={profileForm.email}
              onChange={handleProfileChange}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={savingProfile}
            className="bg-brand-gradient hover:shadow-glow text-white font-semibold px-5 py-2.5 rounded-full text-sm disabled:opacity-50 hover:-translate-y-0.5 transition-all"
          >
            {savingProfile ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-6">
        <h2 className="font-semibold text-gray-800 mb-4">Change Password</h2>
        <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-md">
          <div>
            <label className="text-sm text-gray-600 block mb-1">Current Password</label>
            <input
              required
              type="password"
              name="currentPassword"
              value={passwordForm.currentPassword}
              onChange={handlePasswordChange}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-sm text-gray-600 block mb-1">New Password</label>
            <input
              required
              type="password"
              name="newPassword"
              value={passwordForm.newPassword}
              onChange={handlePasswordChange}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
            <PasswordStrengthMeter password={passwordForm.newPassword} />
          </div>
          <div>
            <label className="text-sm text-gray-600 block mb-1">Confirm New Password</label>
            <input
              required
              type="password"
              name="confirmPassword"
              value={passwordForm.confirmPassword}
              onChange={handlePasswordChange}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
            {passwordForm.confirmPassword && !passwordsMatch && (
              <p className="text-xs text-red-500 mt-1">Passwords do not match</p>
            )}
          </div>
          <button
            type="submit"
            disabled={savingPassword || !isPasswordStrong || !passwordsMatch}
            className="bg-brand-gradient hover:shadow-glow text-white font-semibold px-5 py-2.5 rounded-full text-sm disabled:opacity-50 hover:-translate-y-0.5 transition-all"
          >
            {savingPassword ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
