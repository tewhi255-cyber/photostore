import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { HiOutlineArrowLeft, HiOutlineHeart, HiHeart, HiOutlineDownload, HiOutlineTrash, HiOutlinePencil, HiOutlineClock, HiOutlineTag, HiOutlineEye, HiOutlinePhotograph } from 'react-icons/hi';
import { imageAPI, favoriteAPI } from '../services/api';
import { formatFileSize, formatDate } from '../utils/helpers';
import toast from 'react-hot-toast';
import { useState } from 'react';

export default function ImageDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const { data: image, isLoading } = useQuery({
    queryKey: ['image', id],
    queryFn: () => imageAPI.getImage(id).then(r => r.data.data),
  });

  const favMutation = useMutation({
    mutationFn: () => favoriteAPI.toggle(id),
    onSuccess: () => { queryClient.invalidateQueries(['image', id]); queryClient.invalidateQueries(['images']); },
  });

  const deleteMutation = useMutation({
    mutationFn: () => imageAPI.deleteImage(id),
    onSuccess: () => { toast.success('Moved to trash'); navigate('/gallery'); },
  });

  const updateMutation = useMutation({
    mutationFn: (data) => imageAPI.updateImage(id, data),
    onSuccess: () => { queryClient.invalidateQueries(['image', id]); toast.success('Updated'); setEditing(false); },
  });

  const downloadMutation = useMutation({
    mutationFn: () => imageAPI.incrementDownload(id),
  });

  if (isLoading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" /></div>;
  if (!image) return <div className="text-center py-20 text-gray-500">Image not found</div>;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors">
          <HiOutlineArrowLeft className="w-5 h-5" />
        </button>
        {editing ? (
          <input value={title} onChange={(e) => setTitle(e.target.value)} className="input-field flex-1" />
        ) : (
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">{image.title}</h1>
        )}
      </div>

      <div className="glass-card rounded-3xl overflow-hidden mb-6">
        <img src={image.path} alt={image.title} className="w-full max-h-[70vh] object-contain bg-black/5 dark:bg-black/20" />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="glass-card rounded-2xl p-6 space-y-4">
          <h2 className="font-semibold text-gray-900 dark:text-white">Details</h2>
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
              <HiOutlineClock className="w-4 h-4 text-gray-400" />
              <span>Uploaded {formatDate(image.created_at)}</span>
            </div>
            <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
              <HiOutlinePhotograph className="w-4 h-4 text-gray-400" />
              <span>Resolution: {image.width} x {image.height}</span>
            </div>
            <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
              <HiOutlineDownload className="w-4 h-4 text-gray-400" />
              <span>Size: {formatFileSize(image.file_size)}</span>
            </div>
            <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
              <HiOutlineEye className="w-4 h-4 text-gray-400" />
              <span>{image.view_count} views · {image.download_count} downloads</span>
            </div>
          </div>

          {editing ? (
            <div className="space-y-3">
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" className="input-field" rows={3} />
              <div className="flex gap-2">
                <button onClick={() => updateMutation.mutate({ title, description })} className="btn-primary text-sm">Save</button>
                <button onClick={() => setEditing(false)} className="btn-secondary text-sm">Cancel</button>
              </div>
            </div>
          ) : (
            <>
              {image.description && <p className="text-gray-600 dark:text-gray-300 text-sm">{image.description}</p>}
              <button onClick={() => { setEditing(true); setTitle(image.title); setDescription(image.description || ''); }} className="btn-ghost text-sm w-full flex items-center justify-center gap-2">
                <HiOutlinePencil className="w-4 h-4" /> Edit
              </button>
            </>
          )}

          {image.tags && (
            <div className="flex flex-wrap gap-2">
              {image.tags.split(',').map((tag) => (
                <span key={tag} className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-xs text-gray-600 dark:text-gray-300">{tag.trim()}</span>
              ))}
            </div>
          )}
        </div>

        <div className="glass-card rounded-2xl p-6 space-y-3">
          <h2 className="font-semibold text-gray-900 dark:text-white">Actions</h2>
          <button onClick={() => favMutation.mutate()} className="btn-secondary w-full flex items-center justify-center gap-2">
            {image.is_favorite ? <HiHeart className="w-5 h-5 text-red-500" /> : <HiOutlineHeart className="w-5 h-5" />}
            {image.is_favorite ? 'Favorited' : 'Add to Favorites'}
          </button>
          <a href={image.path} download className="btn-primary w-full flex items-center justify-center gap-2" onClick={() => downloadMutation.mutate()}>
            <HiOutlineDownload className="w-5 h-5" /> Download
          </a>
          <button onClick={() => deleteMutation.mutate()} className="btn-danger w-full flex items-center justify-center gap-2">
            <HiOutlineTrash className="w-5 h-5" /> Move to Trash
          </button>
        </div>
      </div>
    </motion.div>
  );
}
