import { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { supabase } from '../lib/supabase';
import { Clock, CheckCircle } from 'lucide-react';

interface Question {
  id: string;
  question_text_ar: string;
  question_text_en: string | null;
  question_type: 'mcq' | 'short_answer';
  options: string[] | null;
  correct_answer: string;
  marks: number;
  order_number: number;
}

interface QuizTakingProps {
  quizId: string;
  studentName: string;
  diplomaLevelId: string;
  subjectId: string;
  onSubmit: (submissionId: string, score: number, totalMarks: number, percentage: number) => void;
}

export default function QuizTaking({
  quizId,
  studentName,
  diplomaLevelId,
  subjectId,
  onSubmit,
}: QuizTakingProps) {
  const { t, isRTL, language } = useLanguage();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [startTime] = useState(Date.now());
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [quizTitle, setQuizTitle] = useState('');

  useEffect(() => {
    loadQuiz();
  }, [quizId]);

  const loadQuiz = async () => {
    const { data: quizData } = await supabase
      .from('quizzes')
      .select('title_ar, title_en')
      .eq('id', quizId)
      .single();

    if (quizData) {
      setQuizTitle(isRTL ? quizData.title_ar : (quizData.title_en || quizData.title_ar));
    }

    const { data: questionsData } = await supabase
      .from('questions')
      .select('*')
      .eq('quiz_id', quizId)
      .order('order_number');

    if (questionsData) {
      setQuestions(questionsData);
    }
    setLoading(false);
  };

  const handleAnswerChange = (questionId: string, answer: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: answer,
    }));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    const timeTaken = Math.round((Date.now() - startTime) / 60000);

    let score = 0;
    let totalMarks = 0;

    const submissionAnswers = questions.map((question) => {
      const studentAnswer = answers[question.id] || '';
      const isCorrect = studentAnswer.trim().toLowerCase() === question.correct_answer.trim().toLowerCase();
      const marksEarned = isCorrect ? question.marks : 0;

      score += marksEarned;
      totalMarks += question.marks;

      return {
        question_id: question.id,
        student_answer: studentAnswer,
        correct_answer: question.correct_answer,
        is_correct: isCorrect,
        marks_earned: marksEarned,
        marks_possible: question.marks,
      };
    });

    const percentage = totalMarks > 0 ? (score / totalMarks) * 100 : 0;

    const { data: submissionData, error } = await supabase
      .from('quiz_submissions')
      .insert({
        quiz_id: quizId,
        student_name: studentName,
        diploma_level_id: diplomaLevelId,
        subject_id: subjectId,
        score,
        total_marks: totalMarks,
        percentage,
        answers: answers,
        time_taken_minutes: timeTaken,
      })
      .select()
      .single();

    if (submissionData && !error) {
      await supabase
        .from('submission_answers')
        .insert(
          submissionAnswers.map((ans) => ({
            submission_id: submissionData.id,
            ...ans,
          }))
        );

      onSubmit(submissionData.id, score, totalMarks, percentage);
    }
  };

  const toArabicNumerals = (num: number): string => {
    const arabicNumerals = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    return num.toString().split('').map(digit => arabicNumerals[parseInt(digit)]).join('');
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

  const question = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;

  return (
    <div className={`min-h-screen bg-gradient-to-br from-emerald-50 via-white to-amber-50 ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 border-t-4 border-emerald-600">
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <h1 className="text-2xl md:text-3xl font-bold text-emerald-900">{quizTitle}</h1>
                <div className="flex items-center gap-2 text-gray-600">
                  <Clock className="w-5 h-5" />
                  <span className="font-semibold">
                    {language === 'ar'
                      ? `${toArabicNumerals(currentQuestion + 1)} / ${toArabicNumerals(questions.length)}`
                      : `${currentQuestion + 1} / ${questions.length}`
                    }
                  </span>
                </div>
              </div>

              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-emerald-500 to-emerald-600 h-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>

            <div className="mb-8">
              <div className="bg-emerald-50 rounded-xl p-6 mb-6 border-r-4 border-emerald-600">
                <p className="text-xl md:text-2xl font-semibold text-gray-800 leading-relaxed">
                  {language === 'ar'
                    ? `${toArabicNumerals(currentQuestion + 1)}. ${question.question_text_ar}`
                    : `${currentQuestion + 1}. ${question.question_text_en || question.question_text_ar}`
                  }
                </p>
                <div className="mt-3 text-sm text-emerald-700 font-semibold">
                  {t(`الدرجة: ${question.marks}`, `Marks: ${question.marks}`)}
                </div>
              </div>

              {question.question_type === 'mcq' && question.options ? (
                <div className="space-y-3">
                  {question.options.map((option, index) => (
                    <label
                      key={index}
                      className={`flex items-start gap-3 p-4 border-2 rounded-lg cursor-pointer transition-all ${
                        answers[question.id] === option
                          ? 'border-emerald-600 bg-emerald-50'
                          : 'border-gray-300 hover:border-emerald-400 hover:bg-gray-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`question-${question.id}`}
                        value={option}
                        checked={answers[question.id] === option}
                        onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                        className="mt-1 w-5 h-5 text-emerald-600 focus:ring-emerald-500"
                      />
                      <span className="text-lg flex-1">{option}</span>
                    </label>
                  ))}
                </div>
              ) : (
                <textarea
                  value={answers[question.id] || ''}
                  onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                  className="w-full px-4 py-3 text-lg border-2 border-gray-300 rounded-lg focus:border-emerald-500 focus:outline-none transition-colors min-h-32"
                  placeholder={t('اكتب إجابتك هنا...', 'Write your answer here...')}
                  dir={isRTL ? 'rtl' : 'ltr'}
                />
              )}
            </div>

            <div className="flex items-center justify-between gap-4">
              <button
                onClick={() => setCurrentQuestion((prev) => prev - 1)}
                disabled={currentQuestion === 0}
                className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {t('السابق', 'Previous')}
              </button>

              {currentQuestion === questions.length - 1 ? (
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-lg font-bold hover:from-emerald-700 hover:to-emerald-800 disabled:opacity-50 transition-all transform hover:scale-105 active:scale-95 shadow-lg"
                >
                  <CheckCircle className="w-5 h-5" />
                  {submitting ? t('جاري الإرسال...', 'Submitting...') : t('إرسال الإجابات', 'Submit Answers')}
                </button>
              ) : (
                <button
                  onClick={() => setCurrentQuestion((prev) => prev + 1)}
                  className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-lg font-semibold hover:from-emerald-700 hover:to-emerald-800 transition-all"
                >
                  {t('التالي', 'Next')}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
