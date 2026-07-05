import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useForm, useWatch } from 'react-hook-form';
import { createPage, updatePage, getPageById } from '@/services/pageService';
import { PageFormData, TransactionStatus, Contact } from '@/types';
import LogoUploader from '@/components/ui/LogoUploader';
import ContactRepeater from '@/components/ui/ContactRepeater';
import TrackingPreview from '@/components/tracking/TrackingPreview';
import Loader from '@/components/ui/Loader';
import toast from 'react-hot-toast';
import { HiOutlineArrowLeft } from 'react-icons/hi2';

const statuses: TransactionStatus[] = ['Pending', 'Processing', 'Completed', 'Failed', 'Cancelled'];

const defaultValues: PageFormData = {
  logo: '',
  logoDark: '',
  title: '',
  progress: 0,
  transactionDetails: '',
  status: 'Pending',
  description: '',
  contacts: [],
  footerText: '',
  showSocialProof: true,
};

export default function FormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, control, setValue, reset, formState: { errors } } = useForm<PageFormData>({
    defaultValues,
  });

  const watched = useWatch({ control });

  useEffect(() => {
    if (id) {
      getPageById(id).then((data) => {
        if (data) {
          const { logo, logoDark, title, progress, transactionDetails, status, description, contacts, footerText, showSocialProof } = data;
          reset({ logo, logoDark, title, progress, transactionDetails, status, description, contacts, footerText, showSocialProof: showSocialProof ?? true });
        } else {
          toast.error('Page not found');
          navigate('/admin/pages');
        }
        setLoading(false);
      });
    }
  }, [id]);

  const onSubmit = async (data: PageFormData) => {
    setSaving(true);
    try {
      if (isEdit && id) {
        await updatePage(id, data);
        toast.success('Page updated');
      } else {
        const newId = await createPage(data);
        toast.success('Page created');
        navigate(`/admin/pages/edit/${newId}`, { replace: true });
      }
    } catch {
      toast.error('Failed to save');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <button
        onClick={() => navigate('/admin/pages')}
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 mb-6 transition-colors"
      >
        <HiOutlineArrowLeft className="w-4 h-4" />
        Back to Pages
      </button>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Form */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 sm:p-8 space-y-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Branding</h2>
              <LogoUploader
                label="Light Mode Logo"
                currentLogo={watched.logo || ''}
                onUpload={(url) => setValue('logo', url)}
              />
              <div className="mt-4">
                <LogoUploader
                  label="Dark Mode Logo"
                  currentLogo={watched.logoDark || ''}
                  onUpload={(url) => setValue('logoDark', url)}
                />
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 sm:p-8 space-y-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Main Information</h2>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Title</label>
                <input
                  {...register('title', { required: 'Title is required' })}
                  placeholder="Transferring Funds"
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Progress ({watched.progress ?? 0}%)
                </label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  {...register('progress', { valueAsNumber: true })}
                  className="w-full accent-primary-600"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Transaction Details</label>
                <textarea
                  {...register('transactionDetails')}
                  rows={4}
                  placeholder={"SWIFT Transfer #SWF293847\nRecipient Name\nReference: TX-2024-001"}
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-mono text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 resize-y"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Status</label>
                <select
                  {...register('status')}
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  {statuses.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-between py-3 px-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Social Proof Popups</label>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Show live claim notifications on this page</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" {...register('showSocialProof')} className="sr-only peer" />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary-300 dark:peer-focus:ring-primary-800 rounded-full peer dark:bg-gray-600 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-500 peer-checked:bg-primary-600"></div>
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Description</label>
                <textarea
                  {...register('description')}
                  rows={6}
                  placeholder={"International transfer is currently being verified and processed.\n\nPlease contact support for more information."}
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 resize-y"
                />
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 sm:p-8 space-y-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Contacts</h2>
              <ContactRepeater
                contacts={(watched.contacts || []) as Contact[]}
                onChange={(contacts: Contact[]) => setValue('contacts', contacts)}
              />
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 sm:p-8 space-y-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Footer</h2>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Footer Text</label>
                <input
                  {...register('footerText')}
                  placeholder="© 2026 Global Transfer Solutions. All rights reserved."
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 py-2.5 bg-gradient-to-r from-primary-600 to-primary-700 text-white text-sm font-semibold rounded-xl hover:from-primary-700 hover:to-primary-800 transition-all disabled:opacity-50 shadow-lg shadow-primary-200/50 dark:shadow-none"
              >
                {saving ? 'Saving...' : isEdit ? 'Update Page' : 'Create Page'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/admin/pages')}
                className="px-6 py-2.5 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 text-sm font-semibold rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </motion.div>

        {/* Preview */}
        <div className="xl:sticky xl:top-24 xl:self-start">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Live Preview</h2>
            <TrackingPreview data={watched as PageFormData} />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
