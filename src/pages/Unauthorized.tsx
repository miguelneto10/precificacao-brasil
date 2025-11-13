
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import Logo from "@/components/Logo";

const Unauthorized = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-4">
      <div className="text-center max-w-md">
        <Logo size="lg" className="mx-auto mb-6" />
        
        <h1 className="text-4xl font-bold mb-4">Acesso Restrito</h1>
        
        <p className="text-xl text-gray-600 mb-6">
          Você não tem permissão para acessar esta página.
        </p>
        
        <p className="text-gray-500 mb-6">
          {user ? (
            <>
              Sua função atual <span className="font-semibold">{user.role}</span> não tem 
              os privilégios necessários para acessar este recurso.
            </>
          ) : (
            <>
              Você precisa fazer login para acessar este recurso.
            </>
          )}
        </p>
        
        <div className="space-y-4">
          <Button asChild>
            <Link to="/dashboard">Voltar ao Dashboard</Link>
          </Button>
          
          {!user && (
            <div className="pt-4">
              <Link 
                to="/login" 
                className="text-ambipar hover:text-ambipar-dark hover:underline"
              >
                Ir para o Login
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Unauthorized;
