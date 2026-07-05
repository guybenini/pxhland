import { motion, AnimatePresence } from 'framer-motion';
import { HiOutlinePlus, HiOutlineTrash } from 'react-icons/hi2';
import { Contact } from '@/types';

interface Props {
  contacts: Contact[];
  onChange: (contacts: Contact[]) => void;
}

export default function ContactRepeater({ contacts, onChange }: Props) {
  const add = () => onChange([...contacts, { title: '', value: '' }]);
  const remove = (i: number) => onChange(contacts.filter((_, idx) => idx !== i));
  const update = (i: number, field: keyof Contact, val: string) => {
    const next = contacts.map((c, idx) => (idx === i ? { ...c, [field]: val } : c));
    onChange(next);
  };

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Contacts</label>
      <AnimatePresence>
        {contacts.map((c, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex gap-2 items-start"
          >
            <input
              type="text"
              placeholder="Label (Email, Phone...)"
              value={c.title}
              onChange={(e) => update(i, 'title', e.target.value)}
              className="flex-1 px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <input
              type="text"
              placeholder="Value"
              value={c.value}
              onChange={(e) => update(i, 'value', e.target.value)}
              className="flex-[2] px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <button
              type="button"
              onClick={() => remove(i)}
              className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
            >
              <HiOutlineTrash className="w-5 h-5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
      <button
        type="button"
        onClick={add}
        className="inline-flex items-center gap-2 text-sm font-medium text-primary-600 hover:text-primary-700 transition-colors"
      >
        <HiOutlinePlus className="w-4 h-4" /> Add Contact
      </button>
    </div>
  );
}
