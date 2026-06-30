import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { HiOutlineArrowLeft, HiOutlinePlus, HiOutlineTrash, HiOutlineShare, HiOutlinePhotograph, HiOutlineX } from 'react-icons/hi';
import { albumAPI, imageAPI } from '../services/api';
import ImageCard from '../components/ui/ImageCard';
import { GallerySkeleton } from '../components/ui/LoadingSkeleton';
import EmptyState from '../components/ui/EmptyState';
import toast from 'react-hot-toast';
import { useState } from 'react';

export default function AlbumDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [addMode, setAddMode] = useState(false);

  const { data: album, isLoading } = useQuery({
    queryKey: ['album', id],
    queryFn: () => albumAPI.getOne(id).then(r => r.data.data),
  });

  const { data: images } = useQuery({
    queryKey: ['album-images', id],
    queryFn: () => albumAPI.getImages(id).then(r => r.data.data),
  });

  const removeMutation = useMutation({
    mutationFn: (imageId) => albumAPI.removeImage(id, imageId),
    onSuccess: () => { queryClient.invalidateQueries(['album-images', id]); queryClient.invalidateQueries(['albums']); toast.success('Removed from album'); },
  });

  const deleteMutation = useMutation({
    mutationFn: () => albumAPI.delete(id),
    onSuccess: () => { toast.success('Album deleted'); navigate('/albums'); },
  });

  if (isLoading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/albums')} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300">
            <HiOutlineArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">{album?.name}</h1>
            {album?.description && <p className="text-sm text-gray-500">{album.description}</p>}
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setAddMode(!addMode)} className="btn-secondary flex items-center gap-2">
            <HiOutlinePlus className="w-4 h-4" /> Add
          </button>
          <button onClick={() => deleteMutation.mutate()} className="btn-danger flex items-center gap-2">
            <HiOutlineTrash className="w-4 h-4" />
          </button>
        </div>
      </div>

      <AddImagesToAlbum albumId={id} open={addMode} onClose={() => setAddMode(false)} />

      {images?.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {images.map((img) => (
            <div key={img.id} className="relative group">
              <ImageCard image={img} />
              <button onClick={() => removeMutation.mutate(img.id)} className="absolute top-2 right-2 p-1.5 rounded-lg bg-red-500/70 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                <HiOutlineX className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState icon={HiOutlinePhotograph} title="Empty album" description="Add images to this album" />
      )}
    </div>
  );
}

function AddImagesToAlbum({ albumId, open, onClose }) {
  const queryClient = useQueryClient();
  const { data: allImages } = useQuery({
    queryKey: ['images', 'all'],
    queryFn: () => imageAPI.getImages({ limit: 100 }).then(r => r.data.data),
    enabled: open,
  });
  const [selected, setSelected] = useState([]);

  const addMutation = useMutation({
    mutationFn: (ids) => albumAPI.addImages(albumId, ids),
    onSuccess: () => { queryClient.invalidateQueries(['album-images', albumId]); toast.success('Images added'); onClose(); setSelected([]); },
  });

  if (!open) return null;
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card rounded-2xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-900 dark:text-white">Select images to add</h3>
        <div className="flex gap-2">
          <button onClick={() => addMutation.mutate(selected)} disabled={!selected.length} className="btn-primary text-sm">Add ({selected.length})</button>
          <button onClick={onClose} className="btn-secondary text-sm">Cancel</button>
        </div>
      </div>
      <div className="grid grid-cols-4 md:grid-cols-6 gap-3 max-h-64 overflow-y-auto">
        {allImages?.filter(i => !i.is_deleted).map((img) => (
          <button key={img.id} onClick={() => setSelected(prev => prev.includes(img.id) ? prev.filter(id => id !== img.id) : [...prev, img.id])}
            className={`aspect-square rounded-xl overflow-hidden border-2 transition-all ${selected.includes(img.id) ? 'border-primary-500 ring-2 ring-primary-200' : 'border-transparent'}`}>
            <img src={img.thumbnail_path || img.path} alt="" className="w-full h-full object-cover" />
          </button>
        ))}
      </div>
    </motion.div>
  );
}
