import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { HiOutlinePhotograph } from 'react-icons/hi';
import toast from 'react-hot-toast';
import { authAPI } from '../services/api';

export default function ForgotPassword() {
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    try {
      await authAPI.forgotPassword(data);
      setSent(true);
      toast.success('Reset link sent if email exists');
    } catch {
      toast.error('Something went wrong');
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
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Forgot password?</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-2">{sent ? 'Check your email for reset instructions' : 'Enter your email to reset your password'}</p>
          </div>

          {!sent ? (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <input {...register('email', { required: 'Email required' })} placeholder="Email" className="input-field" />
              {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
              <button type="submit" className="btn-primary w-full">Send Reset Link</button>
            </form>
          ) : (
            <Link to="/login" className="btn-primary w-full block text-center">Back to Login</Link>
          )}

          <p className="text-center mt-6 text-gray-500 dark:text-gray-400 text-sm">
            Remember your password? <Link to="/login" className="text-primary-600 dark:text-primary-400 font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
