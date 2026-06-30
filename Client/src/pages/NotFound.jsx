import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiOutlinePhotograph } from 'react-icons/hi';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50 dark:bg-gray-900">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
        <div className="w-24 h-24 mx-auto mb-6 rounded-3xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
          <HiOutlinePhotograph className="w-12 h-12 text-gray-400" />
        </div>
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">404</h1>
        <p className="text-gray-500 dark:text-gray-400 mb-6">This page doesn't exist</p>
        <Link to="/dashboard" className="btn-primary inline-flex">Go Home</Link>
      </motion.div>
    </div>
  );
}
