import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const people = [
  { name: 'James M.', city: 'New York, NY' },
  { name: 'Sarah K.', city: 'Los Angeles, CA' },
  { name: 'Michael R.', city: 'Chicago, IL' },
  { name: 'Jessica P.', city: 'Houston, TX' },
  { name: 'David S.', city: 'Phoenix, AZ' },
  { name: 'Emily T.', city: 'Philadelphia, PA' },
  { name: 'Daniel W.', city: 'San Antonio, TX' },
  { name: 'Ashley L.', city: 'San Diego, CA' },
  { name: 'Christopher B.', city: 'Dallas, TX' },
  { name: 'Amanda H.', city: 'Austin, TX' },
  { name: 'Matthew C.', city: 'Jacksonville, FL' },
  { name: 'Stephanie D.', city: 'Fort Worth, TX' },
  { name: 'Joshua A.', city: 'Columbus, OH' },
  { name: 'Megan F.', city: 'Charlotte, NC' },
  { name: 'Andrew G.', city: 'Indianapolis, IN' },
  { name: 'Lauren V.', city: 'San Francisco, CA' },
  { name: 'Ryan N.', city: 'Seattle, WA' },
  { name: 'Rachel O.', city: 'Denver, CO' },
  { name: 'Tyler Q.', city: 'Nashville, TN' },
  { name: 'Katherine S.', city: 'Portland, OR' },
  { name: 'Brandon T.', city: 'Memphis, TN' },
  { name: 'Nicole U.', city: 'Louisville, KY' },
  { name: 'Justin V.', city: 'Baltimore, MD' },
  { name: 'Samantha W.', city: 'Milwaukee, WI' },
  { name: 'Kevin X.', city: 'Albuquerque, NM' },
  { name: 'Heather Y.', city: 'Tucson, AZ' },
  { name: 'Eric Z.', city: 'Fresno, CA' },
  { name: 'Melissa A.', city: 'Sacramento, CA' },
  { name: 'Brian B.', city: 'Kansas City, MO' },
  { name: 'Christina C.', city: 'Atlanta, GA' },
  { name: 'Gregory D.', city: 'Omaha, NE' },
  { name: 'Julie E.', city: 'Colorado Springs, CO' },
  { name: 'Sean F.', city: 'Raleigh, NC' },
  { name: 'Laura G.', city: 'Miami, FL' },
  { name: 'Nathan H.', city: 'Virginia Beach, VA' },
  { name: 'Kimberly I.', city: 'Oakland, CA' },
  { name: 'Aaron J.', city: 'Minneapolis, MN' },
  { name: 'Tiffany K.', city: 'Tampa, FL' },
  { name: 'Patrick L.', city: 'New Orleans, LA' },
  { name: 'Catherine M.', city: 'Cleveland, OH' },
];

function randomPrize() {
  const prizes = [
    'just claimed their $8,500,000 prize!',
    'just claimed their $5,200,000 prize!',
    'just claimed their $12,000,000 prize!',
    'just claimed their $3,750,000 prize!',
    'just claimed their $9,800,000 prize!',
    'just claimed their $6,400,000 prize!',
    'just claimed their $15,000,000 prize!',
    'just claimed their $7,250,000 prize!',
  ];
  return prizes[Math.floor(Math.random() * prizes.length)];
}

export default function SocialProof() {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  const [paused, setPaused] = useState(false);

  const advance = useCallback(() => {
    setVisible(false);
    setTimeout(() => {
      setIndex((i) => {
        const next = i + 1;
        return next >= people.length ? 0 : next;
      });
      setVisible(true);
    }, 500);
  }, []);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(advance, 10000);
    return () => clearInterval(timer);
  }, [paused, advance]);

  const p = people[index];

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 sm:left-6 sm:translate-x-0 z-50 w-[calc(100vw-2rem)] sm:max-w-sm">
      <AnimatePresence mode="wait">
        {visible && (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 200, damping: 22 }}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl shadow-gray-300/40 dark:shadow-black/30 border border-gray-100 dark:border-gray-700 p-3 sm:p-4 flex items-center gap-3 cursor-default"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0 shadow-md shadow-green-200/50 dark:shadow-green-900/30">
              <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white truncate">
                {p.name}
              </p>
              <p className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400 truncate">
                <span className="font-medium text-gray-400 dark:text-gray-500">{p.city}</span> &middot; {randomPrize()}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
