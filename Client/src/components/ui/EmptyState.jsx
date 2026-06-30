import { motion } from 'framer-motion';
import { HiOutlinePhotograph } from 'react-icons/hi';

export default function EmptyState({ icon: Icon = HiOutlinePhotograph, title = 'Nothing here', description = 'Get started by adding some content', action }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-20 h-20 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-6">
        <Icon className="w-10 h-10 text-gray-400 dark:text-gray-500" />
      </div>
      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">{title}</h3>
      <p className="text-gray-500 dark:text-gray-400 text-center mb-6 max-w-sm">{description}</p>
      {action}
    </motion.div>
  );
}
