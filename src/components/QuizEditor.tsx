import { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { supabase } from '../lib/supabase';
import { Plus, Trash2, Save, ArrowLeft } from 'lucide-react';

interface Question {
  id?: string;
  question_text_ar: string;
  question_text_en: string;
  question_type: 'mcq' | 'short_answer';
  options: string[];
  correct_answer: string;
  marks: number;
  order_number: number;
}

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

interface QuizEditorProps {
  quizId: string | null;
  onClose: () => void;
}

export default function QuizEditor({ quizId, onClose }: QuizEditorProps) {
  const { t, isRTL, language } = useLanguage();
  const [titleAr, setTitleAr] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [descriptionAr, setDescriptionAr] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [diplomaLevelId, setDiplomaLevelId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [timeLimitMinutes, setTimeLimitMinutes] = useState<number | ''>('');
  const [isActive, setIsActive] = useState(true);
  const [randomizeQuestions, setRandomizeQuestions] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [diplomaLevels, setDiplomaLevels] = useState<DiplomaLevel[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadDiplomaLevels();
    loadSubjects();
    if (quizId) {
      loadQuiz();
    }
  }, [quizId]);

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

  const loadQuiz = async () => {
    setLoading(true);
    const { data: quizData } = await supabase
      .from('quizzes')
      .select('*')
      .eq('id', quizId)
      .single();

    if (quizData) {
      setTitleAr(quizData.title_ar);
      setTitleEn(quizData.title_en || '');
      setDescriptionAr(quizData.description_ar || '');
      setDescriptionEn(quizData.description_en || '');
      setDiplomaLevelId(quizData.diploma_level_id || '');
      setSubjectId(quizData.subject_id || '');
      setTimeLimitMinutes(quizData.time_limit_minutes || '');
      setIsActive(quizData.is_active);
      setRandomizeQuestions(quizData.randomize_questions);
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

  const handleAddQuestion = () => {
    setQuestions([
      ...questions,
      {
        question_text_ar: '',
        question_text_en: '',
        question_type: 'mcq',
        options: ['', '', '', ''],
        correct_answer: '',
        marks: 1,
        order_number: questions.length,
      },
    ]);
  };

  const handleRemoveQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const handleQuestionChange = (index: number, field: keyof Question, value: any) => {
    const updated = [...questions];
    updated[index] = { ...updated[index], [field]: value };
    setQuestions(updated);
  };

  const handleOptionChange = (questionIndex: number, optionIndex: number, value: string) => {
    const updated = [...questions];
    const options = [...updated[questionIndex].options];
    options[optionIndex] = value;
    updated[questionIndex] = { ...updated[questionIndex], options };
    setQuestions(updated);
  };

  const handleSave = async () => {
    if (!titleAr || !diplomaLevelId || !subjectId || questions.length === 0) {
      alert(t('يرجى ملء جميع الحقول المطلوبة', 'Please fill all required fields'));
      return;
    }

    setSaving(true);

    const totalMarks = questions.reduce((sum, q) => sum + q.marks, 0);

    const quizData = {
      title_ar: titleAr,
      title_en: titleEn || null,
      description_ar: descriptionAr || null,
      description_en: descriptionEn || null,
      diploma_level_id: diplomaLevelId,
      subject_id: subjectId,
      time_limit_minutes: timeLimitMinutes || null,
      total_marks: totalMarks,
      is_active: isActive,
      randomize_questions: randomizeQuestions,
      updated_at: new Date().toISOString(),
    };

    let finalQuizId = quizId;

    if (quizId) {
      await supabase.from('quizzes').update(quizData).eq('id', quizId);
      await supabase.from('questions').delete().eq('quiz_id', quizId);
    } else {
      const { data: newQuiz } = await supabase
        .from('quizzes')
        .insert(quizData)
        .select()
        .single();
      finalQuizId = newQuiz?.id || null;
    }

    if (finalQuizId) {
      const questionsData = questions.map((q, index) => ({
        quiz_id: finalQuizId,
        question_text_ar: q.question_text_ar,
        question_text_en: q.question_text_en || null,
        question_type: q.question_type,
        options: q.question_type === 'mcq' ? q.options : null,
        correct_answer: q.correct_answer,
        marks: q.marks,
        order_number: index,
      }));

      await supabase.from('questions').insert(questionsData);
    }

    setSaving(false);
    onClose();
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
        <div className="max-w-5xl mx-auto">
          <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 border-t-4 border-emerald-600">
            <div className="flex items-center justify-between mb-6 border-b pb-4">
              <h1 className="text-3xl font-bold text-emerald-900">
                {quizId ? t('تعديل الاختبار', 'Edit Quiz') : t('إنشاء اختبار جديد', 'Create New Quiz')}
              </h1>
              <button
                onClick={onClose}
                className="flex items-center gap-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-all"
              >
                <ArrowLeft className="w-5 h-5" />
                {t('رجوع', 'Back')}
              </button>
            </div>

            <div className="space-y-6 mb-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-lg font-semibold text-gray-700 mb-2">
                    {t('عنوان الاختبار (عربي)', 'Quiz Title (Arabic)')} *
                  </label>
                  <input
                    type="text"
                    value={titleAr}
                    onChange={(e) => setTitleAr(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-emerald-500 focus:outline-none"
                    dir="rtl"
                    required
                  />
                </div>
                <div>
                  <label className="block text-lg font-semibold text-gray-700 mb-2">
                    {t('عنوان الاختبار (إنجليزي)', 'Quiz Title (English)')}
                  </label>
                  <input
                    type="text"
                    value={titleEn}
                    onChange={(e) => setTitleEn(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-emerald-500 focus:outline-none"
                    dir="ltr"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-lg font-semibold text-gray-700 mb-2">
                    {t('المستوى', 'Level')} *
                  </label>
                  <select
                    value={diplomaLevelId}
                    onChange={(e) => setDiplomaLevelId(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-emerald-500 focus:outline-none"
                    required
                  >
                    <option value="">{t('اختر المستوى', 'Select Level')}</option>
                    {diplomaLevels.map((level) => (
                      <option key={level.id} value={level.id}>
                        {language === 'ar' ? level.name_ar : level.name_en}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-lg font-semibold text-gray-700 mb-2">
                    {t('المادة', 'Subject')} *
                  </label>
                  <select
                    value={subjectId}
                    onChange={(e) => setSubjectId(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-emerald-500 focus:outline-none"
                    required
                  >
                    <option value="">{t('اختر المادة', 'Select Subject')}</option>
                    {subjects.map((subject) => (
                      <option key={subject.id} value={subject.id}>
                        {language === 'ar' ? subject.name_ar : subject.name_en}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-lg font-semibold text-gray-700 mb-2">
                    {t('الوقت المحدد (دقائق)', 'Time Limit (minutes)')}
                  </label>
                  <input
                    type="number"
                    value={timeLimitMinutes}
                    onChange={(e) => setTimeLimitMinutes(e.target.value ? parseInt(e.target.value) : '')}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-emerald-500 focus:outline-none"
                    min="1"
                  />
                </div>
                <div className="flex items-center gap-3 pt-8">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="w-5 h-5 text-emerald-600 focus:ring-emerald-500"
                  />
                  <label htmlFor="isActive" className="text-lg font-semibold text-gray-700">
                    {t('نشط', 'Active')}
                  </label>
                </div>
                <div className="flex items-center gap-3 pt-8">
                  <input
                    type="checkbox"
                    id="randomize"
                    checked={randomizeQuestions}
                    onChange={(e) => setRandomizeQuestions(e.target.checked)}
                    className="w-5 h-5 text-emerald-600 focus:ring-emerald-500"
                  />
                  <label htmlFor="randomize" className="text-lg font-semibold text-gray-700">
                    {t('ترتيب عشوائي', 'Randomize')}
                  </label>
                </div>
              </div>
            </div>

            <div className="border-t pt-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-gray-800">
                  {t('الأسئلة', 'Questions')} ({questions.length})
                </h2>
                <button
                  onClick={handleAddQuestion}
                  className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all"
                >
                  <Plus className="w-5 h-5" />
                  {t('إضافة سؤال', 'Add Question')}
                </button>
              </div>

              <div className="space-y-6">
                {questions.map((question, qIndex) => (
                  <div key={qIndex} className="border-2 border-gray-200 rounded-lg p-4 bg-gray-50">
                    <div className="flex items-start justify-between mb-4">
                      <h3 className="text-xl font-bold text-gray-700">
                        {t(`السؤال ${qIndex + 1}`, `Question ${qIndex + 1}`)}
                      </h3>
                      <button
                        onClick={() => handleRemoveQuestion(qIndex)}
                        className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-all"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block font-semibold text-gray-700 mb-2">
                          {t('نص السؤال (عربي)', 'Question Text (Arabic)')}
                        </label>
                        <textarea
                          value={question.question_text_ar}
                          onChange={(e) => handleQuestionChange(qIndex, 'question_text_ar', e.target.value)}
                          className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-emerald-500 focus:outline-none"
                          rows={3}
                          dir="rtl"
                          required
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block font-semibold text-gray-700 mb-2">
                            {t('نوع السؤال', 'Question Type')}
                          </label>
                          <select
                            value={question.question_type}
                            onChange={(e) => handleQuestionChange(qIndex, 'question_type', e.target.value)}
                            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-emerald-500 focus:outline-none"
                          >
                            <option value="mcq">{t('اختيار من متعدد', 'Multiple Choice')}</option>
                            <option value="short_answer">{t('إجابة قصيرة', 'Short Answer')}</option>
                          </select>
                        </div>
                        <div>
                          <label className="block font-semibold text-gray-700 mb-2">
                            {t('الدرجة', 'Marks')}
                          </label>
                          <input
                            type="number"
                            value={question.marks}
                            onChange={(e) => handleQuestionChange(qIndex, 'marks', parseInt(e.target.value) || 1)}
                            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-emerald-500 focus:outline-none"
                            min="1"
                            required
                          />
                        </div>
                      </div>

                      {question.question_type === 'mcq' && (
                        <div>
                          <label className="block font-semibold text-gray-700 mb-2">
                            {t('الخيارات', 'Options')}
                          </label>
                          <div className="space-y-2">
                            {question.options.map((option, oIndex) => (
                              <input
                                key={oIndex}
                                type="text"
                                value={option}
                                onChange={(e) => handleOptionChange(qIndex, oIndex, e.target.value)}
                                className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-500 focus:outline-none"
                                placeholder={`${t('الخيار', 'Option')} ${oIndex + 1}`}
                                dir={isRTL ? 'rtl' : 'ltr'}
                                required
                              />
                            ))}
                          </div>
                        </div>
                      )}

                      <div>
                        <label className="block font-semibold text-gray-700 mb-2">
                          {t('الإجابة الصحيحة', 'Correct Answer')}
                        </label>
                        {question.question_type === 'mcq' ? (
                          <select
                            value={question.correct_answer}
                            onChange={(e) => handleQuestionChange(qIndex, 'correct_answer', e.target.value)}
                            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-emerald-500 focus:outline-none"
                            required
                          >
                            <option value="">{t('اختر الإجابة الصحيحة', 'Select Correct Answer')}</option>
                            {question.options.filter(o => o).map((option, oIndex) => (
                              <option key={oIndex} value={option}>
                                {option}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="text"
                            value={question.correct_answer}
                            onChange={(e) => handleQuestionChange(qIndex, 'correct_answer', e.target.value)}
                            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-emerald-500 focus:outline-none"
                            dir={isRTL ? 'rtl' : 'ltr'}
                            required
                          />
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 flex items-center justify-center gap-4">
              <button
                onClick={onClose}
                className="px-8 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-all"
              >
                {t('إلغاء', 'Cancel')}
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-lg font-bold hover:from-emerald-700 hover:to-emerald-800 disabled:opacity-50 transition-all transform hover:scale-105 active:scale-95 shadow-lg"
              >
                <Save className="w-5 h-5" />
                {saving ? t('جاري الحفظ...', 'Saving...') : t('حفظ الاختبار', 'Save Quiz')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
