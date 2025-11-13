
import { Link } from 'react-router-dom';

const MainFooter: React.FC = () => {
  const year = new Date().getFullYear();
  const appVersion = "v1.0.0"; // In a real app, this would come from environment variables
  
  return (
    <footer className="bg-white border-t border-gray-200 py-4 mt-auto">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="mb-4 md:mb-0 text-sm text-gray-500">
            <span>&copy; {year} Ambipar Group. Todos os direitos reservados.</span>
          </div>
          
          <div className="flex items-center space-x-8">
            <div className="text-sm text-gray-500">
              <span className="mr-2">Versão:</span>
              <span className="font-medium">{appVersion}</span>
            </div>
            
            <div className="flex space-x-4 text-sm">
              <Link to="/help" className="text-gray-700 hover:text-ambipar hover:underline">
                Ajuda
              </Link>
              <Link to="/docs" className="text-gray-700 hover:text-ambipar hover:underline">
                Documentação
              </Link>
              <Link to="/support" className="text-gray-700 hover:text-ambipar hover:underline">
                Suporte
              </Link>
            </div>
          </div>
        </div>
        <div className="flex justify-center mt-4">
          <div className="text-xs text-gray-400">
            <span>Não existe planeta B. Cuide do planeta<span className="text-ambipar text-xs">®</span></span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default MainFooter;
