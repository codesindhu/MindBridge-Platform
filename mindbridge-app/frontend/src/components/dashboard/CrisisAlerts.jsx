import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ExclamationTriangleIcon,
  ClockIcon,
  UserIcon,
  ChatBubbleLeftRightIcon,
  CheckCircleIcon,
  XMarkIcon,
  EyeIcon
} from '@heroicons/react/24/outline';
import { format, formatDistanceToNow } from 'date-fns';
import clsx from 'clsx';

import { useCrisisStore } from '@/store/crisisStore';
import { useAuthStore } from '@/store/authStore';
import Button from '@/components/common/Button';
import Modal from '@/components/common/Modal';
import LoadingSpinner from '@/components/common/LoadingSpinner';

const CrisisAlerts = ({ showAdminView = false, maxAlerts = 5, className }) => {
  const { user } = useAuthStore();
  const {
    activeCrisisAlerts,
    recentCrisisAlerts,
    isLoading,
    fetchActiveCrisisAlerts,
    fetchRecentCrisisAlerts,
    respondToCrisis,
    resolveCrisisAlert
  } = useCrisisStore();

  const [selectedAlert, setSelectedAlert] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [respondingTo, setRespondingTo] = useState(null);

  useEffect(() => {
    if (showAdminView || user?.role === 'admin' || user?.role === 'moderator') {
      fetchActiveCrisisAlerts();
      fetchRecentCrisisAlerts();
    }
  }, [fetchActiveCrisisAlerts, fetchRecentCrisisAlerts, showAdminView, user?.role]);

  const handleRespond = async (alertId) => {
    setRespondingTo(alertId);
    try {
      await respondToCrisis(alertId, user.id);
    } catch (error) {
      console.error('Failed to respond to crisis:', error);
    } finally {
      setRespondingTo(null);
    }
  };

  const handleResolve = async (alertId) => {
    try {
      await resolveCrisisAlert(alertId, 'resolved');
    } catch (error) {
      console.error('Failed to resolve crisis:', error);
    }
  };

  const handleViewDetails = (alert) => {
    setSelectedAlert(alert);
    setShowDetailsModal(true);
  };

  const getSeverityColor = (severity) => {
    const colors = {
      low: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      medium: 'bg-orange-100 text-orange-800 border-orange-200',
      high: 'bg-red-100 text-red-800 border-red-200',
      critical: 'bg-red-200 text-red-900 border-red-300',
    };
    return colors[severity] || colors.medium;
  };

  const getSeverityIcon = (severity) => {
    if (severity === 'critical') {
      return <ExclamationTriangleIcon className="w-5 h-5 animate-pulse" />;
    }
    return <ExclamationTriangleIcon className="w-5 h-5" />;
  };

  const CrisisAlertCard = ({ alert, isActive = true }) => (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className={clsx(
        'bg-white rounded-lg border-l-4 p-4 shadow-lg',
        alert.severity === 'critical' ? 'border-l-red-600' : 
        alert.severity === 'high' ? 'border-l-red-500' :
        alert.severity === 'medium' ? 'border-l-orange-500' : 'border-l-yellow-500'
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3 flex-1">
          <div className={`p-2 rounded-lg ${getSeverityColor(alert.severity)}`}>
            {getSeverityIcon(alert.severity)}
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2 mb-2">
              <span className={`px-2 py-1 text-xs font-medium rounded-full ${getSeverityColor(alert.severity)}`}>
                {alert.severity.toUpperCase()}
              </span>
              <span className="text-xs text-gray-500">
                {formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true })}
              </span>
            </div>
            
            <h3 className="text-sm font-medium text-gray-900 mb-1">
              Crisis Alert #{alert.alertId?.slice(-8) || 'Unknown'}
            </h3>
            
            <p className="text-sm text-gray-600 mb-3 line-clamp-2">
              {alert.messageContent?.substring(0, 100)}...
            </p>
            
            <div className="flex items-center space-x-4 text-xs text-gray-500">
              <div className="flex items-center">
                <UserIcon className="w-4 h-4 mr-1" />
                User ID: {alert.userId?.slice(-6) || 'Anonymous'}
              </div>
              <div className="flex items-center">
                <ChatBubbleLeftRightIcon className="w-4 h-4 mr-1" />
                Room: {alert.roomId?.slice(-6) || 'N/A'}
              </div>
              <div className="flex items-center">
                <ClockIcon className="w-4 h-4 mr-1" />
                {format(new Date(alert.createdAt), 'MMM d, HH:mm')}
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center space-x-2 ml-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleViewDetails(alert)}
            className="text-blue-600 hover:text-blue-700"
          >
            <EyeIcon className="w-4 h-4" />
          </Button>
          
          {isActive && showAdminView && (
            <>
              {!alert.responderId && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleRespond(alert._id)}
                  loading={respondingTo === alert._id}
                  disabled={respondingTo === alert._id}
                >
                  Respond
                </Button>
              )}
              
              {alert.responderId === user?.id && (
                <Button
                  variant="success"
                  size="sm"
                  onClick={() => handleResolve(alert._id)}
                >
                  <CheckCircleIcon className="w-4 h-4" />
                </Button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Response Status */}
      {alert.responderId && (
        <div className="mt-3 p-2 bg-blue-50 rounded-lg">
          <div className="flex items-center text-xs text-blue-800">
            <CheckCircleIcon className="w-4 h-4 mr-2" />
            <span>
              Being handled by {alert.responder?.username || 'Crisis Responder'}
              {alert.respondedAt && ` • ${formatDistanceToNow(new Date(alert.respondedAt), { addSuffix: true })}`}
            </span>
          </div>
        </div>
      )}
    </motion.div>
  );

  const alerts = showAdminView ? activeCrisisAlerts : activeCrisisAlerts.filter(alert => alert.userId === user?.id);
  const hasActiveAlerts = alerts && alerts.length > 0;
  const hasRecentAlerts = recentCrisisAlerts && recentCrisisAlerts.length > 0;

  if (isLoading) {
    return (
      <div className={clsx('bg-white rounded-xl shadow-lg p-6', className)}>
        <div className="flex items-center justify-center py-8">
          <LoadingSpinner size="lg" />
        </div>
      </div>
    );
  }

  if (!showAdminView && !hasActiveAlerts) {
    return null; // Don't show empty crisis alerts for regular users
  }

  return (
    <div className={className}>
      {/* Active Crisis Alerts */}
      {hasActiveAlerts && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-red-50 to-pink-50 rounded-xl border border-red-200 p-6 mb-6"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                <ExclamationTriangleIcon className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-red-900">
                  {showAdminView ? 'Active Crisis Alerts' : 'Crisis Support Available'}
                </h2>
                <p className="text-sm text-red-700">
                  {showAdminView 
                    ? `${alerts.length} alert${alerts.length !== 1 ? 's' : ''} requiring immediate attention`
                    : 'Professional help has been notified and is available'
                  }
                </p>
              </div>
            </div>
            
            {showAdminView && (
              <div className="text-right">
                <div className="text-2xl font-bold text-red-600">
                  {alerts.length}
                </div>
                <div className="text-xs text-red-700">
                  Active Alerts
                </div>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <AnimatePresence>
              {alerts.slice(0, maxAlerts).map((alert) => (
                <CrisisAlertCard key={alert._id} alert={alert} isActive={true} />
              ))}
            </AnimatePresence>
          </div>

          {alerts.length > maxAlerts && (
            <div className="mt-4 text-center">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => window.open('/admin/crisis', '_blank')}
              >
                View All {alerts.length} Alerts
              </Button>
            </div>
          )}
        </motion.div>
      )}

      {/* Recent Crisis Alerts (Admin Only) */}
      {showAdminView && hasRecentAlerts && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                Recent Crisis Activity
              </h2>
              <p className="text-sm text-gray-600">
                Resolved and handled crisis alerts
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {recentCrisisAlerts.slice(0, 3).map((alert) => (
              <CrisisAlertCard key={alert._id} alert={alert} isActive={false} />
            ))}
          </div>
        </motion.div>
      )}

      {/* Crisis Details Modal */}
      <Modal
        isOpen={showDetailsModal}
        onClose={() => {
          setShowDetailsModal(false);
          setSelectedAlert(null);
        }}
        title="Crisis Alert Details"
        size="lg"
      >
        {selectedAlert && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Alert ID</label>
                <p className="text-sm text-gray-900">{selectedAlert.alertId}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Severity</label>
                <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getSeverityColor(selectedAlert.severity)}`}>
                  {selectedAlert.severity.toUpperCase()}
                </span>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Created</label>
                <p className="text-sm text-gray-900">
                  {format(new Date(selectedAlert.createdAt), 'PPpp')}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Status</label>
                <p className="text-sm text-gray-900 capitalize">{selectedAlert.status}</p>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Message Content</label>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-900 leading-relaxed">
                  {selectedAlert.messageContent}
                </p>
              </div>
            </div>

            {selectedAlert.sentimentData && (
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Crisis Indicators</label>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Crisis Score:</span>
                    <span className="text-sm font-medium text-gray-900">
                      {(selectedAlert.sentimentData.crisisScore * 100).toFixed(1)}%
                    </span>
                  </div>
                  {selectedAlert.sentimentData.indicators && (
                    <div>
                      <span className="text-sm text-gray-600">Indicators:</span>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {selectedAlert.sentimentData.indicators.map((indicator, index) => (
                          <span key={index} className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded">
                            {indicator}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {selectedAlert.responderId && (
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Response Information</label>
                <div className="p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-900">
                    Responded by: {selectedAlert.responder?.username || 'Crisis Responder'}
                  </p>
                  <p className="text-xs text-blue-700 mt-1">
                    {formatDistanceToNow(new Date(selectedAlert.respondedAt), { addSuffix: true })}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default CrisisAlerts;
