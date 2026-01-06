import { useEffect, useState, useRef } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { supabase } from '../lib/supabase';
import { Award, CheckCircle, XCircle, Printer, Home } from 'lucide-react';

interface QuizResultsProps {
  submissionId: string;
  score: number;
  totalMarks: number;
  percentage: number;
  onBackToHome: () => void;
}

interface SubmissionData {
  student_name: string;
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

export default function QuizResults({
  submissionId,
  score,
  totalMarks,
  percentage,
  onBackToHome,
}: QuizResultsProps) {
  const { t, isRTL, language } = useLanguage();
  const [submissionData, setSubmissionData] = useState<SubmissionData | null>(null);
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadSubmissionData();
  }, [submissionId]);

  const loadSubmissionData = async () => {
    const { data } = await supabase
      .from('quiz_submissions')
      .select(`
        student_name,
        submitted_at,
        quizzes!inner(title_ar, title_en),
        diploma_levels!inner(name_ar, name_en),
        subjects!inner(name_ar, name_en)
      `)
      .eq('id', submissionId)
      .single();

    if (data) {
      setSubmissionData({
        student_name: data.student_name,
        submitted_at: data.submitted_at,
        quiz: (data as any).quizzes,
        diploma_level: (data as any).diploma_levels,
        subject: (data as any).subjects,
      });
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const getFeedback = () => {
    if (percentage >= 90) {
      return {
        message: t('ممتاز! أحسنت', 'Excellent! Well done'),
        color: 'text-emerald-600',
        bgColor: 'bg-emerald-50',
        borderColor: 'border-emerald-600',
      };
    } else if (percentage >= 75) {
      return {
        message: t('جيد جدًا', 'Very Good'),
        color: 'text-blue-600',
        bgColor: 'bg-blue-50',
        borderColor: 'border-blue-600',
      };
    } else if (percentage >= 60) {
      return {
        message: t('جيد', 'Good'),
        color: 'text-yellow-600',
        bgColor: 'bg-yellow-50',
        borderColor: 'border-yellow-600',
      };
    } else {
      return {
        message: t('يحتاج إلى تحسين', 'Needs Improvement'),
        color: 'text-orange-600',
        bgColor: 'bg-orange-50',
        borderColor: 'border-orange-600',
      };
    }
  };

  const toArabicNumerals = (num: number): string => {
    const arabicNumerals = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    return num.toString().split('').map(digit =>
      digit === '.' ? '.' : arabicNumerals[parseInt(digit)]
    ).join('');
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    if (language === 'ar') {
      return date.toLocaleDateString('ar-SA', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const feedback = getFeedback();

  if (!submissionData) {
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
      <div className="container mx-auto px-4 py-8 print:py-4">
        <div className="max-w-3xl mx-auto">
          <div ref={printRef} className="bg-white rounded-2xl shadow-xl p-8 border-t-4 border-emerald-600 print:shadow-none print:border-2">
            <div className="text-center mb-8">
              <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full mb-4 ${feedback.bgColor}`}>
                <Award className={`w-12 h-12 ${feedback.color}`} />
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-emerald-900 mb-2">
                {t('نتيجة الاختبار', 'Quiz Results')}
              </h1>
              <div className={`inline-block px-6 py-3 rounded-full ${feedback.bgColor} border-2 ${feedback.borderColor} mt-4`}>
                <p className={`text-2xl font-bold ${feedback.color}`}>{feedback.message}</p>
              </div>
            </div>

            <div className="space-y-6 mb-8">
              <div className="bg-gray-50 rounded-xl p-6 border-2 border-gray-200">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">{t('اسم الطالب', 'Student Name')}</p>
                    <p className="text-lg font-bold text-gray-800">{submissionData.student_name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">{t('التاريخ', 'Date')}</p>
                    <p className="text-lg font-bold text-gray-800">{formatDate(submissionData.submitted_at)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">{t('المستوى', 'Level')}</p>
                    <p className="text-lg font-bold text-gray-800">
                      {isRTL ? submissionData.diploma_level.name_ar : submissionData.diploma_level.name_en}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">{t('المادة', 'Subject')}</p>
                    <p className="text-lg font-bold text-gray-800">
                      {isRTL ? submissionData.subject.name_ar : submissionData.subject.name_en}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl p-8 border-2 border-emerald-200">
                <div className="text-center space-y-6">
                  <div>
                    <p className="text-lg text-emerald-800 mb-2">{t('النتيجة النهائية', 'Final Score')}</p>
                    <p className="text-6xl font-bold text-emerald-600">
                      {language === 'ar'
                        ? `${toArabicNumerals(score)} / ${toArabicNumerals(totalMarks)}`
                        : `${score} / ${totalMarks}`
                      }
                    </p>
                  </div>

                  <div>
                    <p className="text-lg text-emerald-800 mb-2">{t('النسبة المئوية', 'Percentage')}</p>
                    <p className="text-5xl font-bold text-emerald-700">
                      {language === 'ar'
                        ? `٪${toArabicNumerals(Math.round(percentage))}`
                        : `${Math.round(percentage)}%`
                      }
                    </p>
                  </div>

                  <div className="flex items-center justify-center gap-8 pt-4">
                    <div className="text-center">
                      <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
                      <p className="text-sm text-gray-600">{t('صحيح', 'Correct')}</p>
                      <p className="text-2xl font-bold text-green-600">
                        {language === 'ar' ? toArabicNumerals(score) : score}
                      </p>
                    </div>
                    <div className="text-center">
                      <XCircle className="w-8 h-8 text-red-600 mx-auto mb-2" />
                      <p className="text-sm text-gray-600">{t('خطأ', 'Wrong')}</p>
                      <p className="text-2xl font-bold text-red-600">
                        {language === 'ar' ? toArabicNumerals(totalMarks - score) : (totalMarks - score)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="text-center space-y-4 print:hidden">
              <div className="flex items-center justify-center gap-4">
                <button
                  onClick={handlePrint}
                  className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 transition-all transform hover:scale-105 active:scale-95 shadow-lg"
                >
                  <Printer className="w-5 h-5" />
                  {t('طباعة النتيجة', 'Print Results')}
                </button>
                <button
                  onClick={onBackToHome}
                  className="flex items-center gap-2 px-6 py-3 bg-gray-600 text-white rounded-lg font-semibold hover:bg-gray-700 transition-all transform hover:scale-105 active:scale-95 shadow-lg"
                >
                  <Home className="w-5 h-5" />
                  {t('العودة للرئيسية', 'Back to Home')}
                </button>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t-2 border-gray-200 text-center">
              <div className="text-emerald-900 font-bold text-xl mb-1">
                {t('معاهد الفلاح للدراسات العربية والإسلامية', 'Alfalah Institutes for Arabic & Islamic Studies')}
              </div>
              <p className="text-sm text-gray-600">
                {t('جميع الحقوق محفوظة', 'All rights reserved')} © {new Date().getFullYear()}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
