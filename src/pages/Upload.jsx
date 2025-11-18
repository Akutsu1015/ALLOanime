import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Upload as UploadIcon, Film, AlertCircle, CheckCircle, X } from 'lucide-react';
import { uploadAPI, animesAPI, categoriesAPI } from '../services/api';

const Upload = () => {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const notification = useNotification();
  
  const [step, setStep] = useState(1); // 1: File, 2: Anime Info, 3: Upload
  const [file, setFile] = useState(null);
  const [validation, setValidation] = useState(null);
  const [categories, setCategories] = useState([]);
  
  // Anime form data
  const [animeData, setAnimeData] = useState({
    title: '',
    description: '',
    year: new Date().getFullYear(),
    categories: [],
    languages: ['fr'],
    license_type: 'personal',
    episode_number: 1
  });
  
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadResult, setUploadResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, authLoading, navigate]);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const response = await categoriesAPI.getAll();
      setCategories(response.data.data || []);
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const handleFileChange = async (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setError('');

    // Validation
    try {
      const response = await uploadAPI.validateFile({
        filename: selectedFile.name,
        size: selectedFile.size
      });

      setValidation(response.data);

      if (response.data.success) {
        notification.success('Fichier validé avec succès !');
        // Auto-fill avec suggestions
        setAnimeData(prev => ({
          ...prev,
          title: response.data.suggestions.title || prev.title,
          episode_number: response.data.suggestions.episode || prev.episode_number
        }));
      } else {
        const errorMsg = response.data.errors.join(', ');
        setError(errorMsg);
        notification.error(errorMsg);
      }
    } catch (error) {
      const errorMsg = 'Erreur lors de la validation du fichier';
      setError(errorMsg);
      notification.error(errorMsg);
    }
  };

  const handleNext = () => {
    if (step === 1 && file && validation?.success) {
      setStep(2);
    }
  };

  const handleCategoryToggle = (slug) => {
    setAnimeData(prev => ({
      ...prev,
      categories: prev.categories.includes(slug)
        ? prev.categories.filter(c => c !== slug)
        : [...prev.categories, slug]
    }));
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    setError('');
    setUploadProgress(0);

    try {
      // 1. Créer l'animé
      console.log('Creating anime with data:', {
        title: animeData.title,
        description: animeData.description,
        year: animeData.year,
        categories: animeData.categories,
        languages: animeData.languages
      });

      const animeResponse = await animesAPI.create({
        title: animeData.title,
        description: animeData.description,
        year: animeData.year,
        categories: animeData.categories,
        languages: animeData.languages,
        episodes: 1,
        duration: '24 min',
        status: 'ongoing'
      });

      console.log('Anime created successfully:', animeResponse.data.data);
      const animeId = animeResponse.data.data.id;

      if (!animeId) {
        throw new Error('Anime ID non reçu du serveur');
      }

      // 2. Upload la vidéo
      const formData = new FormData();
      formData.append('video', file);
      formData.append('anime_id', animeId);
      formData.append('episode_number', animeData.episode_number);
      formData.append('language', animeData.languages[0]);
      formData.append('auto_scrape', 'true');

      console.log('Uploading video with anime_id:', animeId);

      const uploadResponse = await uploadAPI.uploadVideo(
        formData,
        (progress) => setUploadProgress(progress)
      );

      setUploadResult(uploadResponse.data.data);
      notification.success('Vidéo uploadée ! Traitement en cours...');

      // Rediriger vers la page de statut
      setTimeout(() => {
        navigate(`/upload-status/${uploadResponse.data.data.job_id}`);
      }, 2000);

    } catch (error) {
      console.error('Upload error:', error);
      console.error('Error response:', error.response);

      let errorMessage = 'Erreur lors de l\'upload';
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }

      setError(errorMessage);
      notification.error(errorMessage);
    } finally {
      setUploading(false);
    }
  };

  if (authLoading) {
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
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-red-500 rounded-full mb-4">
            <UploadIcon className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">
            Upload une vidéo
          </h1>
          <p className="text-gray-400">
            Partagez vos vidéos avec la communauté
          </p>
        </div>

        {/* Steps Indicator */}
        <div className="flex items-center justify-center mb-8">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                step >= s ? 'bg-red-500 text-white' : 'bg-gray-800 text-gray-500'
              }`}>
                {s}
              </div>
              {s < 3 && (
                <div className={`w-16 h-1 ${
                  step > s ? 'bg-red-500' : 'bg-gray-800'
                }`}></div>
              )}
            </div>
          ))}
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-lg flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        {/* Step 1: File Selection */}
        {step === 1 && (
          <div className="bg-gray-900 rounded-xl p-8">
            <h2 className="text-2xl font-bold text-white mb-6">
              Sélectionner un fichier
            </h2>
            
            <div className="border-2 border-dashed border-gray-700 rounded-lg p-12">
              <input
                type="file"
                onChange={handleFileChange}
                accept="video/*"
                className="hidden"
                id="file-upload"
              />
              <label htmlFor="file-upload" className="cursor-pointer">
                <div className="text-center">
                  <Film className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <p className="text-white font-semibold mb-2">
                    Cliquez pour sélectionner une vidéo
                  </p>
                  <p className="text-gray-400 text-sm">
                    Formats supportés: MP4, AVI, MKV, MOV, WEBM (max 5GB)
                  </p>
                </div>
              </label>
            </div>

            {file && (
              <div className="mt-6 p-4 bg-gray-800 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white font-semibold">{file.name}</p>
                    <p className="text-gray-400 text-sm">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                  {validation?.success ? (
                    <CheckCircle className="w-6 h-6 text-green-500" />
                  ) : validation && !validation.success ? (
                    <X className="w-6 h-6 text-red-500" />
                  ) : null}
                </div>
                
                {validation?.suggestions && (
                  <div className="mt-4 text-sm">
                    <p className="text-gray-400">Suggestions:</p>
                    <p className="text-white">Titre: {validation.suggestions.title}</p>
                    <p className="text-white">Épisode: {validation.suggestions.episode}</p>
                  </div>
                )}
              </div>
            )}

            {file && validation?.success && (
              <button
                onClick={handleNext}
                className="mt-6 w-full py-3 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg transition-colors"
              >
                Suivant
              </button>
            )}
          </div>
        )}

        {/* Step 2: Anime Info */}
        {step === 2 && (
          <div className="bg-gray-900 rounded-xl p-8 space-y-6">
            <h2 className="text-2xl font-bold text-white mb-6">
              Informations de l'animé
            </h2>

            {/* Title */}
            <div>
              <label className="block text-white font-medium mb-2">
                Titre *
              </label>
              <input
                type="text"
                value={animeData.title}
                onChange={(e) => setAnimeData({...animeData, title: e.target.value})}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                required
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-white font-medium mb-2">
                Description *
              </label>
              <textarea
                value={animeData.description}
                onChange={(e) => setAnimeData({...animeData, description: e.target.value})}
                rows={4}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                required
              />
            </div>

            {/* Year & Episode */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-white font-medium mb-2">
                  Année
                </label>
                <input
                  type="number"
                  value={animeData.year}
                  onChange={(e) => setAnimeData({...animeData, year: parseInt(e.target.value)})}
                  min="1900"
                  max="2100"
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
              <div>
                <label className="block text-white font-medium mb-2">
                  Numéro d'épisode
                </label>
                <input
                  type="number"
                  value={animeData.episode_number}
                  onChange={(e) => setAnimeData({...animeData, episode_number: parseInt(e.target.value)})}
                  min="1"
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
            </div>

            {/* Categories */}
            <div>
              <label className="block text-white font-medium mb-2">
                Catégories * (min 1)
              </label>
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => handleCategoryToggle(cat.slug)}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      animeData.categories.includes(cat.slug)
                        ? 'bg-red-500 text-white'
                        : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex space-x-4">
              <button
                onClick={() => setStep(1)}
                className="flex-1 py-3 bg-gray-800 hover:bg-gray-700 text-white font-semibold rounded-lg transition-colors"
              >
                Retour
              </button>
              <button
                onClick={handleUpload}
                disabled={!animeData.title || !animeData.description || animeData.categories.length === 0 || uploading}
                className="flex-1 py-3 bg-red-500 hover:bg-red-600 disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors"
              >
                {uploading ? 'Upload en cours...' : 'Uploader'}
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Upload Progress */}
        {step === 3 && (
          <div className="bg-gray-900 rounded-xl p-8 text-center">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-4">
              Upload réussi !
            </h2>
            <p className="text-gray-400 mb-6">
              Votre vidéo est en cours de traitement. 
              Vous serez notifié une fois qu'elle sera prête.
            </p>
            
            {uploadResult && (
              <div className="bg-gray-800 rounded-lg p-6 mb-6 text-left">
                <p className="text-sm text-gray-400 mb-2">Job ID:</p>
                <p className="text-white font-mono text-sm">{uploadResult.job_id}</p>
              </div>
            )}

            <div className="flex space-x-4">
              <button
                onClick={() => navigate('/profile')}
                className="flex-1 py-3 bg-gray-800 hover:bg-gray-700 text-white font-semibold rounded-lg transition-colors"
              >
                Voir mon profil
              </button>
              <button
                onClick={() => {
                  setStep(1);
                  setFile(null);
                  setValidation(null);
                  setUploadResult(null);
                }}
                className="flex-1 py-3 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg transition-colors"
              >
                Uploader une autre vidéo
              </button>
            </div>
          </div>
        )}

        {/* Upload Progress */}
        {uploading && (
          <div className="mt-6 bg-gray-900 rounded-xl p-6">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-white font-semibold">Upload en cours...</span>
              <span className="text-gray-400">{uploadProgress}%</span>
            </div>
            <div className="w-full bg-gray-800 rounded-full h-3">
              <div
                className="bg-red-500 h-3 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Upload;
