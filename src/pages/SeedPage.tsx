import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { seedAll } from '@/services/seedService';
import { login } from '@/services/authService';
import toast from 'react-hot-toast';

export default function SeedPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ email: string; password: string; trackingUrl: string } | null>(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSeed = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await seedAll();
      setResult(data);
      toast.success('Seed data created!');
      await login(data.email, data.password);
      navigate('/admin/pages', { replace: true });
    } catch (err: any) {
      const msg = err?.message || 'Unknown error';
      // Handle permission-denied errors
      if (msg.includes('permission-denied') || msg.includes('PERMISSION_DENIED') || msg.includes('Missing or insufficient permissions')) {
        setError(
          'Firestore security rules are blocking writes. ' +
          'Go to Firebase Console > Firestore > Rules and set:\n\n' +
          'allow read: if true;\nallow write: if request.auth != null;\n\n' +
          'Then reload and seed again.'
        );
      } else if (msg.includes('index') || msg.includes('FAILED_PRECONDITION')) {
        // Index missing - try direct addDoc
        try {
          const data = await seedAll();
          setResult(data);
          toast.success('Page created!');
          await login(data.email, data.password);
          navigate('/admin/pages', { replace: true });
        } catch (e2: any) {
          setError(e2?.message || 'Still failed. Check Firestore rules.');
        }
      } else {
        setError(msg);
      }
      toast.error('Seed failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-primary-50/30 to-gray-50 dark:from-gray-900 dark:via-primary-950/10 dark:to-gray-900 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-lg"
      >
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-700 p-8 sm:p-10">
          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl font-bold text-white">S</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Seed Database</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Creates admin account + sample transaction page
            </p>
          </div>

          {result ? (
            <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4 text-sm text-green-700 dark:text-green-400 space-y-1">
              <p className="font-semibold text-green-800 dark:text-green-300">Logging you in...</p>
            </div>
          ) : (
            <div className="space-y-4">
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-sm text-red-600 bg-red-50 dark:bg-red-900/20 px-4 py-3 rounded-xl whitespace-pre-line"
                >
                  {error}
                  {error.includes('Firestore security rules') && (
                    <div className="mt-3 bg-red-100 dark:bg-red-900/30 rounded-lg p-3 font-mono text-xs">
                      rules_version = '2';{'\n'}
                      service cloud.firestore {'{'}{'\n'}
                      {'  '}match /databases/{'{'}database{'}'}/documents {'{'}{'\n'}
                      {'    '}match /pages/{'{'}docId{'}'} {'{'}{'\n'}
                      {'      '}allow read: if true;{'\n'}
                      {'      '}allow write: if request.auth != null;{'\n'}
                      {'    '}{'}'}{'\n'}
                      {'  '}{'}'}{'\n'}
                      {'}'}
                    </div>
                  )}
                </motion.div>
              )}
              <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4 text-sm text-gray-600 dark:text-gray-400 space-y-1">
                <p><span className="font-medium text-gray-900 dark:text-white">Admin:</span> admin@pchrewards.com / PCHR@2026!</p>
                <p><span className="font-medium text-gray-900 dark:text-white">Page:</span> Prize Award Disbursement (73%)</p>
                <p><span className="font-medium text-gray-900 dark:text-white">Slug:</span> PzK8wNqX7LmR</p>
                <p className="text-xs text-gray-400 pt-1">You will be auto-redirected to the dashboard after seeding.</p>
              </div>
              <button
                onClick={handleSeed}
                disabled={loading}
                className="w-full py-2.5 bg-gradient-to-r from-primary-600 to-primary-700 text-white text-sm font-semibold rounded-xl hover:from-primary-700 hover:to-primary-800 transition-all disabled:opacity-50"
              >
                {loading ? 'Seeding...' : 'Seed Database & Login'}
              </button>
              <button
                onClick={() => navigate('/login')}
                className="w-full py-2.5 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 text-sm font-semibold rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                Already seeded? Go to Login
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
