import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { HiOutlineUsers, HiOutlinePhotograph, HiOutlineArchive, HiOutlineShieldCheck, HiOutlineTrash, HiOutlineEye, HiOutlineChartBar } from 'react-icons/hi';
import { dashboardAPI, userAPI, imageAPI } from '../services/api';
import { formatFileSize } from '../utils/helpers';
import toast from 'react-hot-toast';
import { TableSkeleton } from '../components/ui/LoadingSkeleton';

export default function Admin() {
  const [tab, setTab] = useState('overview');

  const tabs = [
    { id: 'overview', label: 'Overview', icon: HiOutlineChartBar },
    { id: 'users', label: 'Users', icon: HiOutlineUsers },
    { id: 'images', label: 'Images', icon: HiOutlinePhotograph },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <HiOutlineShieldCheck className="w-6 h-6 text-primary-600" />
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Admin Panel</h1>
      </div>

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

      {tab === 'overview' && <AdminOverview />}
      {tab === 'users' && <AdminUsers />}
      {tab === 'images' && <AdminImages />}
    </div>
  );
}

function AdminOverview() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => dashboardAPI.getAdminStats().then(r => r.data.data),
  });

  if (isLoading) return <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{[...Array(4)].map((_, i) => <div key={i} className="h-24 skeleton rounded-2xl" />)}</div>;

  const stats = [
    { label: 'Total Users', value: data?.total_users, icon: HiOutlineUsers, color: 'from-blue-500 to-cyan-500' },
    { label: 'Active Users', value: data?.active_users, icon: HiOutlineUsers, color: 'from-green-500 to-emerald-500' },
    { label: 'Total Images', value: data?.total_images, icon: HiOutlinePhotograph, color: 'from-purple-500 to-pink-500' },
    { label: 'Total Albums', value: data?.total_albums, icon: HiOutlineArchive, color: 'from-amber-500 to-orange-500' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass-card rounded-2xl p-5">
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center mb-3`}>
              <s.icon className="w-5 h-5 text-white" />
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{s.value}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{s.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="glass-card rounded-2xl p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Storage by User</h3>
          <div className="space-y-3">
            {data?.storage_by_user?.map((u) => (
              <div key={u.id} className="flex items-center justify-between text-sm">
                <span className="text-gray-700 dark:text-gray-300 truncate">{u.full_name}</span>
                <span className="text-gray-500">{formatFileSize(u.storage_used)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Images by Type</h3>
          <div className="space-y-3">
            {data?.images_by_type?.map((t, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span className="text-gray-700 dark:text-gray-300">{t.mime_type}</span>
                <span className="text-gray-500">{t.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-6">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Recent Users</h3>
        <div className="space-y-3">
          {data?.recent_users?.map((u) => (
            <div key={u.id} className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 font-medium text-xs">{u.full_name?.charAt(0)}</div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{u.full_name}</p>
                  <p className="text-xs text-gray-500">{u.email}</p>
                </div>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-xs ${u.role === 'admin' ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-600' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'}`}>{u.role}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function AdminUsers() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', page],
    queryFn: () => userAPI.getUsers({ page, limit: 20 }).then(r => r.data),
  });

  const toggleMutation = useMutation({
    mutationFn: (id) => userAPI.toggleUserStatus(id),
    onSuccess: () => { queryClient.invalidateQueries(['admin-users']); toast.success('Updated'); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => userAPI.deleteUser(id),
    onSuccess: () => { queryClient.invalidateQueries(['admin-users']); toast.success('User deleted'); },
  });

  if (isLoading) return <TableSkeleton />;

  return (
    <div className="glass-card rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-800/50">
            <tr>
              <th className="text-left p-4 font-medium text-gray-500 dark:text-gray-400">User</th>
              <th className="text-left p-4 font-medium text-gray-500 dark:text-gray-400 hidden md:table-cell">Email</th>
              <th className="text-left p-4 font-medium text-gray-500 dark:text-gray-400">Role</th>
              <th className="text-left p-4 font-medium text-gray-500 dark:text-gray-400 hidden sm:table-cell">Status</th>
              <th className="text-right p-4 font-medium text-gray-500 dark:text-gray-400">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50">
            {data?.data?.map((u) => (
              <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 font-medium text-xs">{u.full_name?.charAt(0)}</div>
                    <span className="font-medium text-gray-900 dark:text-white">{u.full_name}</span>
                  </div>
                </td>
                <td className="p-4 text-gray-500 dark:text-gray-400 hidden md:table-cell">{u.email}</td>
                <td className="p-4">
                  <span className={`px-2 py-0.5 rounded-full text-xs ${u.role === 'admin' ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-600' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'}`}>{u.role}</span>
                </td>
                <td className="p-4 hidden sm:table-cell">
                  <span className={`px-2 py-0.5 rounded-full text-xs ${u.is_active ? 'bg-green-100 dark:bg-green-900/30 text-green-600' : 'bg-red-100 dark:bg-red-900/30 text-red-600'}`}>{u.is_active ? 'Active' : 'Suspended'}</span>
                </td>
                <td className="p-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button onClick={() => toggleMutation.mutate(u.id)} className="text-xs text-primary-600 hover:underline">{u.is_active ? 'Suspend' : 'Activate'}</button>
                    <button onClick={() => { if (confirm('Delete this user?')) deleteMutation.mutate(u.id); }} className="text-xs text-red-500 hover:underline">Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data?.meta && (
        <div className="p-4 flex items-center justify-between border-t border-gray-100 dark:border-gray-700/50">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-ghost text-sm">Previous</button>
          <span className="text-sm text-gray-500">Page {data.meta.page} of {Math.ceil(data.meta.total / data.meta.limit)}</span>
          <button onClick={() => setPage(p => p + 1)} disabled={page >= Math.ceil(data.meta.total / data.meta.limit)} className="btn-ghost text-sm">Next</button>
        </div>
      )}
    </div>
  );
}

function AdminImages() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['admin-images'],
    queryFn: () => imageAPI.getImages({ limit: 50 }).then(r => r.data),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => imageAPI.deleteImage(id),
    onSuccess: () => { queryClient.invalidateQueries(['admin-images']); toast.success('Image deleted'); },
  });

  if (isLoading) return <TableSkeleton />;

  return (
    <div className="glass-card rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-800/50">
            <tr>
              <th className="text-left p-4 font-medium text-gray-500 dark:text-gray-400">Image</th>
              <th className="text-left p-4 font-medium text-gray-500 dark:text-gray-400 hidden md:table-cell">User</th>
              <th className="text-left p-4 font-medium text-gray-500 dark:text-gray-400 hidden sm:table-cell">Size</th>
              <th className="text-left p-4 font-medium text-gray-500 dark:text-gray-400 hidden lg:table-cell">Date</th>
              <th className="text-right p-4 font-medium text-gray-500 dark:text-gray-400">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50">
            {data?.data?.map((img) => (
              <tr key={img.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <img src={img.thumbnail_path || img.path} alt="" className="w-10 h-10 rounded-lg object-cover" />
                    <span className="font-medium text-gray-900 dark:text-white truncate max-w-[150px]">{img.title}</span>
                  </div>
                </td>
                <td className="p-4 text-gray-500 dark:text-gray-400 hidden md:table-cell">{img.user_id}</td>
                <td className="p-4 text-gray-500 hidden sm:table-cell">{formatFileSize(img.file_size)}</td>
                <td className="p-4 text-gray-500 hidden lg:table-cell">{new Date(img.created_at).toLocaleDateString()}</td>
                <td className="p-4 text-right">
                  <button onClick={() => deleteMutation.mutate(img.id)} className="text-xs text-red-500 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
