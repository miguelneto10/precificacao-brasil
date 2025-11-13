
import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';

interface NavMenuProps {
  mobile?: boolean;
}

const NavMenu: React.FC<NavMenuProps> = ({ mobile = false }) => {
  const { hasRole } = useAuth();
  
  const linkClasses = mobile
    ? 'block px-3 py-2 rounded-md text-base font-medium'
    : 'px-3 py-2 rounded-md text-sm font-medium';
  
  const activeLinkClasses = mobile
    ? 'bg-ambipar text-ambipar-foreground'
    : 'bg-ambipar/10 text-ambipar-foreground';
  
  const inactiveLinkClasses = mobile
    ? 'text-gray-700 hover:bg-gray-100'
    : 'text-gray-700 hover:bg-gray-100';
    
  return (
    <nav className={cn(
      mobile ? 'space-y-1' : 'flex space-x-1',
      mobile ? 'py-2' : ''
    )}>
      <NavLink
        to="/dashboard"
        className={({ isActive }) =>
          cn(linkClasses, isActive ? activeLinkClasses : inactiveLinkClasses)
        }
      >
        Dashboard
      </NavLink>
      
      <NavLink
        to="/proposals"
        className={({ isActive }) =>
          cn(linkClasses, isActive ? activeLinkClasses : inactiveLinkClasses)
        }
      >
        Propostas
      </NavLink>
      
      {hasRole('gerente') && (
        <NavLink
          to="/cost-items"
          className={({ isActive }) =>
            cn(linkClasses, isActive ? activeLinkClasses : inactiveLinkClasses)
          }
        >
          Base de Custos
        </NavLink>
      )}
      
      {hasRole('gerente') && (
        <NavLink
          to="/users"
          className={({ isActive }) =>
            cn(linkClasses, isActive ? activeLinkClasses : inactiveLinkClasses)
          }
        >
          Usuários
        </NavLink>
      )}
    </nav>
  );
};

export default NavMenu;
