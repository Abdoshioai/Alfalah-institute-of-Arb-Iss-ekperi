import { createContext, useContext, useState, ReactNode, useEffect } from 'react';

interface Teacher {
  id: string;
  email: string;
  full_name: string;
}

interface AuthContextType {
  teacher: Teacher | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [teacher, setTeacher] = useState<Teacher | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedTeacher = localStorage.getItem('alfalah_teacher');
    if (storedTeacher) {
      setTeacher(JSON.parse(storedTeacher));
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/teacher-auth`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({ email, password, action: 'login' }),
        }
      );

      const data = await response.json();

      if (data.success && data.teacher) {
        const teacherData = {
          id: data.teacher.id,
          email: data.teacher.email,
          full_name: data.teacher.full_name,
        };
        setTeacher(teacherData);
        localStorage.setItem('alfalah_teacher', JSON.stringify(teacherData));
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  const logout = () => {
    setTeacher(null);
    localStorage.removeItem('alfalah_teacher');
  };

  return (
    <AuthContext.Provider value={{ teacher, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
