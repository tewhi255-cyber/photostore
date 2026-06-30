import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { HiOutlineShare, HiOutlineLink, HiOutlineX, HiOutlineClock, HiOutlineLockClosed } from 'react-icons/hi';
import { shareAPI } from '../services/api';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import EmptyState from '../components/ui/EmptyState';

export default function Shares() {
  const [showCreate, setShowCreate] = useState(false);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['shares'],
    queryFn: () => shareAPI.getMyShares().then(r => r.data.data),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => shareAPI.delete(id),
    onSuccess: () => { queryClient.invalidateQueries(['shares']); toast.success('Share link deleted'); },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Share Links</h1>
        <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2">
          <HiOutlineLink className="w-5 h-5" /> New Link
        </button>
      </div>

      {showCreate && <CreateShareForm onClose={() => setShowCreate(false)} />}

      {data?.length > 0 ? (
        <div className="space-y-3">
          {data.map((share) => (
            <motion.div key={share.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-2xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                  <HiOutlineLink className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{share.image_title || share.album_name || 'Shared item'}</p>
                  <div className="flex items-center gap-3 text-xs text-gray-500">
                    <span className="flex items-center gap-1"><HiOutlineClock className="w-3 h-3" />{share.view_count} views</span>
                    {share.is_password_protected && <span className="flex items-center gap-1"><HiOutlineLockClosed className="w-3 h-3" />Password</span>}
                    {share.expires_at && <span>Expires {new Date(share.expires_at).toLocaleDateString()}</span>}
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/shared/${share.token}`); toast.success('Link copied!'); }} className="btn-ghost text-sm">Copy</button>
                <button onClick={() => deleteMutation.mutate(share.id)} className="btn-ghost text-sm text-red-500"><HiOutlineX className="w-4 h-4" /></button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <EmptyState icon={HiOutlineShare} title="No share links" description="Create shareable links for your images and albums" />
      )}
    </div>
  );
}

function CreateShareForm({ onClose }) {
  const queryClient = useQueryClient();
  const { register, handleSubmit } = useForm();

  const mutation = useMutation({
    mutationFn: (data) => shareAPI.create(data),
    onSuccess: () => { queryClient.invalidateQueries(['shares']); toast.success('Share link created!'); onClose(); },
  });

  return (
    <motion.form initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} onSubmit={handleSubmit((d) => mutation.mutate(d))} className="glass-card rounded-2xl p-6 space-y-4">
      <input {...register('image_id')} type="number" placeholder="Image ID (optional)" className="input-field" />
      <input {...register('album_id')} type="number" placeholder="Album ID (optional)" className="input-field" />
      <input {...register('password')} type="password" placeholder="Password protect (optional)" className="input-field" />
      <input {...register('expires_in_hours')} type="number" placeholder="Expires in hours (optional)" className="input-field" />
      <div className="flex gap-2">
        <button type="submit" className="btn-primary text-sm">Create Link</button>
        <button type="button" onClick={onClose} className="btn-secondary text-sm">Cancel</button>
      </div>
    </motion.form>
  );
}
