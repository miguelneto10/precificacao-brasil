import React, { createContext, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { User, UserRole, AuthState } from '@/types';
import { supabase } from '@/integrations/supabase/client';
import type { Session } from '@supabase/supabase-js';

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  register: (name: string, email: string, password: string) => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  resetPassword: (token: string, password: string) => Promise<void>;
  updateUser: (user: Partial<User>) => void;
  hasRole: (roles: UserRole | UserRole[]) => boolean;
  session: Session | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
    loading: true,
    error: null,
  });
  
  const navigate = useNavigate();

  // Fetch user profile and role from database
  const fetchUserData = async (userId: string) => {
    try {
      // Fetch profile
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (profileError) {
        console.error('Error fetching profile:', profileError);
        return null;
      }

      // Fetch role
      const { data: userRole, error: roleError } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId)
        .single();

      if (roleError) {
        console.error('Error fetching role:', roleError);
        return null;
      }

      return {
        id: profile.id,
        name: profile.name,
        email: profile.email,
        avatar: profile.avatar,
        role: userRole.role as UserRole,
      };
    } catch (error) {
      console.error('Error fetching user data:', error);
      return null;
    }
  };

  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, currentSession) => {
        console.log('Auth state changed:', event);
        setSession(currentSession);
        
        if (currentSession?.user) {
          // Defer fetching user data to avoid blocking
          setTimeout(async () => {
            const userData = await fetchUserData(currentSession.user.id);
            if (userData) {
              setState({
                user: userData,
                token: currentSession.access_token,
                isAuthenticated: true,
                loading: false,
                error: null,
              });
            } else {
              setState({
                user: null,
                token: null,
                isAuthenticated: false,
                loading: false,
                error: 'Erro ao carregar dados do usuário',
              });
            }
          }, 0);
        } else {
          setState({
            user: null,
            token: null,
            isAuthenticated: false,
            loading: false,
            error: null,
          });
        }
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
      setSession(currentSession);
      if (currentSession?.user) {
        fetchUserData(currentSession.user.id).then((userData) => {
          if (userData) {
            setState({
              user: userData,
              token: currentSession.access_token,
              isAuthenticated: true,
              loading: false,
              error: null,
            });
          } else {
            setState({
              user: null,
              token: null,
              isAuthenticated: false,
              loading: false,
              error: null,
            });
          }
        });
      } else {
        setState({
          user: null,
          token: null,
          isAuthenticated: false,
          loading: false,
          error: null,
        });
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        throw error;
      }

      if (!data.user) {
        throw new Error('Falha ao fazer login');
      }

      const userData = await fetchUserData(data.user.id);
      
      if (!userData) {
        throw new Error('Erro ao carregar dados do usuário');
      }

      setState({
        user: userData,
        token: data.session?.access_token || null,
        isAuthenticated: true,
        loading: false,
        error: null,
      });
      
      toast.success(`Bem-vindo, ${userData.name}!`);
      navigate('/dashboard');
    } catch (error: any) {
      const errorMessage = error.message === 'Invalid login credentials' 
        ? 'Credenciais inválidas' 
        : error.message || 'Erro ao fazer login';
      
      setState(prev => ({
        ...prev,
        loading: false,
        error: errorMessage,
      }));
      toast.error(errorMessage);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await supabase.auth.signOut();
      
      setState({
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
        error: null,
      });
      
      toast.info('Sessão encerrada');
      navigate('/login');
    } catch (error) {
      console.error('Error during logout:', error);
      toast.error('Erro ao fazer logout');
    }
  };

  const register = async (name: string, email: string, password: string) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      const redirectUrl = `${window.location.origin}/`;
      
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            name,
          },
        },
      });

      if (error) {
        throw error;
      }

      toast.success('Registro realizado com sucesso! Você já pode fazer login.');
      navigate('/login');
    } catch (error: any) {
      const errorMessage = error.message || 'Erro ao registrar';
      setState(prev => ({
        ...prev,
        loading: false,
        error: errorMessage,
      }));
      toast.error(errorMessage);
      throw error;
    }
  };

  const forgotPassword = async (email: string) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) {
        throw error;
      }
      
      toast.success('Se este email estiver cadastrado, você receberá um link para redefinir sua senha.');
      navigate('/login');
    } catch (error) {
      // Don't show error for security reasons
      toast.success('Se este email estiver cadastrado, você receberá um link para redefinir sua senha.');
    } finally {
      setState(prev => ({ ...prev, loading: false }));
    }
  };

  const resetPassword = async (token: string, password: string) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      const { error } = await supabase.auth.updateUser({
        password,
      });

      if (error) {
        throw error;
      }

      toast.success('Senha atualizada com sucesso!');
      navigate('/login');
    } catch (error: any) {
      const errorMessage = error.message || 'Token inválido ou expirado';
      setState(prev => ({
        ...prev,
        loading: false,
        error: errorMessage,
      }));
      toast.error(errorMessage);
      throw error;
    }
  };

  const updateUser = async (userData: Partial<User>) => {
    if (!state.user) return;
    
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          name: userData.name,
          avatar: userData.avatar,
        })
        .eq('id', state.user.id);

      if (error) {
        throw error;
      }

      const updatedUser = { ...state.user, ...userData };
      setState(prev => ({
        ...prev,
        user: updatedUser,
      }));
      
      toast.success('Perfil atualizado com sucesso!');
    } catch (error) {
      console.error('Error updating user:', error);
      toast.error('Erro ao atualizar perfil');
    }
  };

  const hasRole = (roles: UserRole | UserRole[]) => {
    if (!state.user) return false;
    
    if (Array.isArray(roles)) {
      return roles.includes(state.user.role as UserRole);
    }
    
    return state.user.role === roles;
  };

  const value = {
    ...state,
    session,
    login,
    logout,
    register,
    forgotPassword,
    resetPassword,
    updateUser,
    hasRole,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
