import { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { BookOpen, Lock, Mail } from 'lucide-react';

interface AdminLoginProps {
  onLoginSuccess: () => void;
}

export default function AdminLogin({ onLoginSuccess }: AdminLoginProps) {
  const { t, isRTL } = useLanguage();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const success = await login(email, password);

    if (success) {
      onLoginSuccess();
    } else {
      setError(t('البريد الإلكتروني أو كلمة المرور غير صحيحة', 'Invalid email or password'));
    }

    setLoading(false);
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br from-emerald-50 via-white to-amber-50 ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-600 rounded-full mb-4">
              <BookOpen className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-emerald-900 mb-2">
              {t('معاهد الفلاح', 'Alfalah Institutes')}
            </h1>
            <p className="text-xl text-emerald-700">
              {t('لوحة تحكم المعلم', 'Teacher Dashboard')}
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8 border-t-4 border-emerald-600">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
              {t('تسجيل الدخول', 'Login')}
            </h2>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border-2 border-red-200 rounded-lg">
                <p className="text-red-600 text-center">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="flex items-center gap-2 text-lg font-semibold text-gray-700 mb-2">
                  <Mail className="w-5 h-5 text-emerald-600" />
                  {t('البريد الإلكتروني', 'Email')}
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 text-lg border-2 border-gray-300 rounded-lg focus:border-emerald-500 focus:outline-none transition-colors"
                  placeholder={t('أدخل بريدك الإلكتروني', 'Enter your email')}
                  required
                  dir="ltr"
                />
              </div>

              <div>
                <label className="flex items-center gap-2 text-lg font-semibold text-gray-700 mb-2">
                  <Lock className="w-5 h-5 text-emerald-600" />
                  {t('كلمة المرور', 'Password')}
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 text-lg border-2 border-gray-300 rounded-lg focus:border-emerald-500 focus:outline-none transition-colors"
                  placeholder={t('أدخل كلمة المرور', 'Enter your password')}
                  required
                  dir="ltr"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 px-6 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white text-xl font-bold rounded-lg hover:from-emerald-700 hover:to-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg"
              >
                {loading ? t('جاري الدخول...', 'Logging in...') : t('دخول', 'Login')}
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
