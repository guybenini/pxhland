import { motion } from 'framer-motion';
import { HiOutlineInbox } from 'react-icons/hi';

export default function EmptyState({ message = 'No data found' }: { message?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-16 text-gray-400 dark:text-gray-500"
    >
      <HiOutlineInbox className="w-16 h-16 mb-4" />
      <p className="text-lg font-medium">{message}</p>
    </motion.div>
  );
}
