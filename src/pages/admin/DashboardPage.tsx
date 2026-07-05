import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getAllPages, deletePage, duplicatePage } from '@/services/pageService';
import { PageData, SortField, SortOrder } from '@/types';
import StatusBadge from '@/components/ui/StatusBadge';
import SearchBar from '@/components/ui/SearchBar';
import ConfirmModal from '@/components/ui/ConfirmModal';
import Loader from '@/components/ui/Loader';
import EmptyState from '@/components/ui/EmptyState';
import toast from 'react-hot-toast';
import {
  HiOutlineTrash,
  HiOutlineDocumentDuplicate,
  HiOutlinePencilSquare,
  HiOutlineLink,
  HiOutlineArrowUp,
  HiOutlineArrowDown,
  HiOutlineChevronUpDown,
} from 'react-icons/hi2';

export default function DashboardPage() {
  const [pages, setPages] = useState<PageData[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [duplicating, setDuplicating] = useState<string | null>(null);
  const [fetchError, setFetchError] = useState('');
  const navigate = useNavigate();

  const fetchPages = async () => {
    setLoading(true);
    setFetchError('');
    try {
      const data = await getAllPages();
      setPages(data);
    } catch (err: any) {
      const msg = err?.message || 'Unknown error';
      setFetchError(msg);
      toast.error('Failed to load pages');
      console.error('DashboardPage fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPages();
  }, []);

  const filtered = useMemo(() => {
    let list = pages;
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.slug.toLowerCase().includes(q) ||
          p.transactionDetails.toLowerCase().includes(q)
      );
    }
    list = [...list].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'title') cmp = a.title.localeCompare(b.title);
      else if (sortField === 'status') cmp = a.status.localeCompare(b.status);
      else if (sortField === 'progress') cmp = a.progress - b.progress;
      else if (sortField === 'createdAt') {
        const ta = a.createdAt?.toMillis?.() ?? 0;
        const tb = b.createdAt?.toMillis?.() ?? 0;
        cmp = ta - tb;
      }
      return sortOrder === 'asc' ? cmp : -cmp;
    });
    return list;
  }, [pages, search, sortField, sortOrder]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await deletePage(deleteId);
      setPages((prev) => prev.filter((p) => p.id !== deleteId));
      toast.success('Page deleted');
    } catch {
      toast.error('Failed to delete');
    } finally {
      setDeleting(false);
      setDeleteId(null);
    }
  };

  const handleDuplicate = async (id: string) => {
    setDuplicating(id);
    try {
      const newId = await duplicatePage(id);
      toast.success('Page duplicated');
      navigate(`/admin/pages/edit/${newId}`);
    } catch {
      toast.error('Failed to duplicate');
    } finally {
      setDuplicating(null);
    }
  };

  const copyUrl = (slug: string) => {
    navigator.clipboard.writeText(`${window.location.origin}/t/${slug}`);
    toast.success('URL copied!');
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <HiOutlineChevronUpDown className="w-4 h-4 text-gray-400" />;
    return sortOrder === 'asc' ? (
      <HiOutlineArrowUp className="w-4 h-4 text-primary-600" />
    ) : (
      <HiOutlineArrowDown className="w-4 h-4 text-primary-600" />
    );
  };

  if (loading) return <Loader />;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Transaction Pages</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {pages.length} page{pages.length !== 1 ? 's' : ''} total
          </p>
        </div>
        <button
          onClick={() => navigate('/admin/pages/create')}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-primary-600 to-primary-700 text-white text-sm font-semibold rounded-xl hover:from-primary-700 hover:to-primary-800 transition-all shadow-lg shadow-primary-200/50 dark:shadow-none"
        >
          <HiOutlineDocumentDuplicate className="w-4 h-4" />
          Create Page
        </button>
      </div>

      <SearchBar value={search} onChange={setSearch} placeholder="Search by title, slug, or details..." />

      {fetchError && (
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-6"
        >
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center flex-shrink-0">
              <span className="text-lg font-bold text-red-600">!</span>
            </div>
            <div className="text-sm text-red-700 dark:text-red-300 space-y-2">
              <p className="font-semibold">Failed to connect to Firestore</p>
              <p>Make sure you have:</p>
              <ol className="list-decimal list-inside space-y-1">
                <li>Created a Firestore database in the <a href="https://console.firebase.google.com" target="_blank" className="underline font-medium">Firebase Console</a></li>
                <li>Set the Firestore security rules to allow reads (see <code className="bg-red-100 dark:bg-red-900/40 px-1 rounded">firestore.rules</code> in the project root)</li>
              </ol>
              <button onClick={fetchPages} className="mt-2 px-4 py-1.5 bg-red-600 text-white text-xs font-semibold rounded-lg hover:bg-red-700 transition-colors">
                Retry
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {!fetchError && !loading && filtered.length === 0 && (
        <EmptyState message={search ? 'No pages match your search' : 'No pages yet'} />
      )}

      {!fetchError && filtered.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-3 bg-gray-50 dark:bg-gray-900/50 text-xs font-semibold uppercase tracking-wider text-gray-500">
            <button className="col-span-3 flex items-center gap-1" onClick={() => toggleSort('title')}>
              Title <SortIcon field="title" />
            </button>
            <button className="col-span-2 flex items-center gap-1" onClick={() => toggleSort('status')}>
              Status <SortIcon field="status" />
            </button>
            <button className="col-span-2 flex items-center gap-1" onClick={() => toggleSort('progress')}>
              Progress <SortIcon field="progress" />
            </button>
            <button className="col-span-2 flex items-center gap-1" onClick={() => toggleSort('createdAt')}>
              Created <SortIcon field="createdAt" />
            </button>
            <div className="col-span-3 text-right">Actions</div>
          </div>

          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {filtered.map((page, idx) => (
              <motion.div
                key={page.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.03 }}
                className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 px-6 py-4 items-center hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors"
              >
                <div className="md:col-span-3">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{page.title || 'Untitled'}</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 font-mono">/{page.slug}</p>
                </div>
                <div className="md:col-span-2">
                  <StatusBadge status={page.status} />
                </div>
                <div className="md:col-span-2">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${page.progress}%` }}
                        transition={{ duration: 0.8, delay: idx * 0.05 }}
                        className="h-full rounded-full bg-gradient-to-r from-primary-500 to-primary-600"
                      />
                    </div>
                    <span className="text-xs font-medium text-gray-500 dark:text-gray-400 w-8 text-right">
                      {page.progress}%
                    </span>
                  </div>
                </div>
                <div className="md:col-span-2 text-sm text-gray-500 dark:text-gray-400">
                  {page.createdAt?.toDate?.()?.toLocaleDateString() ?? 'Unknown'}
                </div>
                <div className="md:col-span-3 flex items-center justify-end gap-1">
                  <button
                    onClick={() => copyUrl(page.slug)}
                    className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors"
                    title="Copy URL"
                  >
                    <HiOutlineLink className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => navigate(`/admin/pages/edit/${page.id}`)}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                    title="Edit"
                  >
                    <HiOutlinePencilSquare className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDuplicate(page.id)}
                    disabled={duplicating === page.id}
                    className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors disabled:opacity-50"
                    title="Duplicate"
                  >
                    <HiOutlineDocumentDuplicate className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setDeleteId(page.id)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    title="Delete"
                  >
                    <HiOutlineTrash className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!deleteId}
        title="Delete Page"
        message="This action cannot be undone. The tracking page and its data will be permanently removed."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        loading={deleting}
      />
    </motion.div>
  );
}
