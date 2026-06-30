import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { HiOutlineSearch, HiOutlineFilter, HiOutlineX, HiOutlineUpload, HiOutlinePhotograph } from 'react-icons/hi';
import { imageAPI, favoriteAPI, categoryAPI } from '../services/api';
import ImageCard from '../components/ui/ImageCard';
import { GallerySkeleton } from '../components/ui/LoadingSkeleton';
import EmptyState from '../components/ui/EmptyState';
import toast from 'react-hot-toast';

export default function Gallery() {
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ sort: 'newest', category: '', type: '' });
  const [showFilters, setShowFilters] = useState(false);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['images', search, filters],
    queryFn: () => imageAPI.getImages({ search, ...filters, limit: 50 }).then(r => r.data),
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoryAPI.getAll().then(r => r.data.data),
  });

  const favMutation = useMutation({
    mutationFn: (id) => favoriteAPI.toggle(id),
    onSuccess: () => { queryClient.invalidateQueries(['images']); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => imageAPI.deleteImage(id),
    onSuccess: () => { queryClient.invalidateQueries(['images']); queryClient.invalidateQueries(['dashboard']); toast.success('Moved to trash'); },
  });

  const clearFilters = () => setFilters({ sort: 'newest', category: '', type: '' });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Gallery</h1>
        <div className="flex gap-2">
          <button onClick={() => setShowFilters(!showFilters)} className={`btn-secondary flex items-center gap-2 ${showFilters ? 'ring-2 ring-primary-500' : ''}`}>
            <HiOutlineFilter className="w-4 h-4" /> Filters
          </button>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-1 flex items-center">
        <HiOutlineSearch className="w-5 h-5 text-gray-400 ml-3" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by title, description, tags..." className="w-full px-3 py-3 bg-transparent text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none" />
        {search && <button onClick={() => setSearch('')} className="p-2 mr-1 text-gray-400 hover:text-gray-600"><HiOutlineX className="w-4 h-4" /></button>}
      </div>

      <AnimateFilters show={showFilters} filters={filters} setFilters={setFilters} categories={categories} clearFilters={clearFilters} />

      {isLoading ? <GallerySkeleton /> : !data?.data?.length ? (
        <EmptyState icon={HiOutlinePhotograph} title="No images found" description={search ? 'Try different search terms' : 'Upload your first image to get started'} />
      ) : (
        <motion.div layout className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {data.data.map((img) => (
            <ImageCard
              key={img.id}
              image={img}
              onFavorite={(id) => favMutation.mutate(id)}
              onDelete={(id) => deleteMutation.mutate(id)}
            />
          ))}
        </motion.div>
      )}
    </div>
  );
}

function AnimateFilters({ show, filters, setFilters, categories, clearFilters }) {
  return show ? (
    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="glass-card rounded-2xl overflow-hidden">
      <div className="p-4 flex flex-wrap gap-4 items-end">
        <div>
          <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Sort</label>
          <select value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value })} className="input-field py-2 pr-8">
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="name">Name</option>
            <option value="file_size">File size</option>
            <option value="most_viewed">Most viewed</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Category</label>
          <select value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })} className="input-field py-2 pr-8">
            <option value="">All</option>
            {categories?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Type</label>
          <select value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value })} className="input-field py-2 pr-8">
            <option value="">All</option>
            <option value="image/jpeg">JPEG</option>
            <option value="image/png">PNG</option>
            <option value="image/gif">GIF</option>
            <option value="image/webp">WEBP</option>
          </select>
        </div>
        <button onClick={clearFilters} className="btn-ghost text-sm">Clear</button>
      </div>
    </motion.div>
  ) : null;
}
