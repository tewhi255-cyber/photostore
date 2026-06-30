import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { HiOutlineStar } from 'react-icons/hi';
import { favoriteAPI } from '../services/api';
import ImageCard from '../components/ui/ImageCard';
import { GallerySkeleton } from '../components/ui/LoadingSkeleton';
import EmptyState from '../components/ui/EmptyState';
import toast from 'react-hot-toast';

export default function Favorites() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['favorites'],
    queryFn: () => favoriteAPI.getAll({ limit: 100 }).then(r => r.data),
  });

  const unfavMutation = useMutation({
    mutationFn: (id) => favoriteAPI.toggle(id),
    onSuccess: () => { queryClient.invalidateQueries(['favorites']); toast.success('Removed from favorites'); },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Favorites</h1>

      {isLoading ? <GallerySkeleton /> : data?.data?.length > 0 ? (
        <motion.div layout className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {data.data.map((img) => (
            <ImageCard key={img.id} image={{ ...img, is_favorite: true }} onFavorite={(id) => unfavMutation.mutate(id)} />
          ))}
        </motion.div>
      ) : (
        <EmptyState icon={HiOutlineStar} title="No favorites yet" description="Favorite images to find them quickly" />
      )}
    </div>
  );
}
