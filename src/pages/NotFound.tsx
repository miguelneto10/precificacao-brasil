
import { useEffect } from "react";
import { useLocation, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Logo from "@/components/Logo";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-4">
      <div className="text-center max-w-md">
        <Logo size="lg" className="mx-auto mb-6" />
        
        <h1 className="text-4xl font-bold mb-4">404</h1>
        
        <p className="text-xl text-gray-600 mb-6">
          Oops! A página que você está procurando não foi encontrada.
        </p>
        
        <div className="space-y-4">
          <Button asChild>
            <Link to="/dashboard">Voltar ao Dashboard</Link>
          </Button>
          
          <div className="pt-4">
            <Link 
              to="/login" 
              className="text-ambipar hover:text-ambipar-dark hover:underline"
            >
              Voltar ao Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
