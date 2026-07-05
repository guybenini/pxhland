import { useState } from 'react';
import { motion } from 'framer-motion';
import { HiOutlinePhoto, HiOutlineXCircle } from 'react-icons/hi2';
import { uploadLogo } from '@/services/storageService';

interface Props {
  label: string;
  currentLogo: string;
  onUpload: (url: string) => void;
}

export default function LogoUploader({ label, currentLogo, onUpload }: Props) {
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadLogo(file);
      onUpload(url);
    } catch (err) {
      console.error('Upload failed', err);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
      <div className="flex items-center gap-4">
        <div className="relative w-20 h-20 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-600 flex items-center justify-center overflow-hidden bg-gray-50 dark:bg-gray-800">
          {currentLogo ? (
            <>
              <img src={currentLogo} alt="logo" className="w-full h-full object-contain p-2" />
              <button
                type="button"
                onClick={() => onUpload('')}
                className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center"
              >
                <HiOutlineXCircle className="w-4 h-4" />
              </button>
            </>
          ) : (
            <HiOutlinePhoto className="w-8 h-8 text-gray-400" />
          )}
        </div>
        <label className="cursor-pointer">
          <span className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors">
            {uploading ? 'Uploading...' : 'Upload Logo'}
          </span>
          <input type="file" accept="image/*" className="hidden" onChange={handleFile} disabled={uploading} />
        </label>
      </div>
    </div>
  );
}
