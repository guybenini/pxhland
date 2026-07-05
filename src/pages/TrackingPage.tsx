import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getPageBySlug, incrementPageViews } from '@/services/pageService';
import { PageData } from '@/types';
import TrackingPreview from '@/components/tracking/TrackingPreview';
import SocialProof from '@/components/ui/SocialProof';
import { PageSkeleton } from '@/components/ui/Loader';

export default function TrackingPage() {
  const { slug } = useParams<{ slug: string }>();
  const [page, setPage] = useState<PageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    getPageBySlug(slug)
      .then((data) => {
        if (data) {
          setPage(data);
          incrementPageViews(data.id);
        } else {
          setNotFound(true);
        }
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <PageSkeleton />
      </div>
    );
  }

  if (notFound || !page) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-md"
        >
          <div className="w-20 h-20 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto mb-6">
            <span className="text-5xl font-bold text-gray-300 dark:text-gray-600">?</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Page Not Found</h1>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            The tracking page you're looking for doesn't exist or has been removed.
          </p>
          <a
            href="/"
            className="inline-flex px-6 py-2.5 bg-primary-600 text-white text-sm font-semibold rounded-xl hover:bg-primary-700 transition-colors"
          >
            Go Home
          </a>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-primary-50/20 to-gray-50 dark:from-gray-900 dark:via-primary-950/5 dark:to-gray-900">
      <div className="py-8 sm:py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <TrackingPreview data={page} />
        </div>
      </div>
      {page.showSocialProof && <SocialProof />}
    </div>
  );
}
