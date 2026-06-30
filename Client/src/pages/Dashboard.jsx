import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { HiOutlinePhotograph, HiOutlineCollection, HiOutlineStar, HiOutlineTrash, HiOutlineUpload, HiOutlineFolderOpen } from 'react-icons/hi';
import { dashboardAPI } from '../services/api';
import { formatFileSize } from '../utils/helpers';
import { StatSkeleton } from '../components/ui/LoadingSkeleton';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const { data, isLoading } = useQuery({ queryKey: ['dashboard'], queryFn: () => dashboardAPI.getStats().then(r => r.data.data) });

  const stats = [
    { label: 'Total Images', value: data?.total_images || 0, icon: HiOutlinePhotograph, color: 'from-blue-500 to-cyan-500', to: '/gallery' },
    { label: 'Albums', value: data?.total_albums || 0, icon: HiOutlineCollection, color: 'from-purple-500 to-pink-500', to: '/albums' },
    { label: 'Favorites', value: data?.total_favorites || 0, icon: HiOutlineStar, color: 'from-amber-500 to-orange-500', to: '/favorites' },
    { label: 'Trash', value: data?.trash_count || 0, icon: HiOutlineTrash, color: 'from-red-500 to-rose-500', to: '/trash' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Welcome back, {user?.full_name}</p>
        </div>
        <Link to="/gallery" className="btn-primary flex items-center gap-2">
          <HiOutlineUpload className="w-5 h-5" />
          <span className="hidden sm:inline">Upload</span>
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading ? Array.from({ length: 4 }).map((_, i) => <StatSkeleton key={i} />) : stats.map((stat, i) => (
          <Link to={stat.to} key={i}>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass-card rounded-2xl p-5 hover:shadow-xl transition-all duration-300 group">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{stat.label}</p>
            </motion.div>
          </Link>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Storage Usage</h2>
          {data && (
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-500 dark:text-gray-400">{formatFileSize(data.storage_used)} used</span>
                <span className="text-gray-500 dark:text-gray-400">{formatFileSize(data.storage_limit)} limit</span>
              </div>
              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-primary-500 to-purple-500 rounded-full transition-all duration-700"
                  style={{ width: `${Math.min((data.storage_used / data.storage_limit) * 100, 100)}%` }}
                />
              </div>
              <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">{((data.storage_used / data.storage_limit) * 100).toFixed(1)}% used</p>
            </div>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="glass-card rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recent Uploads</h2>
          {isLoading ? (
            <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-14 bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse" />)}</div>
          ) : data?.recent_images?.length > 0 ? (
            <div className="space-y-3">
              {data.recent_images.slice(0, 5).map((img) => (
                <Link to={`/images/${img.id}`} key={img.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                  <img src={img.thumbnail_path || img.path} alt="" className="w-12 h-12 rounded-lg object-cover" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{img.title}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{new Date(img.created_at).toLocaleDateString()}</p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-400">
              <HiOutlineFolderOpen className="w-10 h-10 mx-auto mb-2" />
              <p>No images yet</p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
