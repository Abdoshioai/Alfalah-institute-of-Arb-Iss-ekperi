import { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import {
  Plus,
  Edit,
  Trash2,
  Eye,
  LogOut,
  FileText,
  BarChart3,
  BookOpen,
} from 'lucide-react';
import QuizEditor from '../components/QuizEditor';
import ResultsViewer from '../components/ResultsViewer';

interface Quiz {
  id: string;
  title_ar: string;
  title_en: string | null;
  diploma_level_id: string | null;
  subject_id: string | null;
  total_marks: number;
  is_active: boolean;
  created_at: string;
  diploma_levels?: { name_ar: string; name_en: string };
  subjects?: { name_ar: string; name_en: string };
}

export default function AdminDashboard() {
  const { t, isRTL, language } = useLanguage();
  const { teacher, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'quizzes' | 'results'>('quizzes');
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [showEditor, setShowEditor] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadQuizzes();
  }, []);

  const loadQuizzes = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('quizzes')
      .select(`
        *,
        diploma_levels(name_ar, name_en),
        subjects(name_ar, name_en)
      `)
      .order('created_at', { ascending: false });

    if (data) {
      setQuizzes(data);
    }
    setLoading(false);
  };

  const handleCreateQuiz = () => {
    setEditingQuiz(null);
    setShowEditor(true);
  };

  const handleEditQuiz = (quizId: string) => {
    setEditingQuiz(quizId);
    setShowEditor(true);
  };

  const handleDeleteQuiz = async (quizId: string) => {
    if (window.confirm(t('هل أنت متأكد من حذف هذا الاختبار؟', 'Are you sure you want to delete this quiz?'))) {
      await supabase.from('quizzes').delete().eq('id', quizId);
      loadQuizzes();
    }
  };

  const handleToggleActive = async (quizId: string, isActive: boolean) => {
    await supabase
      .from('quizzes')
      .update({ is_active: !isActive })
      .eq('id', quizId);
    loadQuizzes();
  };

  const handleEditorClose = () => {
    setShowEditor(false);
    setEditingQuiz(null);
    loadQuizzes();
  };

  if (showEditor) {
    return <QuizEditor quizId={editingQuiz} onClose={handleEditorClose} />;
  }

  if (activeTab === 'results') {
    return <ResultsViewer onBack={() => setActiveTab('quizzes')} />;
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br from-emerald-50 via-white to-amber-50 ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white rounded-2xl shadow-xl p-6 mb-6 border-t-4 border-emerald-600">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-600 rounded-full flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-emerald-900">
                    {t('لوحة تحكم المعلم', 'Teacher Dashboard')}
                  </h1>
                  <p className="text-gray-600">{teacher?.full_name}</p>
                </div>
              </div>
              <button
                onClick={logout}
                className="flex items-center gap-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-all"
              >
                <LogOut className="w-5 h-5" />
                {t('تسجيل الخروج', 'Logout')}
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-6 border-t-4 border-emerald-600">
            <div className="flex items-center justify-between mb-6 border-b pb-4">
              <div className="flex gap-2">
                <button
                  onClick={() => setActiveTab('quizzes')}
                  className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${
                    activeTab === 'quizzes'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <FileText className="w-5 h-5" />
                  {t('الاختبارات', 'Quizzes')}
                </button>
                <button
                  onClick={() => setActiveTab('results')}
                  className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${
                    activeTab === 'results'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <BarChart3 className="w-5 h-5" />
                  {t('النتائج', 'Results')}
                </button>
              </div>
              <button
                onClick={handleCreateQuiz}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-lg font-semibold hover:from-emerald-700 hover:to-emerald-800 transition-all transform hover:scale-105 active:scale-95 shadow-lg"
              >
                <Plus className="w-5 h-5" />
                {t('إنشاء اختبار جديد', 'Create New Quiz')}
              </button>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-emerald-600 mx-auto mb-4"></div>
                <p className="text-gray-600">{t('جاري التحميل...', 'Loading...')}</p>
              </div>
            ) : quizzes.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-xl text-gray-600 mb-4">
                  {t('لا يوجد اختبارات بعد', 'No quizzes yet')}
                </p>
                <button
                  onClick={handleCreateQuiz}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 transition-all"
                >
                  <Plus className="w-5 h-5" />
                  {t('إنشاء أول اختبار', 'Create First Quiz')}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {quizzes.map((quiz) => (
                  <div
                    key={quiz.id}
                    className="border-2 border-gray-200 rounded-lg p-4 hover:border-emerald-300 transition-all"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-xl font-bold text-gray-800">
                            {language === 'ar' ? quiz.title_ar : (quiz.title_en || quiz.title_ar)}
                          </h3>
                          <span
                            className={`px-3 py-1 rounded-full text-sm font-semibold ${
                              quiz.is_active
                                ? 'bg-green-100 text-green-700'
                                : 'bg-gray-100 text-gray-700'
                            }`}
                          >
                            {quiz.is_active ? t('نشط', 'Active') : t('غير نشط', 'Inactive')}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                          {quiz.diploma_levels && (
                            <span>
                              <strong>{t('المستوى:', 'Level:')}</strong>{' '}
                              {language === 'ar'
                                ? quiz.diploma_levels.name_ar
                                : quiz.diploma_levels.name_en}
                            </span>
                          )}
                          {quiz.subjects && (
                            <span>
                              <strong>{t('المادة:', 'Subject:')}</strong>{' '}
                              {language === 'ar' ? quiz.subjects.name_ar : quiz.subjects.name_en}
                            </span>
                          )}
                          <span>
                            <strong>{t('الدرجات:', 'Marks:')}</strong> {quiz.total_marks}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleToggleActive(quiz.id, quiz.is_active)}
                          className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-all"
                          title={quiz.is_active ? t('إلغاء التنشيط', 'Deactivate') : t('تنشيط', 'Activate')}
                        >
                          <Eye className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleEditQuiz(quiz.id)}
                          className="p-2 bg-yellow-100 text-yellow-600 rounded-lg hover:bg-yellow-200 transition-all"
                          title={t('تعديل', 'Edit')}
                        >
                          <Edit className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDeleteQuiz(quiz.id)}
                          className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-all"
                          title={t('حذف', 'Delete')}
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
