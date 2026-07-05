import { motion } from 'framer-motion';
import ProgressBar from '@/components/ui/ProgressBar';
import StatusBadge from '@/components/ui/StatusBadge';
import { PageFormData } from '@/types';
import { HiOutlineEnvelope, HiOutlinePhone, HiOutlineChatBubbleLeftRight } from 'react-icons/hi2';

const iconMap: Record<string, React.ReactNode> = {
  email: <HiOutlineEnvelope className="w-5 h-5" />,
  phone: <HiOutlinePhone className="w-5 h-5" />,
  whatsapp: <HiOutlineChatBubbleLeftRight className="w-5 h-5" />,
};

function guessIcon(title: string) {
  const key = title.toLowerCase();
  for (const [k, icon] of Object.entries(iconMap)) {
    if (key.includes(k)) return icon;
  }
  return <HiOutlineEnvelope className="w-5 h-5" />;
}

export default function TrackingPreview({ data }: { data: PageFormData }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto"
    >
      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl shadow-gray-200/50 dark:shadow-black/20 border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="p-8 sm:p-10 space-y-8">
          {/* Logo */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="flex justify-center"
          >
            {data.logo && (
              <img src={data.logo} alt="Logo" className="h-14 object-contain block dark:hidden" />
            )}
            {data.logoDark && (
              <img src={data.logoDark} alt="Logo" className="h-14 object-contain hidden dark:block" />
            )}
            {!data.logo && !data.logoDark && (
              <div className="h-14" />
            )}
          </motion.div>

          {/* Title */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="text-center"
          >
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
              {data.title || 'Transaction Title'}
            </h1>
          </motion.div>

          {/* Progress */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <ProgressBar progress={data.progress} />
          </motion.div>

          {/* Details Card */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="bg-gray-50 dark:bg-gray-900/50 rounded-2xl p-6 space-y-5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">
                  Transaction Details
                </p>
                <p className="text-sm font-medium text-gray-900 dark:text-white whitespace-pre-wrap">
                  {data.transactionDetails || 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">
                  Status
                </p>
                <StatusBadge status={data.status} />
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">
                Description
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                {data.description || 'No description provided.'}
              </p>
            </div>
          </motion.div>

          {/* Contact */}
          {data.contacts.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-gray-50 dark:bg-gray-900/50 rounded-2xl p-6"
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-4">
                Contact Information
              </p>
              <div className="space-y-3">
                {data.contacts.map((c, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600">
                      {guessIcon(c.title)}
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{c.title}</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{c.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Footer */}
          {data.footerText && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.35 }}
              className="text-center pt-4 border-t border-gray-100 dark:border-gray-700"
            >
              <p className="text-xs text-gray-400 dark:text-gray-500">{data.footerText}</p>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
