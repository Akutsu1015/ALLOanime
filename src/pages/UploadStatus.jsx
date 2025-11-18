import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { uploadAPI } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { CheckCircle, Clock, AlertCircle, Loader, Film } from 'lucide-react';

const UploadStatus = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const notification = useNotification();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    // Charger le statut initial
    loadStatus();

    // Créer la connexion WebSocket
    const socketUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';
    const newSocket = io(socketUrl, {
      transports: ['websocket', 'polling']
    });

    newSocket.on('connect', () => {
      console.log('🔌 WebSocket connected');
      // S'abonner aux mises à jour du job
      newSocket.emit('subscribe-job', jobId);
    });

    newSocket.on('job-update', (data) => {
      console.log('📡 Job update received:', data);
      setJob(data);
      setLoading(false);

      // Notifications selon le statut
      if (data.status === 'completed') {
        notification.success('Vidéo traitée avec succès !');
      } else if (data.status === 'failed') {
        notification.error('Échec du traitement de la vidéo');
      }
    });

    newSocket.on('connect_error', (err) => {
      console.error('❌ WebSocket connection error:', err);
      // Fallback au polling en cas d'erreur WebSocket
      const interval = setInterval(loadStatus, 2000);
      return () => clearInterval(interval);
    });

    newSocket.on('disconnect', () => {
      console.log('🔌 WebSocket disconnected');
    });

    setSocket(newSocket);

    return () => {
      if (newSocket) {
        newSocket.emit('unsubscribe-job', jobId);
        newSocket.disconnect();
      }
    };
  }, [jobId]);

  const loadStatus = async () => {
    try {
      const response = await uploadAPI.getUploadStatus(jobId);
      setJob(response.data.data);
      setLoading(false);
    } catch (err) {
      setError('Impossible de charger le statut');
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-16 h-16 text-green-500" />;
      case 'failed':
        return <AlertCircle className="w-16 h-16 text-red-500" />;
      default:
        return <Loader className="w-16 h-16 text-blue-500 animate-spin" />;
    }
  };

  const getStatusText = (status) => {
    const statusMap = {
      'pending': 'En attente',
      'uploading': 'Upload en cours',
      'validating': 'Validation',
      'converting': 'Conversion en MP4',
      'generating_thumbnail': 'Génération thumbnail',
      'scraping': 'Récupération métadonnées',
      'completed': 'Terminé',
      'failed': 'Échec'
    };
    return statusMap[status] || status;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'text-green-400';
      case 'failed':
        return 'text-red-400';
      default:
        return 'text-blue-400';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-24 pb-12 flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-16 h-16 text-red-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Chargement du statut...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen pt-24 pb-12 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <p className="text-white text-xl mb-2">Erreur</p>
          <p className="text-gray-400">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            Statut de l'Upload
          </h1>
          <p className="text-gray-400">
            Job ID: {jobId}
          </p>
        </div>

        {/* Status Card */}
        <div className="bg-gray-900 rounded-xl p-8">
          {/* Icon */}
          <div className="flex justify-center mb-6">
            {getStatusIcon(job.status)}
          </div>

          {/* Status */}
          <div className="text-center mb-6">
            <h2 className={`text-3xl font-bold mb-2 ${getStatusColor(job.status)}`}>
              {getStatusText(job.status)}
            </h2>
            {job.error_message && (
              <p className="text-red-400 text-sm mt-2">{job.error_message}</p>
            )}
          </div>

          {/* Progress Bar */}
          {job.status !== 'completed' && job.status !== 'failed' && (
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-400 text-sm">Progression</span>
                <span className="text-white font-semibold">{Math.round(job.progress || 0)}%</span>
              </div>
              <div className="w-full bg-gray-800 rounded-full h-4">
                <div
                  className="bg-gradient-to-r from-red-500 to-pink-500 h-4 rounded-full transition-all duration-300"
                  style={{ width: `${job.progress || 0}%` }}
                ></div>
              </div>
            </div>
          )}

          {/* Timeline */}
          <div className="space-y-3 mb-6">
            <div className="flex items-center space-x-3 text-sm">
              <Clock className="w-4 h-4 text-gray-400" />
              <span className="text-gray-400">Créé:</span>
              <span className="text-white">{new Date(job.created_at).toLocaleString()}</span>
            </div>
            <div className="flex items-center space-x-3 text-sm">
              <Clock className="w-4 h-4 text-gray-400" />
              <span className="text-gray-400">Mis à jour:</span>
              <span className="text-white">{new Date(job.updated_at).toLocaleString()}</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex space-x-4">
            <button
              onClick={() => navigate('/profile')}
              className="flex-1 py-3 bg-gray-800 hover:bg-gray-700 text-white font-semibold rounded-lg transition-colors"
            >
              Voir mon profil
            </button>
            
            {job.status === 'completed' && job.video_id && (
              <button
                onClick={() => navigate(`/watch/${job.video_id}`)}
                className="flex-1 py-3 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg transition-colors flex items-center justify-center space-x-2"
              >
                <Film className="w-5 h-5" />
                <span>Regarder</span>
              </button>
            )}
          </div>

          {/* WebSocket status indicator */}
          {job.status !== 'completed' && job.status !== 'failed' && (
            <div className="mt-6 text-center">
              <p className="text-gray-500 text-sm flex items-center justify-center space-x-2">
                {socket?.connected ? (
                  <>
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span>Mise à jour en temps réel</span>
                  </>
                ) : (
                  <>
                    <Loader className="w-4 h-4 animate-spin" />
                    <span>Connexion en cours...</span>
                  </>
                )}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UploadStatus;
