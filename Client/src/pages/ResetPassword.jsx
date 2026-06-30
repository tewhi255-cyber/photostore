import { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { HiOutlinePhotograph } from 'react-icons/hi';
import toast from 'react-hot-toast';
import { authAPI } from '../services/api';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { register, handleSubmit, watch, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    try {
      await authAPI.resetPassword({ ...data, token: searchParams.get('token') });
      toast.success('Password reset! Please login');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-primary-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="glass-card rounded-3xl p-8 md:p-10">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <HiOutlinePhotograph className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Reset password</h1>
          </div>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <input {...register('password', { required: 'Password required', minLength: { value: 6, message: 'Min 6 characters' } })} type="password" placeholder="New Password" className="input-field" />
            {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>}
            <input {...register('confirm_password', { validate: (v) => v === watch('password') || 'Passwords do not match' })} type="password" placeholder="Confirm Password" className="input-field" />
            {errors.confirm_password && <p className="text-red-500 text-sm mt-1">{errors.confirm_password.message}</p>}
            <button type="submit" className="btn-primary w-full">Reset Password</button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
