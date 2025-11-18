import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { User, Upload, Clock, Heart, LogOut, Film } from 'lucide-react';
import { uploadAPI, streamAPI } from '../services/api';

const Profile = () => {
  const { user, logout, isAuthenticated, loading } = useAuth();
  const [uploads, setUploads] = useState([]);
  const [watchHistory, setWatchHistory] = useState([]);
  const [activeTab, setActiveTab] = useState('uploads');
  const [loadingData, setLoadingData] = useState(true);
  const navigate = useNavigate();
  const notification = useNotification();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, loading, navigate]);

  useEffect(() => {
    if (isAuthenticated) {
      loadData();
    }
  }, [isAuthenticated]);

  const loadData = async () => {
    setLoadingData(true);
    try {
      const [uploadsRes, historyRes] = await Promise.all([
        uploadAPI.getMyUploads(),
        streamAPI.getWatchHistory()
      ]);
      setUploads(uploadsRes.data.data || []);
      setWatchHistory(historyRes.data.data || []);
    } catch (error) {
      console.error('Error loading data:', error);
      notification.error('Impossible de charger les données du profil');
    } finally {
      setLoadingData(false);
    }
  };

  const handleLogout = () => {
    logout();
    notification.info('Vous êtes déconnecté');
    navigate('/');
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen pt-24 pb-12 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-red-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-red-500/20 to-pink-500/20 border border-red-500/30 rounded-xl p-8 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <div className="w-20 h-20 bg-red-500 rounded-full flex items-center justify-center">
                <User className="w-10 h-10 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white mb-2">
                  {user.username}
                </h1>
                <p className="text-gray-300">{user.email}</p>
                <span className="inline-block mt-2 px-3 py-1 bg-red-500/20 text-red-400 rounded-full text-sm font-semibold">
                  {user.role}
                </span>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span>Déconnexion</span>
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gray-900 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Uploads</p>
                <p className="text-3xl font-bold text-white">{uploads.length}</p>
              </div>
              <Upload className="w-10 h-10 text-red-500" />
            </div>
          </div>
          <div className="bg-gray-900 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Vus</p>
                <p className="text-3xl font-bold text-white">{watchHistory.length}</p>
              </div>
              <Clock className="w-10 h-10 text-blue-500" />
            </div>
          </div>
          <div className="bg-gray-900 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Favoris</p>
                <p className="text-3xl font-bold text-white">0</p>
              </div>
              <Heart className="w-10 h-10 text-pink-500" />
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex space-x-4 mb-6">
          <button
            onClick={() => setActiveTab('uploads')}
            className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
              activeTab === 'uploads'
                ? 'bg-red-500 text-white'
                : 'bg-gray-900 text-gray-400 hover:text-white'
            }`}
          >
            <Upload className="w-5 h-5 inline mr-2" />
            Mes Uploads
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
              activeTab === 'history'
                ? 'bg-red-500 text-white'
                : 'bg-gray-900 text-gray-400 hover:text-white'
            }`}
          >
            <Clock className="w-5 h-5 inline mr-2" />
            Historique
          </button>
        </div>

        {/* Content */}
        {loadingData ? (
          <div className="text-center py-20">
            <div className="w-16 h-16 border-4 border-red-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-400">Chargement des données...</p>
          </div>
        ) : (
          <>
            {activeTab === 'uploads' && (
              <div className="space-y-4">
                {uploads.length === 0 ? (
                  <div className="text-center py-20 bg-gray-900 rounded-xl">
                    <Film className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                    <p className="text-gray-400 mb-4">Aucun upload pour le moment</p>
                    <button
                      onClick={() => navigate('/upload')}
                      className="px-6 py-3 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
                    >
                      Uploader une vidéo
                    </button>
                  </div>
                ) : (
                  uploads.map((upload) => (
                    <div key={upload.id} className="bg-gray-900 rounded-xl p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h3 className="text-white font-semibold mb-2">
                            {upload.original_filename || 'Sans titre'}
                          </h3>
                          <div className="flex items-center space-x-4 text-sm text-gray-400">
                            <span>{upload.anime_title || 'Non assigné'}</span>
                            <span>•</span>
                            <span>{new Date(upload.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                            upload.status === 'completed' ? 'bg-green-500/20 text-green-400' :
                            upload.status === 'failed' ? 'bg-red-500/20 text-red-400' :
                            'bg-yellow-500/20 text-yellow-400'
                          }`}>
                            {upload.status}
                          </span>
                        </div>
                      </div>
                      {upload.status !== 'completed' && upload.status !== 'failed' && (
                        <div className="mt-4">
                          <div className="w-full bg-gray-800 rounded-full h-2">
                            <div
                              className="bg-red-500 h-2 rounded-full transition-all"
                              style={{ width: `${upload.progress || 0}%` }}
                            ></div>
                          </div>
                          <p className="text-gray-400 text-sm mt-2">
                            {Math.round(upload.progress || 0)}%
                          </p>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'history' && (
              <div className="space-y-4">
                {watchHistory.length === 0 ? (
                  <div className="text-center py-20 bg-gray-900 rounded-xl">
                    <Clock className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                    <p className="text-gray-400">Aucun historique de visionnage</p>
                  </div>
                ) : (
                  watchHistory.map((item) => (
                    <div key={item.id} className="bg-gray-900 rounded-xl p-6">
                      <div className="flex items-center space-x-4">
                        {item.anime_image && (
                          <img
                            src={item.anime_image}
                            alt={item.anime_title}
                            className="w-20 h-28 object-cover rounded-lg"
                          />
                        )}
                        <div className="flex-1">
                          <h3 className="text-white font-semibold mb-2">
                            {item.anime_title}
                          </h3>
                          <p className="text-gray-400 text-sm mb-2">
                            Épisode {item.episode_number}
                          </p>
                          <div className="flex items-center space-x-2">
                            <div className="flex-1 bg-gray-800 rounded-full h-2">
                              <div
                                className="bg-red-500 h-2 rounded-full"
                                style={{ width: `${(item.progress || 0) * 100}%` }}
                              ></div>
                            </div>
                            <span className="text-gray-400 text-sm">
                              {Math.round((item.progress || 0) * 100)}%
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Profile;
