import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiOutlineHeart, HiOutlineDownload, HiOutlinePencil, HiOutlineTrash, HiHeart, HiOutlineClock, HiOutlineTag } from 'react-icons/hi';
import { formatFileSize } from '../../utils/helpers';

export default function ImageCard({ image, onFavorite, onDelete, onEdit }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass-card rounded-2xl overflow-hidden group"
    >
      <Link to={`/images/${image.id}`} className="block relative aspect-square overflow-hidden">
        <img
          src={image.thumbnail_path || image.path}
          alt={image.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between opacity-0 group-hover:opacity-100 transition-opacity translate-y-2 group-hover:translate-y-0 duration-300">
          <div className="flex gap-1">
            <button onClick={(e) => { e.preventDefault(); onFavorite?.(image.id); }} className="p-2 rounded-lg bg-white/20 backdrop-blur-sm hover:bg-white/40 text-white transition-all">
              {image.is_favorite ? <HiHeart className="w-4 h-4 text-red-400" /> : <HiOutlineHeart className="w-4 h-4" />}
            </button>
            <button onClick={(e) => { e.preventDefault(); }} className="p-2 rounded-lg bg-white/20 backdrop-blur-sm hover:bg-white/40 text-white transition-all">
              <HiOutlineDownload className="w-4 h-4" />
            </button>
            {onEdit && (
              <button onClick={(e) => { e.preventDefault(); onEdit(image); }} className="p-2 rounded-lg bg-white/20 backdrop-blur-sm hover:bg-white/40 text-white transition-all">
                <HiOutlinePencil className="w-4 h-4" />
              </button>
            )}
          </div>
          <button onClick={(e) => { e.preventDefault(); onDelete?.(image.id); }} className="p-2 rounded-lg bg-red-500/60 backdrop-blur-sm hover:bg-red-500/80 text-white transition-all">
            <HiOutlineTrash className="w-4 h-4" />
          </button>
        </div>
      </Link>
      <div className="p-3">
        <h3 className="text-sm font-medium text-gray-900 dark:text-white truncate">{image.title}</h3>
        <div className="flex items-center gap-3 mt-2 text-xs text-gray-500 dark:text-gray-400">
          <span className="flex items-center gap-1"><HiOutlineClock className="w-3 h-3" />{new Date(image.created_at).toLocaleDateString()}</span>
          <span>{formatFileSize(image.file_size)}</span>
        </div>
        {image.tags && (
          <div className="flex items-center gap-1 mt-2">
            <HiOutlineTag className="w-3 h-3 text-gray-400" />
            <span className="text-xs text-gray-400 dark:text-gray-500 truncate">{image.tags}</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
