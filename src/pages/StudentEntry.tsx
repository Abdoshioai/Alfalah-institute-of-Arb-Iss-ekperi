import { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { supabase } from '../lib/supabase';
import { BookOpen, GraduationCap, User } from 'lucide-react';

interface DiplomaLevel {
  id: string;
  name_ar: string;
  name_en: string;
}

interface Subject {
  id: string;
  name_ar: string;
  name_en: string;
}

interface Quiz {
  id: string;
  title_ar: string;
  title_en: string | null;
  diploma_level_id: string | null;
  subject_id: string | null;
}

interface StudentEntryProps {
  onStartQuiz: (data: {
    studentName: string;
    diplomaLevelId: string;
    subjectId: string;
    quizId: string;
  }) => void;
}

export default function StudentEntry({ onStartQuiz }: StudentEntryProps) {
  const { t, isRTL } = useLanguage();
  const [studentName, setStudentName] = useState('');
  const [diplomaLevelId, setDiplomaLevelId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [quizId, setQuizId] = useState('');
  const [diplomaLevels, setDiplomaLevels] = useState<DiplomaLevel[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadDiplomaLevels();
    loadSubjects();
  }, []);

  useEffect(() => {
    if (diplomaLevelId && subjectId) {
      loadQuizzes();
    }
  }, [diplomaLevelId, subjectId]);

  const loadDiplomaLevels = async () => {
    const { data } = await supabase
      .from('diploma_levels')
      .select('*')
      .order('display_order');
    if (data) setDiplomaLevels(data);
  };

  const loadSubjects = async () => {
    const { data } = await supabase
      .from('subjects')
      .select('*')
      .order('display_order');
    if (data) setSubjects(data);
  };

  const loadQuizzes = async () => {
    const { data } = await supabase
      .from('quizzes')
      .select('*')
      .eq('is_active', true)
      .eq('diploma_level_id', diplomaLevelId)
      .eq('subject_id', subjectId);
    if (data) setQuizzes(data);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (studentName && diplomaLevelId && subjectId && quizId) {
      setLoading(true);
      onStartQuiz({ studentName, diplomaLevelId, subjectId, quizId });
    }
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br from-emerald-50 via-white to-amber-50 ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-600 rounded-full mb-4">
              <BookOpen className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-emerald-900 mb-2">
              {t('معاهد الفلاح', 'Alfalah Institutes')}
            </h1>
            <p className="text-xl text-emerald-700">
              {t('للدراسات العربية والإسلامية', 'Arabic & Islamic Studies')}
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8 border-t-4 border-emerald-600">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
              {t('معلومات الطالب', 'Student Information')}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="flex items-center gap-2 text-lg font-semibold text-gray-700 mb-2">
                  <User className="w-5 h-5 text-emerald-600" />
                  {t('الاسم الكامل', 'Full Name')}
                </label>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="w-full px-4 py-3 text-lg border-2 border-gray-300 rounded-lg focus:border-emerald-500 focus:outline-none transition-colors"
                  placeholder={t('أدخل اسمك الكامل', 'Enter your full name')}
                  required
                  dir={isRTL ? 'rtl' : 'ltr'}
                />
              </div>

              <div>
                <label className="flex items-center gap-2 text-lg font-semibold text-gray-700 mb-2">
                  <GraduationCap className="w-5 h-5 text-emerald-600" />
                  {t('المستوى / الدبلوم', 'Diploma Level')}
                </label>
                <select
                  value={diplomaLevelId}
                  onChange={(e) => {
                    setDiplomaLevelId(e.target.value);
                    setQuizId('');
                  }}
                  className="w-full px-4 py-3 text-lg border-2 border-gray-300 rounded-lg focus:border-emerald-500 focus:outline-none transition-colors"
                  required
                  dir={isRTL ? 'rtl' : 'ltr'}
                >
                  <option value="">{t('اختر المستوى', 'Select Level')}</option>
                  {diplomaLevels.map((level) => (
                    <option key={level.id} value={level.id}>
                      {isRTL ? level.name_ar : level.name_en}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="flex items-center gap-2 text-lg font-semibold text-gray-700 mb-2">
                  <BookOpen className="w-5 h-5 text-emerald-600" />
                  {t('المادة', 'Subject')}
                </label>
                <select
                  value={subjectId}
                  onChange={(e) => {
                    setSubjectId(e.target.value);
                    setQuizId('');
                  }}
                  className="w-full px-4 py-3 text-lg border-2 border-gray-300 rounded-lg focus:border-emerald-500 focus:outline-none transition-colors"
                  required
                  dir={isRTL ? 'rtl' : 'ltr'}
                >
                  <option value="">{t('اختر المادة', 'Select Subject')}</option>
                  {subjects.map((subject) => (
                    <option key={subject.id} value={subject.id}>
                      {isRTL ? subject.name_ar : subject.name_en}
                    </option>
                  ))}
                </select>
              </div>

              {diplomaLevelId && subjectId && quizzes.length > 0 && (
                <div>
                  <label className="flex items-center gap-2 text-lg font-semibold text-gray-700 mb-2">
                    <BookOpen className="w-5 h-5 text-emerald-600" />
                    {t('الاختبار', 'Quiz')}
                  </label>
                  <select
                    value={quizId}
                    onChange={(e) => setQuizId(e.target.value)}
                    className="w-full px-4 py-3 text-lg border-2 border-gray-300 rounded-lg focus:border-emerald-500 focus:outline-none transition-colors"
                    required
                    dir={isRTL ? 'rtl' : 'ltr'}
                  >
                    <option value="">{t('اختر الاختبار', 'Select Quiz')}</option>
                    {quizzes.map((quiz) => (
                      <option key={quiz.id} value={quiz.id}>
                        {isRTL ? quiz.title_ar : (quiz.title_en || quiz.title_ar)}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {diplomaLevelId && subjectId && quizzes.length === 0 && (
                <div className="text-center py-4 text-amber-600 bg-amber-50 rounded-lg">
                  {t('لا يوجد اختبارات متاحة حاليًا', 'No quizzes available at the moment')}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !quizId}
                className="w-full py-4 px-6 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white text-xl font-bold rounded-lg hover:from-emerald-700 hover:to-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg"
              >
                {loading ? t('جاري التحميل...', 'Loading...') : t('ابدأ الاختبار', 'Start Quiz')}
              </button>
            </form>
          </div>

          <div className="mt-6 text-center text-sm text-gray-600">
            <p>{t('جميع الحقوق محفوظة © معاهد الفلاح', '© Alfalah Institutes. All rights reserved.')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
