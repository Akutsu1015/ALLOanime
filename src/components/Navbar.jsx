import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Menu, X, Tv, Home, Grid, TrendingUp, Upload, User, LogIn, Moon, Sun } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
      setIsMenuOpen(false);
    }
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-black/95 backdrop-blur-sm border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 group">
            <Tv className="w-8 h-8 text-red-500 group-hover:text-red-400 transition-colors" />
            <span className="text-2xl font-bold bg-gradient-to-r from-red-500 to-pink-500 bg-clip-text text-transparent">
              AlloAnime
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link 
              to="/" 
              className="flex items-center space-x-2 text-gray-300 hover:text-white transition-colors"
            >
              <Home className="w-5 h-5" />
              <span>Accueil</span>
            </Link>
            <Link 
              to="/categories" 
              className="flex items-center space-x-2 text-gray-300 hover:text-white transition-colors"
            >
              <Grid className="w-5 h-5" />
              <span>Catégories</span>
            </Link>
            <Link 
              to="/trending" 
              className="flex items-center space-x-2 text-gray-300 hover:text-white transition-colors"
            >
              <TrendingUp className="w-5 h-5" />
              <span>Tendances</span>
            </Link>
          </div>

          {/* Right Side */}
          <div className="hidden md:flex items-center space-x-4">
            {/* Search Bar */}
            <form onSubmit={handleSearch} className="flex items-center">
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher..."
                  className="w-48 px-4 py-2 pl-10 bg-gray-800 border border-gray-700 rounded-full text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all"
                />
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              </div>
            </form>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors"
              title={theme === 'dark' ? 'Mode clair' : 'Mode sombre'}
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Auth Buttons */}
            {isAuthenticated ? (
              <>
                <Link
                  to="/upload"
                  className="flex items-center space-x-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
                >
                  <Upload className="w-5 h-5" />
                  <span>Upload</span>
                </Link>
                <Link
                  to="/profile"
                  className="flex items-center space-x-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors"
                >
                  <User className="w-5 h-5" />
                  <span>{user?.username}</span>
                </Link>
              </>
            ) : (
              <Link
                to="/login"
                className="flex items-center space-x-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
              >
                <LogIn className="w-5 h-5" />
                <span>Connexion</span>
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={toggleMenu}
            className="md:hidden text-white p-2 hover:bg-gray-800 rounded-lg transition-colors"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-800 animate-fade-in">
            <div className="flex flex-col space-y-4">
              <Link 
                to="/" 
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center space-x-2 text-gray-300 hover:text-white transition-colors px-2 py-2 hover:bg-gray-800 rounded-lg"
              >
                <Home className="w-5 h-5" />
                <span>Accueil</span>
              </Link>
              <Link 
                to="/categories" 
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center space-x-2 text-gray-300 hover:text-white transition-colors px-2 py-2 hover:bg-gray-800 rounded-lg"
              >
                <Grid className="w-5 h-5" />
                <span>Catégories</span>
              </Link>
              <Link 
                to="/trending" 
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center space-x-2 text-gray-300 hover:text-white transition-colors px-2 py-2 hover:bg-gray-800 rounded-lg"
              >
                <TrendingUp className="w-5 h-5" />
                <span>Tendances</span>
              </Link>
              
              {/* Auth Links Mobile */}
              {isAuthenticated ? (
                <>
                  <Link 
                    to="/upload" 
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center space-x-2 text-gray-300 hover:text-white transition-colors px-2 py-2 hover:bg-gray-800 rounded-lg"
                  >
                    <Upload className="w-5 h-5" />
                    <span>Upload</span>
                  </Link>
                  <Link 
                    to="/profile" 
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center space-x-2 text-gray-300 hover:text-white transition-colors px-2 py-2 hover:bg-gray-800 rounded-lg"
                  >
                    <User className="w-5 h-5" />
                    <span>Profil</span>
                  </Link>
                </>
              ) : (
                <Link 
                  to="/login" 
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center space-x-2 text-gray-300 hover:text-white transition-colors px-2 py-2 hover:bg-gray-800 rounded-lg"
                >
                  <LogIn className="w-5 h-5" />
                  <span>Connexion</span>
                </Link>
              )}

              {/* Theme Toggle Mobile */}
              <button
                onClick={toggleTheme}
                className="flex items-center space-x-2 text-gray-300 hover:text-white transition-colors px-2 py-2 hover:bg-gray-800 rounded-lg"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-5 h-5" />
                    <span>Mode clair</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-5 h-5" />
                    <span>Mode sombre</span>
                  </>
                )}
              </button>

              {/* Mobile Search */}
              <form onSubmit={handleSearch} className="pt-2">
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Rechercher un animé..."
                    className="w-full px-4 py-2 pl-10 bg-gray-800 border border-gray-700 rounded-full text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  />
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
