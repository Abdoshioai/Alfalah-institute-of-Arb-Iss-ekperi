import { useState } from 'react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import StudentEntry from './pages/StudentEntry';
import QuizTaking from './pages/QuizTaking';
import QuizResults from './pages/QuizResults';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import { Globe } from 'lucide-react';

type AppView = 'student-entry' | 'quiz-taking' | 'quiz-results' | 'admin-login' | 'admin-dashboard';

interface QuizStartData {
  studentName: string;
  diplomaLevelId: string;
  subjectId: string;
  quizId: string;
}

interface ResultsData {
  submissionId: string;
  score: number;
  totalMarks: number;
  percentage: number;
}

function AppContent() {
  const { language, setLanguage } = useLanguage();
  const { teacher, logout } = useAuth();
  const [currentView, setCurrentView] = useState<AppView>('student-entry');
  const [quizData, setQuizData] = useState<QuizStartData | null>(null);
  const [resultsData, setResultsData] = useState<ResultsData | null>(null);

  const handleStartQuiz = (data: QuizStartData) => {
    setQuizData(data);
    setCurrentView('quiz-taking');
  };

  const handleSubmitQuiz = (submissionId: string, score: number, totalMarks: number, percentage: number) => {
    setResultsData({ submissionId, score, totalMarks, percentage });
    setCurrentView('quiz-results');
  };

  const handleBackToHome = () => {
    setCurrentView('student-entry');
    setQuizData(null);
    setResultsData(null);
  };

  const handleAdminLoginSuccess = () => {
    setCurrentView('admin-dashboard');
  };

  const handleAdminLogout = () => {
    logout();
    setCurrentView('student-entry');
  };

  return (
    <div className="min-h-screen">
      <div className="fixed top-4 right-4 z-50 flex gap-2">
        <button
          onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}
          className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg shadow-lg border-2 border-emerald-600 text-emerald-600 font-semibold hover:bg-emerald-50 transition-all"
        >
          <Globe className="w-5 h-5" />
          {language === 'ar' ? 'English' : 'العربية'}
        </button>
      </div>

      {currentView === 'student-entry' && (
        <StudentEntry onStartQuiz={handleStartQuiz} />
      )}
      {currentView === 'quiz-taking' && quizData && (
        <QuizTaking
          quizId={quizData.quizId}
          studentName={quizData.studentName}
          diplomaLevelId={quizData.diplomaLevelId}
          subjectId={quizData.subjectId}
          onSubmit={handleSubmitQuiz}
        />
      )}
      {currentView === 'quiz-results' && resultsData && (
        <QuizResults
          submissionId={resultsData.submissionId}
          score={resultsData.score}
          totalMarks={resultsData.totalMarks}
          percentage={resultsData.percentage}
          onBackToHome={handleBackToHome}
        />
      )}
      {currentView === 'admin-login' && (
        <AdminLogin onLoginSuccess={handleAdminLoginSuccess} />
      )}
      {currentView === 'admin-dashboard' && (
        <AdminDashboard />
      )}

      {currentView !== 'admin-login' && currentView !== 'admin-dashboard' && !teacher && (
        <div className="fixed bottom-4 left-4 z-40">
          <button
            onClick={() => setCurrentView('admin-login')}
            className="px-4 py-2 bg-gray-700 text-white rounded-lg text-sm font-semibold hover:bg-gray-800 transition-all"
          >
            Teachers
          </button>
        </div>
      )}

      {teacher && currentView === 'admin-dashboard' && (
        <div className="fixed bottom-4 left-4 z-40">
          <button
            onClick={handleAdminLogout}
            className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-700 transition-all"
          >
            Logout
          </button>
        </div>
      )}
    </div>
  );
}

function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <AppContent />
        <SpeedInsights />
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
