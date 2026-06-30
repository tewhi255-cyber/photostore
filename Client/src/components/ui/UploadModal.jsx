import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiOutlineUpload, HiOutlineX, HiOutlinePhotograph, HiOutlineCheckCircle, HiOutlineExclamationCircle } from 'react-icons/hi';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { imageAPI } from '../../services/api';

const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const maxSize = 20971520;

export default function UploadModal({ open, onClose }) {
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState({});
  const [completed, setCompleted] = useState([]);
  const inputRef = useRef();
  const queryClient = useQueryClient();

  const reset = () => {
    setFiles([]);
    setPreviews([]);
    setProgress({});
    setCompleted([]);
    setUploading(false);
  };

  const handleClose = () => {
    if (!uploading) { reset(); onClose(); }
  };

  const validateFile = (file) => {
    if (!allowedTypes.includes(file.type)) return `${file.name}: Unsupported format`;
    if (file.size > maxSize) return `${file.name}: File too large (max 20MB)`;
    return null;
  };

  const handleFiles = useCallback((newFiles) => {
    const valid = [];
    const pre = [];
    for (const file of newFiles) {
      const error = validateFile(file);
      if (error) { toast.error(error); continue; }
      valid.push(file);
      pre.push(URL.createObjectURL(file));
    }
    setFiles((prev) => [...prev, ...valid]);
    setPreviews((prev) => [...prev, ...pre]);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    handleFiles(Array.from(e.dataTransfer.files));
  }, [handleFiles]);

  const removeFile = (index) => {
    URL.revokeObjectURL(previews[index]);
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const uploadMutation = useMutation({
    mutationFn: async () => {
      setUploading(true);
      const formData = new FormData();
      files.forEach((f) => formData.append('images', f));
      await imageAPI.upload(formData, (e) => {
        const pct = Math.round((e.loaded * 100) / e.total);
        setProgress({ overall: pct });
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['images']);
      queryClient.invalidateQueries(['dashboard']);
      toast.success(`${files.length} image(s) uploaded`);
      reset();
      onClose();
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Upload failed');
      setUploading(false);
    },
  });

  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={handleClose}>
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-card rounded-3xl w-full max-w-lg max-h-[80vh] overflow-hidden"
          >
            <div className="flex items-center justify-between p-6 border-b border-gray-200/50 dark:border-gray-700/50">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Upload Images</h2>
              <button onClick={handleClose} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 transition-colors">
                <HiOutlineX className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[60vh]">
              {files.length === 0 ? (
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleDrop}
                  onClick={() => inputRef.current?.click()}
                  className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-2xl p-12 text-center cursor-pointer hover:border-primary-400 dark:hover:border-primary-500 transition-colors"
                >
                  <HiOutlineUpload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                  <p className="text-gray-600 dark:text-gray-300 font-medium">Drop images here or click to browse</p>
                  <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">JPG, PNG, GIF, WEBP up to 20MB</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {previews.map((url, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50">
                      <img src={url} alt="" className="w-12 h-12 rounded-lg object-cover" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{files[i].name}</p>
                        <p className="text-xs text-gray-500">{(files[i].size / 1024 / 1024).toFixed(1)} MB</p>
                      </div>
                      {!uploading && (
                        <button onClick={() => removeFile(i)} className="p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-400 transition-colors">
                          <HiOutlineX className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                  {!uploading && (
                    <button onClick={() => inputRef.current?.click()} className="w-full py-3 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-600 text-gray-500 hover:border-primary-400 transition-colors text-sm font-medium">
                      Add more files
                    </button>
                  )}
                </div>
              )}

              {uploading && progress.overall > 0 && (
                <div className="mt-4">
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-gray-600 dark:text-gray-300">Uploading...</span>
                    <span className="text-primary-600 font-medium">{progress.overall}%</span>
                  </div>
                  <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-primary-500 to-purple-500 rounded-full transition-all duration-300" style={{ width: `${progress.overall}%` }} />
                  </div>
                </div>
              )}
            </div>

            {files.length > 0 && !uploading && (
              <div className="p-6 border-t border-gray-200/50 dark:border-gray-700/50">
                <button onClick={() => uploadMutation.mutate()} disabled={uploading} className="btn-primary w-full flex items-center justify-center gap-2">
                  <HiOutlineUpload className="w-5 h-5" />
                  Upload {files.length} file(s)
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
      <input ref={inputRef} type="file" multiple accept=".jpg,.jpeg,.png,.gif,.webp" className="hidden" onChange={(e) => handleFiles(Array.from(e.target.files))} />
    </AnimatePresence>
  );
}
