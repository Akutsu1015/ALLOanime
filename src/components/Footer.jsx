import { Tv, Mail, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-black border-t border-gray-800 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Logo et Description */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Tv className="w-8 h-8 text-red-500" />
              <span className="text-2xl font-bold bg-gradient-to-r from-red-500 to-pink-500 bg-clip-text text-transparent">
                AlloAnime
              </span>
            </div>
            <p className="text-gray-400 text-sm">
              Votre destination pour regarder des animés et dessins animés en streaming, 
              disponibles en français et en version originale.
            </p>
            <div className="flex items-center space-x-1 text-gray-400 text-sm">
              <span>Fait avec</span>
              <Heart className="w-4 h-4 text-red-500 fill-current" />
              <span>pour les fans d'animés</span>
            </div>
          </div>

          {/* Navigation rapide */}
          <div className="space-y-4">
            <h3 className="text-white font-semibold text-lg">Navigation</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="text-gray-400 hover:text-white transition-colors">
                  Accueil
                </Link>
              </li>
              <li>
                <Link to="/categories" className="text-gray-400 hover:text-white transition-colors">
                  Catégories
                </Link>
              </li>
              <li>
                <Link to="/trending" className="text-gray-400 hover:text-white transition-colors">
                  Tendances
                </Link>
              </li>
              <li>
                <Link to="/search?q=" className="text-gray-400 hover:text-white transition-colors">
                  Recherche
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact et Infos */}
          <div className="space-y-4">
            <h3 className="text-white font-semibold text-lg">Contact</h3>
            <div className="space-y-2">
              <a 
                href="mailto:contact@alloanime.com" 
                className="flex items-center space-x-2 text-gray-400 hover:text-white transition-colors"
              >
                <Mail className="w-5 h-5" />
                <span>contact@alloanime.com</span>
              </a>
            </div>
            <p className="text-gray-400 text-sm mt-4">
              Compatible avec:
            </p>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="px-3 py-1 bg-gray-800 rounded-full text-gray-300">📱 Mobile</span>
              <span className="px-3 py-1 bg-gray-800 rounded-full text-gray-300">💻 PC</span>
              <span className="px-3 py-1 bg-gray-800 rounded-full text-gray-300">📱 Tablette</span>
              <span className="px-3 py-1 bg-gray-800 rounded-full text-gray-300">📺 TV</span>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-8 pt-8 border-t border-gray-800 text-center text-gray-400 text-sm">
          <p>&copy; {currentYear} AlloAnime. Tous droits réservés.</p>
          <p className="mt-2">
            Site de démonstration - Les images proviennent de Unsplash
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
