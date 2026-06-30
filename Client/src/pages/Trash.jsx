import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { HiOutlineTrash, HiOutlineRefresh } from 'react-icons/hi';
import { imageAPI } from '../services/api';
import EmptyState from '../components/ui/EmptyState';
import toast from 'react-hot-toast';

export default function Trash() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['trash'],
    queryFn: () => imageAPI.getImages({ deleted: 'true', limit: 100 }).then(r => r.data),
  });

  const restoreMutation = useMutation({
    mutationFn: (id) => imageAPI.restoreImage(id),
    onSuccess: () => { queryClient.invalidateQueries(['trash']); queryClient.invalidateQueries(['dashboard']); toast.success('Image restored'); },
  });

  const permanentDeleteMutation = useMutation({
    mutationFn: (id) => imageAPI.permanentDeleteImage(id),
    onSuccess: () => { queryClient.invalidateQueries(['trash']); queryClient.invalidateQueries(['dashboard']); toast.success('Permanently deleted'); },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Trash</h1>

      {isLoading ? (
        <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="h-16 skeleton rounded-xl" />)}</div>
      ) : data?.data?.length > 0 ? (
        <div className="space-y-3">
          {data.data.map((img) => (
            <motion.div key={img.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card rounded-2xl p-4 flex items-center gap-4">
              <img src={img.thumbnail_path || img.path} alt="" className="w-16 h-16 rounded-xl object-cover" />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 dark:text-white truncate">{img.title}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Deleted {new Date(img.deleted_at).toLocaleDateString()}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => restoreMutation.mutate(img.id)} className="btn-secondary text-sm flex items-center gap-1">
                  <HiOutlineRefresh className="w-4 h-4" /> Restore
                </button>
                <button onClick={() => { if (confirm('Permanently delete this image?')) permanentDeleteMutation.mutate(img.id); }} className="btn-danger text-sm">
                  Delete
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <EmptyState icon={HiOutlineTrash} title="Trash is empty" description="Deleted images will appear here" />
      )}
    </div>
  );
}
