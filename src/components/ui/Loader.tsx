import { motion } from 'framer-motion';

export default function Loader() {
  return (
    <div className="flex items-center justify-center p-12">
      <motion.div
        className="w-10 h-10 border-4 border-primary-200 dark:border-primary-800 border-t-primary-600 rounded-full"
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      />
    </div>
  );
}

export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <motion.div
      className={`bg-gray-200 dark:bg-gray-700 rounded-lg ${className}`}
      animate={{ opacity: [0.5, 1, 0.5] }}
      transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
    />
  );
}

export function PageSkeleton() {
  return (
    <div className="max-w-2xl mx-auto space-y-6 p-8">
      <Skeleton className="h-12 w-32" />
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-16 w-full" />
    </div>
  );
}
