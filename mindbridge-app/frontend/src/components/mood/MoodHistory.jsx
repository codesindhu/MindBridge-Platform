import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CalendarIcon,
  FunnelIcon,
  DocumentTextIcon,
  TagIcon,
  ClockIcon,
  ChevronDownIcon,
  ChevronUpIcon
} from '@heroicons/react/24/outline';
import { format, parseISO, startOfWeek, endOfWeek, isWithinInterval } from 'date-fns';
import clsx from 'clsx';

import { useMoodStore } from '@/store/moodStore';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Modal, { ConfirmationModal } from '@/components/common/Modal';

const MoodHistory = ({ className }) => {
  const { 
    moodEntries, 
    isLoading, 
    fetchMoodEntries, 
    deleteMoodEntry,
    updateMoodEntry 
  } = useMoodStore();

  const [filteredEntries, setFilteredEntries] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [moodFilter, setMoodFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [expandedEntry, setExpandedEntry] = useState(null);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');

  useEffect(() => {
    fetchMoodEntries();
  }, [fetchMoodEntries]);

  useEffect(() => {
    let filtered = [...moodEntries];

    // Search filter
    if (searchQuery.trim()) {
      filtered = filtered.filter(entry =>
        entry.notes?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.emotions?.some(emotion => emotion.toLowerCase().includes(searchQuery.toLowerCase())) ||
        entry.triggers?.some(trigger => trigger.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    // Mood range filter
    if (moodFilter !== 'all') {
      const [min, max] = moodFilter.split('-').map(Number);
      filtered = filtered.filter(entry => 
        entry.moodScore >= min && entry.moodScore <= max
      );
    }

    // Date filter
    if (dateFilter !== 'all') {
      const now = new Date();
      filtered = filtered.filter(entry => {
        const entryDate = parseISO(entry.date);
        
        switch (dateFilter) {
          case 'thisWeek':
            return isWithinInterval(entryDate, { 
              start: startOfWeek(now), 
              end: endOfWeek(now) 
            });
          case 'lastWeek':
            const lastWeekStart = startOfWeek(new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000));
            const lastWeekEnd = endOfWeek(new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000));
            return isWithinInterval(entryDate, { start: lastWeekStart, end: lastWeekEnd });
          case 'thisMonth':
            return entryDate.getMonth() === now.getMonth() && 
                   entryDate.getFullYear() === now.getFullYear();
          case 'lastMonth':
            const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1);
            return entryDate.getMonth() === lastMonth.getMonth() && 
                   entryDate.getFullYear() === lastMonth.getFullYear();
          default:
            return true;
        }
      });
    }

    // Sort
    filtered.sort((a, b) => {
      let aValue, bValue;
      
      switch (sortBy) {
        case 'mood':
          aValue = a.moodScore;
          bValue = b.moodScore;
          break;
        case 'date':
        default:
          aValue = new Date(a.date);
          bValue = new Date(b.date);
          break;
      }
      
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredEntries(filtered);
  }, [moodEntries, searchQuery, moodFilter, dateFilter, sortBy, sortOrder]);

  const getMoodColor = (mood) => {
    if (mood <= 3) return 'bg-red-500';
    if (mood <= 5) return 'bg-yellow-500';
    if (mood <= 7) return 'bg-blue-500';
    if (mood <= 9) return 'bg-green-500';
    return 'bg-purple-500';
  };

  const getMoodLabel = (mood) => {
    if (mood <= 3) return 'Poor';
    if (mood <= 5) return 'Below Average';
    if (mood <= 7) return 'Good';
    if (mood <= 9) return 'Great';
    return 'Excellent';
  };

  const handleDeleteEntry = async () => {
    if (!selectedEntry) return;
    
    try {
      await deleteMoodEntry(selectedEntry._id);
      setShowDeleteModal(false);
      setSelectedEntry(null);
    } catch (error) {
      console.error('Failed to delete mood entry:', error);
    }
  };

  const toggleExpanded = (entryId) => {
    setExpandedEntry(expandedEntry === entryId ? null : entryId);
  };

  const MoodEntry = ({ entry }) => {
    const isExpanded = expandedEntry === entry._id;
    const hasDetails = entry.emotions?.length > 0 || entry.triggers?.length > 0 || entry.notes?.trim();

    return (
      <motion.div
        layout
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className="bg-white rounded-lg border border-gray-200 hover:border-gray-300 hover:shadow-md transition-all duration-200"
      >
        <div className="p-6">
          <div className="flex items-center justify-between">
            {/* Date and Mood Score */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className={clsx(
                  'w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg',
                  getMoodColor(entry.moodScore)
                )}>
                  {entry.moodScore}
                </div>
                
                <div>
                  <div className="font-medium text-gray-900">
                    {format(parseISO(entry.date), 'EEEE, MMMM d, yyyy')}
                  </div>
                  <div className="text-sm text-gray-600">
                    {getMoodLabel(entry.moodScore)} mood
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-2">
              {hasDetails && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleExpanded(entry._id)}
                  leftIcon={isExpanded ? 
                    <ChevronUpIcon className="w-4 h-4" /> : 
                    <ChevronDownIcon className="w-4 h-4" />
                  }
                >
                  {isExpanded ? 'Less' : 'More'}
                </Button>
              )}
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSelectedEntry(entry);
                  setShowDeleteModal(true);
                }}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                Delete
              </Button>
            </div>
          </div>

          {/* Quick Preview */}
          {!isExpanded && entry.notes && (
            <div className="mt-3 text-sm text-gray-600 line-clamp-2">
              {entry.notes.substring(0, 120)}
              {entry.notes.length > 120 && '...'}
            </div>
          )}

          {/* Expanded Details */}
          <AnimatePresence>
            {isExpanded && hasDetails && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="mt-4 pt-4 border-t border-gray-200 space-y-4"
              >
                {/* Emotions */}
                {entry.emotions && entry.emotions.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 mb-2 flex items-center">
                      <TagIcon className="w-4 h-4 mr-1" />
                      Emotions
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {entry.emotions.map((emotion) => (
                        <span
                          key={emotion}
                          className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
                        >
                          {emotion}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Triggers */}
                {entry.triggers && entry.triggers.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 mb-2 flex items-center">
                      <FunnelIcon className="w-4 h-4 mr-1" />
                      Triggers
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {entry.triggers.map((trigger) => (
                        <span
                          key={trigger}
                          className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm"
                        >
                          {trigger.replace('_', ' ')}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Notes */}
                {entry.notes && entry.notes.trim() && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 mb-2 flex items-center">
                      <DocumentTextIcon className="w-4 h-4 mr-1" />
                      Notes
                    </h4>
                    <div className="text-sm text-gray-700 bg-gray-50 rounded-lg p-3 leading-relaxed">
                      {entry.notes}
                    </div>
                  </div>
                )}

                {/* Metadata */}
                <div className="text-xs text-gray-500 flex items-center space-x-4 pt-2 border-t border-gray-100">
                  <div className="flex items-center">
                    <ClockIcon className="w-3 h-3 mr-1" />
                    Created: {format(new Date(entry.createdAt), 'MMM d, HH:mm')}
                  </div>
                  {entry.updatedAt !== entry.createdAt && (
                    <div className="flex items-center">
                      Updated: {format(new Date(entry.updatedAt), 'MMM d, HH:mm')}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    );
  };

  if (isLoading) {
    return (
      <div className={clsx('bg-white rounded-xl shadow-lg p-6', className)}>
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      </div>
    );
  }

  return (
    <div className={clsx('bg-white rounded-xl shadow-lg', className)}>
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Mood History</h2>
            <p className="text-sm text-gray-600 mt-1">
              {filteredEntries.length} of {moodEntries.length} entries
            </p>
          </div>

          {/* Sort Options */}
          <div className="flex items-center space-x-2">
            <select
              value={`${sortBy}-${sortOrder}`}
              onChange={(e) => {
                const [newSortBy, newSortOrder] = e.target.value.split('-');
                setSortBy(newSortBy);
                setSortOrder(newSortOrder);
              }}
              className="text-sm border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="date-desc">Newest First</option>
              <option value="date-asc">Oldest First</option>
              <option value="mood-desc">Highest Mood First</option>
              <option value="mood-asc">Lowest Mood First</option>
            </select>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            placeholder="Search notes, emotions, triggers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            size="sm"
            leftIcon={<FunnelIcon className="w-4 h-4" />}
          />

          <select
            value={moodFilter}
            onChange={(e) => setMoodFilter(e.target.value)}
            className="text-sm border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="all">All Moods</option>
            <option value="1-3">Poor (1-3)</option>
            <option value="4-5">Below Average (4-5)</option>
            <option value="6-7">Good (6-7)</option>
            <option value="8-9">Great (8-9)</option>
            <option value="10-10">Perfect (10)</option>
          </select>

          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="text-sm border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="all">All Time</option>
            <option value="thisWeek">This Week</option>
            <option value="lastWeek">Last Week</option>
            <option value="thisMonth">This Month</option>
            <option value="lastMonth">Last Month</option>
          </select>
        </div>
      </div>

      {/* Entries List */}
      <div className="p-6">
        {filteredEntries.length === 0 ? (
          <div className="text-center py-12">
            <CalendarIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {moodEntries.length === 0 ? 'No mood entries yet' : 'No entries match your filters'}
            </h3>
            <p className="text-gray-600">
              {moodEntries.length === 0 
                ? 'Start tracking your mood to see your history here.'
                : 'Try adjusting your search or filter criteria.'
              }
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence>
              {filteredEntries.map((entry) => (
                <MoodEntry key={entry._id} entry={entry} />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setSelectedEntry(null);
        }}
        onConfirm={handleDeleteEntry}
        title="Delete Mood Entry"
        message={`Are you sure you want to delete the mood entry from ${
          selectedEntry ? format(parseISO(selectedEntry.date), 'MMMM d, yyyy') : ''
        }? This action cannot be undone.`}
        confirmText="Delete"
        confirmVariant="danger"
      />
    </div>
  );
};

export default MoodHistory;
