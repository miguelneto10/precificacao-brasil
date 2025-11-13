
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Index = () => {
  const navigate = useNavigate();
  
  useEffect(() => {
    // Check if user is logged in from localStorage
    const token = localStorage.getItem('token');
    
    if (token) {
      navigate('/dashboard');
    } else {
      navigate('/login');
    }
  }, [navigate]);
  
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-2">Redirecionando...</h1>
        <p className="text-gray-600">Aguarde um momento enquanto você é redirecionado.</p>
      </div>
    </div>
  );
};

export default Index;
