import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { HiOutlineCollection, HiOutlinePlus, HiOutlinePhotograph, HiOutlinePencil, HiOutlineTrash } from 'react-icons/hi';
import { albumAPI } from '../services/api';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

export default function Albums() {
  const [showCreate, setShowCreate] = useState(false);
  const queryClient = useQueryClient();

  const { data: albums, isLoading } = useQuery({
    queryKey: ['albums'],
    queryFn: () => albumAPI.getAll().then(r => r.data.data),
  });

  const createMutation = useMutation({
    mutationFn: (data) => albumAPI.create(data),
    onSuccess: () => { queryClient.invalidateQueries(['albums']); setShowCreate(false); toast.success('Album created'); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => albumAPI.delete(id),
    onSuccess: () => { queryClient.invalidateQueries(['albums']); toast.success('Album deleted'); },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Albums</h1>
        <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2">
          <HiOutlinePlus className="w-5 h-5" /> New Album
        </button>
      </div>

      {showCreate && <CreateAlbumForm onSubmit={(d) => createMutation.mutate(d)} onClose={() => setShowCreate(false)} />}

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="h-48 skeleton rounded-2xl" />)}
        </div>
      ) : albums?.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {albums.map((album, i) => (
            <motion.div key={album.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} className="group">
              <Link to={`/albums/${album.id}`} className="block glass-card rounded-2xl overflow-hidden">
                <div className="aspect-[4/3] bg-gradient-to-br from-primary-100 to-purple-100 dark:from-primary-900/30 dark:to-purple-900/30 flex items-center justify-center relative">
                  {album.cover_image_id ? (
                    <img src={`/api/images/${album.cover_image_id}/thumbnail`} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <HiOutlineCollection className="w-12 h-12 text-gray-300 dark:text-gray-600" />
                  )}
                  <div className="absolute top-3 right-3">
                    <span className="px-2 py-1 bg-black/40 backdrop-blur-sm rounded-lg text-white text-xs">{album.image_count || 0} photos</span>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-medium text-gray-900 dark:text-white truncate">{album.name}</h3>
                  {album.description && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 truncate">{album.description}</p>}
                </div>
              </Link>
              <div className="flex gap-1 mt-2 px-1">
                <button onClick={() => deleteMutation.mutate(album.id)} className="text-xs text-red-500 hover:text-red-600 px-3 py-1 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                  <HiOutlineTrash className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <HiOutlineCollection className="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
          <p className="text-gray-500 dark:text-gray-400">No albums yet. Create your first album!</p>
        </div>
      )}
    </div>
  );
}

function CreateAlbumForm({ onSubmit, onClose }) {
  const { register, handleSubmit, formState: { errors } } = useForm();
  return (
    <motion.form initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} onSubmit={handleSubmit(onSubmit)} className="glass-card rounded-2xl p-6 space-y-4">
      <input {...register('name', { required: 'Name required' })} placeholder="Album name" className="input-field" />
      {errors.name && <p className="text-red-500 text-xs">{errors.name.message}</p>}
      <input {...register('description')} placeholder="Description (optional)" className="input-field" />
      <div className="flex gap-2">
        <button type="submit" className="btn-primary text-sm">Create</button>
        <button type="button" onClick={onClose} className="btn-secondary text-sm">Cancel</button>
      </div>
    </motion.form>
  );
}
