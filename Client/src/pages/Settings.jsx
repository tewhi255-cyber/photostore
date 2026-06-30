import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { HiOutlineUser, HiOutlineLockClosed, HiOutlineMoon, HiOutlineSun, HiOutlineTrash, HiOutlinePhotograph } from 'react-icons/hi';
import { userAPI, authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { formatFileSize } from '../utils/helpers';
import toast from 'react-hot-toast';

export default function Settings() {
  const { user, updateUser, logout } = useAuth();
  const { dark, toggleTheme } = useTheme();
  const [tab, setTab] = useState('profile');

  const tabs = [
    { id: 'profile', label: 'Profile', icon: HiOutlineUser },
    { id: 'password', label: 'Password', icon: HiOutlineLockClosed },
    { id: 'appearance', label: 'Appearance', icon: HiOutlineMoon },
    { id: 'storage', label: 'Storage', icon: HiOutlinePhotograph },
    { id: 'danger', label: 'Danger Zone', icon: HiOutlineTrash },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>

      <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4">
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl whitespace-nowrap transition-all text-sm font-medium ${
              tab === t.id ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700/50'
            }`}>
            <t.icon className="w-4 h-4" /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'profile' && <ProfileSettings user={user} updateUser={updateUser} />}
      {tab === 'password' && <PasswordSettings />}
      {tab === 'appearance' && <AppearanceSettings dark={dark} toggleTheme={toggleTheme} />}
      {tab === 'storage' && <StorageSettings user={user} />}
      {tab === 'danger' && <DangerZone logout={logout} />}
    </div>
  );
}

function ProfileSettings({ user, updateUser }) {
  const { register, handleSubmit } = useForm({ defaultValues: { full_name: user?.full_name, username: user?.username, email: user?.email } });
  const [uploading, setUploading] = useState(false);

  const mutation = useMutation({
    mutationFn: (data) => userAPI.updateProfile(data),
    onSuccess: (res) => { updateUser(res.data.data); toast.success('Profile updated'); },
  });

  const handlePicture = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('profile_picture', file);
      const res = await userAPI.updateProfilePicture(fd);
      updateUser({ ...user, profile_picture: res.data.data.profile_picture });
      toast.success('Profile picture updated');
    } catch (err) { toast.error('Upload failed'); }
    setUploading(false);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card rounded-2xl p-6 space-y-6">
      <div className="flex items-center gap-4">
        <div className="relative">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-400 to-purple-500 flex items-center justify-center text-2xl text-white font-bold">
            {user?.profile_picture ? <img src={user.profile_picture} className="w-full h-full rounded-full object-cover" /> : user?.full_name?.charAt(0)}
          </div>
          <label className="absolute -bottom-1 -right-1 w-7 h-7 bg-primary-600 rounded-full flex items-center justify-center cursor-pointer hover:bg-primary-700 transition-colors">
            <span className="text-white text-xs">+</span>
            <input type="file" accept="image/*" className="hidden" onChange={handlePicture} />
          </label>
        </div>
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white">{user?.full_name}</h3>
          <p className="text-sm text-gray-500">@{user?.username}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
        <input {...register('full_name')} placeholder="Full name" className="input-field" />
        <input {...register('username')} placeholder="Username" className="input-field" />
        <input {...register('email')} placeholder="Email" className="input-field" />
        <button type="submit" className="btn-primary">Save Changes</button>
      </form>
    </motion.div>
  );
}

function PasswordSettings() {
  const { register, handleSubmit, watch, formState: { errors } } = useForm();

  const mutation = useMutation({
    mutationFn: (data) => authAPI.changePassword(data),
    onSuccess: () => toast.success('Password changed'),
    onError: (err) => toast.error(err.response?.data?.message || 'Failed'),
  });

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card rounded-2xl p-6">
      <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
        <input {...register('current_password', { required: 'Required' })} type="password" placeholder="Current password" className="input-field" />
        <input {...register('new_password', { required: 'Required', minLength: { value: 6, message: 'Min 6 characters' } })} type="password" placeholder="New password" className="input-field" />
        <input {...register('confirm_password', { validate: (v) => v === watch('new_password') || 'Passwords do not match' })} type="password" placeholder="Confirm password" className="input-field" />
        {errors.confirm_password && <p className="text-red-500 text-sm">{errors.confirm_password.message}</p>}
        <button type="submit" className="btn-primary">Change Password</button>
      </form>
    </motion.div>
  );
}

function AppearanceSettings({ dark, toggleTheme }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card rounded-2xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {dark ? <HiOutlineMoon className="w-5 h-5 text-gray-600 dark:text-gray-300" /> : <HiOutlineSun className="w-5 h-5 text-gray-600 dark:text-gray-300" />}
          <div>
            <p className="font-medium text-gray-900 dark:text-white">Dark Mode</p>
            <p className="text-sm text-gray-500">{dark ? 'On' : 'Off'}</p>
          </div>
        </div>
        <button onClick={toggleTheme} className={`w-14 h-7 rounded-full transition-colors relative ${dark ? 'bg-primary-600' : 'bg-gray-300'}`}>
          <div className={`w-5 h-5 bg-white rounded-full absolute top-1 transition-all ${dark ? 'left-8' : 'left-1'}`} />
        </button>
      </div>
    </motion.div>
  );
}

function StorageSettings({ user }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card rounded-2xl p-6 space-y-4">
      <h3 className="font-semibold text-gray-900 dark:text-white">Storage Usage</h3>
      <div className="flex justify-between text-sm mb-2">
        <span className="text-gray-500">{formatFileSize(user?.storage_used)} used</span>
        <span className="text-gray-500">{formatFileSize(user?.storage_limit)} limit</span>
      </div>
      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <div className="h-full bg-gradient-to-r from-primary-500 to-purple-500 rounded-full transition-all duration-700"
          style={{ width: `${Math.min((user?.storage_used / user?.storage_limit) * 100, 100)}%` }} />
      </div>
      <p className="text-sm text-gray-400">{((user?.storage_used / user?.storage_limit) * 100).toFixed(1)}% used</p>
    </motion.div>
  );
}

function DangerZone({ logout }) {
  const { register, handleSubmit } = useForm();

  const mutation = useMutation({
    mutationFn: (data) => userAPI.deleteAccount(data),
    onSuccess: () => { toast.success('Account deactivated'); logout(); },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed'),
  });

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card rounded-2xl p-6 space-y-4 border border-red-200 dark:border-red-900/50">
      <h3 className="font-semibold text-red-600 dark:text-red-400">Danger Zone</h3>
      <p className="text-sm text-gray-500">Once you delete your account, there is no going back. Please be certain.</p>
      <form onSubmit={handleSubmit((d) => { if (confirm('Are you sure?')) mutation.mutate(d); })} className="space-y-4">
        <input {...register('password', { required: 'Password required' })} type="password" placeholder="Enter your password to confirm" className="input-field border-red-300 dark:border-red-700" />
        <button type="submit" className="btn-danger">Delete My Account</button>
      </form>
    </motion.div>
  );
}
