import { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { supabase } from '../lib/supabase';
import { Download, ArrowLeft, BarChart3 } from 'lucide-react';
import Papa from 'papaparse';

interface Submission {
  id: string;
  student_name: string;
  score: number;
  total_marks: number;
  percentage: number;
  submitted_at: string;
  quiz: {
    title_ar: string;
    title_en: string | null;
  };
  diploma_level: {
    name_ar: string;
    name_en: string;
  };
  subject: {
    name_ar: string;
    name_en: string;
  };
}

interface ResultsViewerProps {
  onBack: () => void;
}

export default function ResultsViewer({ onBack }: ResultsViewerProps) {
  const { t, isRTL, language } = useLanguage();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterQuiz, setFilterQuiz] = useState('');
  const [quizzes, setQuizzes] = useState<Array<{ id: string; title_ar: string; title_en: string | null }>>([]);

  useEffect(() => {
    loadSubmissions();
    loadQuizzes();
  }, []);

  const loadSubmissions = async () => {
    const { data } = await supabase
      .from('quiz_submissions')
      .select(`
        *,
        quizzes!inner(title_ar, title_en),
        diploma_levels!inner(name_ar, name_en),
        subjects!inner(name_ar, name_en)
      `)
      .order('submitted_at', { ascending: false });

    if (data) {
      setSubmissions(data);
    }
    setLoading(false);
  };

  const loadQuizzes = async () => {
    const { data } = await supabase
      .from('quizzes')
      .select('id, title_ar, title_en')
      .eq('is_active', true);

    if (data) {
      setQuizzes(data);
    }
  };

  const exportToCSV = () => {
    const exportData = submissions
      .filter(s => !filterQuiz || s.quiz.title_ar === filterQuiz)
      .map(s => ({
        [t('اسم الطالب', 'Student Name')]: s.student_name,
        [t('الاختبار', 'Quiz')]: language === 'ar' ? s.quiz.title_ar : (s.quiz.title_en || s.quiz.title_ar),
        [t('المستوى', 'Level')]: language === 'ar' ? s.diploma_level.name_ar : s.diploma_level.name_en,
        [t('المادة', 'Subject')]: language === 'ar' ? s.subject.name_ar : s.subject.name_en,
        [t('الدرجة', 'Score')]: `${s.score}/${s.total_marks}`,
        [t('النسبة المئوية', 'Percentage')]: `${s.percentage}%`,
        [t('التاريخ', 'Date')]: new Date(s.submitted_at).toLocaleDateString(language === 'ar' ? 'ar-SA' : 'en-US'),
      }));

    const csv = Papa.unparse(exportData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `results_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const filteredSubmissions = filterQuiz
    ? submissions.filter(s => s.quiz.title_ar === filterQuiz)
    : submissions;

  const stats = {
    total: filteredSubmissions.length,
    avgScore: filteredSubmissions.length > 0
      ? (filteredSubmissions.reduce((sum, s) => sum + s.percentage, 0) / filteredSubmissions.length).toFixed(1)
      : 0,
    passed: filteredSubmissions.filter(s => s.percentage >= 60).length,
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-amber-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-xl text-gray-600">{t('جاري التحميل...', 'Loading...')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br from-emerald-50 via-white to-amber-50 ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 border-t-4 border-emerald-600">
            <div className="flex items-center justify-between mb-6 border-b pb-4">
              <h1 className="text-3xl font-bold text-emerald-900 flex items-center gap-3">
                <BarChart3 className="w-8 h-8" />
                {t('النتائج والتقارير', 'Results & Reports')}
              </h1>
              <button
                onClick={onBack}
                className="flex items-center gap-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-all"
              >
                <ArrowLeft className="w-5 h-5" />
                {t('رجوع', 'Back')}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6 border-l-4 border-blue-600">
                <p className="text-sm text-blue-700 font-semibold">{t('عدد الاختبارات', 'Total Tests')}</p>
                <p className="text-3xl font-bold text-blue-600">{stats.total}</p>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6 border-l-4 border-green-600">
                <p className="text-sm text-green-700 font-semibold">{t('الناجحون', 'Passed')}</p>
                <p className="text-3xl font-bold text-green-600">{stats.passed}</p>
              </div>
              <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-lg p-6 border-l-4 border-emerald-600">
                <p className="text-sm text-emerald-700 font-semibold">{t('متوسط النسبة', 'Average Score')}</p>
                <p className="text-3xl font-bold text-emerald-600">{stats.avgScore}%</p>
              </div>
            </div>

            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <select
                value={filterQuiz}
                onChange={(e) => setFilterQuiz(e.target.value)}
                className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-emerald-500 focus:outline-none"
              >
                <option value="">{t('جميع الاختبارات', 'All Quizzes')}</option>
                {quizzes.map((quiz) => (
                  <option key={quiz.id} value={quiz.title_ar}>
                    {language === 'ar' ? quiz.title_ar : (quiz.title_en || quiz.title_ar)}
                  </option>
                ))}
              </select>
              <button
                onClick={exportToCSV}
                className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all font-semibold"
              >
                <Download className="w-5 h-5" />
                {t('تصدير CSV', 'Export CSV')}
              </button>
            </div>

            {filteredSubmissions.length === 0 ? (
              <div className="text-center py-12">
                <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-xl text-gray-600">{t('لا توجد نتائج بعد', 'No results yet')}</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-emerald-50 border-b-2 border-emerald-200">
                      <th className="px-4 py-3 text-right font-bold text-emerald-900">{t('اسم الطالب', 'Student Name')}</th>
                      <th className="px-4 py-3 text-right font-bold text-emerald-900">{t('الاختبار', 'Quiz')}</th>
                      <th className="px-4 py-3 text-right font-bold text-emerald-900">{t('المستوى', 'Level')}</th>
                      <th className="px-4 py-3 text-right font-bold text-emerald-900">{t('المادة', 'Subject')}</th>
                      <th className="px-4 py-3 text-right font-bold text-emerald-900">{t('الدرجة', 'Score')}</th>
                      <th className="px-4 py-3 text-right font-bold text-emerald-900">{t('النسبة', 'Percentage')}</th>
                      <th className="px-4 py-3 text-right font-bold text-emerald-900">{t('التاريخ', 'Date')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSubmissions.map((submission) => (
                      <tr key={submission.id} className="border-b hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3">{submission.student_name}</td>
                        <td className="px-4 py-3">
                          {language === 'ar' ? submission.quiz.title_ar : (submission.quiz.title_en || submission.quiz.title_ar)}
                        </td>
                        <td className="px-4 py-3">
                          {language === 'ar' ? submission.diploma_level.name_ar : submission.diploma_level.name_en}
                        </td>
                        <td className="px-4 py-3">
                          {language === 'ar' ? submission.subject.name_ar : submission.subject.name_en}
                        </td>
                        <td className="px-4 py-3 font-bold text-emerald-600">
                          {submission.score}/{submission.total_marks}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-3 py-1 rounded-full font-bold ${
                            submission.percentage >= 90
                              ? 'bg-green-100 text-green-700'
                              : submission.percentage >= 75
                              ? 'bg-blue-100 text-blue-700'
                              : submission.percentage >= 60
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-red-100 text-red-700'
                          }`}>
                            {Math.round(submission.percentage)}%
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {new Date(submission.submitted_at).toLocaleDateString(
                            language === 'ar' ? 'ar-SA' : 'en-US',
                            { year: 'numeric', month: 'short', day: 'numeric' }
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
