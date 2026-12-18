import { useState } from 'react';
import {
  Sparkles,
  User,
  Lock,
  Mail,
  ArrowRight,
  Eye,
  EyeOff,
  CheckCircle2,
  Circle,
  ShieldCheck,
  Wand2,
  ArrowLeft,
  MapPin,
  KeyRound,
  X,
} from 'lucide-react';
import { api, saveUserSession } from '../api';
import PetalOverlay from './PetalOverlay';
import BrandLogo from './BrandLogo';

const PASSWORD_RULES = [
  { id: 'length', label: 'At least 8 characters', test: (p) => p.length >= 8 },
  { id: 'upper', label: '1 uppercase letter (A-Z)', test: (p) => /[A-Z]/.test(p) },
  { id: 'lower', label: '1 lowercase letter (a-z)', test: (p) => /[a-z]/.test(p) },
  { id: 'digit', label: '1 number (0-9)', test: (p) => /[0-9]/.test(p) },
  { id: 'special', label: '1 special character (!@#$%)', test: (p) => /[^A-Za-z0-9]/.test(p) },
];

function generateStrongPassword() {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const special = '@#$%&*!';
  const all = upper + lower + digits + special;
  const pick = (str) => str[Math.floor(Math.random() * str.length)];
  const chars = [
    pick(upper),
    pick(upper),
    pick(lower),
    pick(lower),
    pick(digits),
    pick(digits),
    pick(special),
    pick(special),
    pick(all),
    pick(all),
  ];
  for (let i = chars.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

export default function AuthGate({ onAuthenticated, onClose, initialStep = 'identify' }) {
  // step: 'identify' | 'login' | 'signup' | 'reset'
  const [step, setStep] = useState(initialStep);
  const [knownName, setKnownName] = useState('');
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [defaultAddress, setDefaultAddress] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const ruleResults = PASSWORD_RULES.map((rule) => ({
    ...rule,
    passed: rule.test(password),
  }));
  const passedCount = ruleResults.filter((r) => r.passed).length;
  const isStrongPassword = passedCount === PASSWORD_RULES.length;

  const strengthLabel =
    passedCount <= 1 ? 'Weak' : passedCount <= 3 ? 'Fair' : passedCount === 4 ? 'Good' : 'Strong';
  const strengthBarColor =
    passedCount <= 1
      ? 'bg-red-500'
      : passedCount <= 3
        ? 'bg-amber-500'
        : passedCount === 4
          ? 'bg-blue-500'
          : 'bg-emerald-500';

  const switchMode = (nextStep, infoMsg = '') => {
    setStep(nextStep);
    setError('');
    setNotice(infoMsg);
    setPassword('');
    setShowPassword(false);
  };

  const handleCheckAccount = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (!contact.trim() || contact.trim().length < 5) {
      setError('Please enter a valid phone number or email.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.checkCustomer(contact.trim());
      if (res.exists) {
        setKnownName(res.name || '');
        switchMode(
          'login',
          `Welcome back${res.name ? `, ${res.name}` : ''}! You are already registered — please login.`
        );
      } else {
        setKnownName('');
        switchMode(
          'signup',
          'You are a new customer — please complete Sign Up first with a strong password.'
        );
      }
    } catch (err) {
      setError(err.message || 'Unable to verify customer account right now.');
    } finally {
      setLoading(false);
    }
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (step === 'signup') {
      if (name.trim().length < 2) {
        setError('Please enter your full name.');
        return;
      }
      if (!contact.trim() || contact.trim().length < 5) {
        setError('Please enter a valid phone number or email.');
        return;
      }
      if (!isStrongPassword) {
        setError('Please create a strong password meeting all 5 requirements below.');
        return;
      }

      setLoading(true);
      try {
        const res = await api.signup({
          name: name.trim(),
          contact: contact.trim(),
          password,
          default_address: defaultAddress.trim(),
        });
        const session = {
          type: 'member',
          customer_code: res.customer.customer_code,
          name: res.customer.name,
          contact: res.customer.contact,
          default_address: res.customer.default_address || '',
        };
        saveUserSession(session, rememberMe);
        onAuthenticated(session);
      } catch (err) {
        if (err.code === 'ACCOUNT_EXISTS') {
          switchMode(
            'login',
            'You are already a registered customer. Please enter your password to Login.'
          );
          return;
        }
        setError(err.message || 'Could not create account.');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (step === 'reset') {
      if (!contact.trim() || contact.trim().length < 5) {
        setError('Please enter your registered phone number or email.');
        return;
      }
      if (!isStrongPassword) {
        setError('Please choose a new strong password meeting all 5 requirements below.');
        return;
      }

      setLoading(true);
      try {
        const res = await api.resetPassword({
          contact: contact.trim(),
          newPassword: password,
        });
        const session = {
          type: 'member',
          customer_code: res.customer.customer_code,
          name: res.customer.name,
          contact: res.customer.contact,
          default_address: res.customer.default_address || '',
        };
        saveUserSession(session, rememberMe);
        onAuthenticated(session);
      } catch (err) {
        setError(err.message || 'Unable to reset password.');
      } finally {
        setLoading(false);
      }
      return;
    }

    // Login flow
    if (!contact.trim() || contact.trim().length < 5) {
      setError('Please enter your phone number or email.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.login({
        contact: contact.trim(),
        password,
      });
      const session = {
        type: 'member',
        customer_code: res.customer.customer_code,
        name: res.customer.name,
        contact: res.customer.contact,
        default_address: res.customer.default_address || '',
      };
      saveUserSession(session, rememberMe);
      onAuthenticated(session);
    } catch (err) {
      if (err.code === 'ACCOUNT_NOT_FOUND') {
        switchMode(
          'signup',
          'No account found for this phone/email. New customers must Sign Up first.'
        );
        return;
      }
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestPassword = () => {
    const generated = generateStrongPassword();
    setPassword(generated);
    setShowPassword(true);
    setError('');
  };

  const handleGuest = () => {
    if (onClose) {
      onClose();
      return;
    }
    const guest = { type: 'guest', name: 'Guest' };
    saveUserSession(guest, true);
    onAuthenticated(guest);
  };

  const isPasswordRuleStep = step === 'signup' || step === 'reset';

  return (
    <div
      className={
        onClose
          ? 'fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4'
          : 'min-h-screen flex items-center justify-center px-4 py-8 relative overflow-hidden'
      }
    >
      {!onClose && <PetalOverlay />}

      <div
        data-lenis-prevent
        className="w-full max-w-md max-h-[92dvh] overflow-y-auto bg-white rounded-3xl border border-rose-200/80 shadow-2xl p-6 sm:p-8 relative z-20"
      >
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close login modal"
            className="absolute top-4 right-4 p-2 rounded-full bg-rose-50 hover:bg-rose-100 text-[#2D0A14] transition"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* Brand Header */}
        <div className="mb-5">
          <BrandLogo layout="stacked" size="lg" subtitle="Lucknow Fresh Flowers & Events" />
        </div>

        {/* Mode Pills */}
        <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-rose-50 border border-rose-100 mb-5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => switchMode('identify')}
            className={`py-2 rounded-xl transition-all ${
              step === 'identify'
                ? 'bg-gradient-to-r from-rose-600 to-red-600 text-white shadow-sm'
                : 'text-[#2D0A14]/75 hover:text-rose-700'
            }`}
          >
            Continue
          </button>
          <button
            type="button"
            onClick={() => switchMode('login')}
            className={`py-2 rounded-xl transition-all ${
              step === 'login' || step === 'reset'
                ? 'bg-gradient-to-r from-rose-600 to-red-600 text-white shadow-sm'
                : 'text-[#2D0A14]/75 hover:text-rose-700'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => switchMode('signup')}
            className={`py-2 rounded-xl transition-all ${
              step === 'signup'
                ? 'bg-gradient-to-r from-rose-600 to-red-600 text-white shadow-sm'
                : 'text-[#2D0A14]/75 hover:text-rose-700'
            }`}
          >
            Sign Up
          </button>
        </div>

        {notice && (
          <div className="mb-4 text-xs font-medium text-rose-800 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{notice}</span>
          </div>
        )}

        {step === 'identify' ? (
          <form onSubmit={handleCheckAccount} className="space-y-4">
            <div className="text-center space-y-1">
              <h2 className="text-base font-bold text-[#2D0A14]">
                Welcome! New or Returning Customer?
              </h2>
              <p className="text-xs text-gray-500">
                Enter your phone number or email — returning customers will login cleanly, and new
                customers sign up in seconds.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2D0A14] mb-1">
                Phone Number or Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-rose-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="e.g. 9876543210 or you@example.com"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-rose-200 text-sm text-[#2D0A14] focus:outline-none focus:border-rose-500 bg-rose-50/30"
                  autoFocus
                />
              </div>
            </div>

            {error && (
              <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <span>{loading ? 'Checking account...' : 'Continue'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        ) : (
          <form onSubmit={handleAuthSubmit} className="space-y-3.5">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => switchMode(step === 'reset' ? 'login' : 'identify')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                {step === 'reset' ? 'Back to login' : 'Change contact'}
              </button>
              <span className="text-[11px] font-bold uppercase tracking-wider text-rose-500">
                {step === 'signup'
                  ? 'New Customer Sign Up'
                  : step === 'reset'
                    ? 'Reset Password'
                    : 'Customer Login'}
              </span>
            </div>

            {step === 'login' && knownName && (
              <p className="text-xs font-semibold text-[#2D0A14]">
                Signing in as <span className="text-rose-600">{knownName}</span>
              </p>
            )}

            {step === 'signup' && (
              <div>
                <label className="block text-xs font-semibold text-[#2D0A14] mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-rose-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-rose-200 text-sm text-[#2D0A14] focus:outline-none focus:border-rose-500 bg-rose-50/30"
                    autoFocus
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#2D0A14] mb-1">
                Phone Number or Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-rose-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="e.g. 9876543210 or you@example.com"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-rose-200 text-sm text-[#2D0A14] focus:outline-none focus:border-rose-500 bg-rose-50/30"
                />
              </div>
            </div>

            {step === 'signup' && (
              <div>
                <label className="block text-xs font-semibold text-[#2D0A14] mb-1">
                  Saved Lucknow Address <span className="text-gray-400 font-normal">(optional, auto-fills checkout)</span>
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-rose-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={defaultAddress}
                    onChange={(e) => setDefaultAddress(e.target.value)}
                    placeholder="e.g. 4/120 Vibhav Khand, Gomti Nagar"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-rose-200 text-sm text-[#2D0A14] focus:outline-none focus:border-rose-500 bg-rose-50/30"
                  />
                </div>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-[#2D0A14]">
                  {step === 'reset' ? 'New Strong Password' : 'Password'}
                </label>
                {isPasswordRuleStep ? (
                  <button
                    type="button"
                    onClick={handleSuggestPassword}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 hover:text-rose-700"
                  >
                    <Wand2 className="w-3 h-3" />
                    Suggest Strong Password
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      switchMode('reset', 'Enter your registered phone/email and set a new strong password.')
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 hover:text-rose-700"
                  >
                    <KeyRound className="w-3 h-3" />
                    Forgot Password?
                  </button>
                )}
              </div>

              <div className="relative">
                <Lock className="w-4 h-4 text-rose-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    step === 'signup'
                      ? 'Create a strong password'
                      : step === 'reset'
                        ? 'Enter new strong password'
                        : 'Enter your password'
                  }
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-rose-200 text-sm text-[#2D0A14] focus:outline-none focus:border-rose-500 bg-rose-50/30"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-rose-400 hover:text-rose-600"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {isPasswordRuleStep && (
              <div className="rounded-xl bg-rose-50/70 border border-rose-100 p-3 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-semibold">
                  <span className="text-gray-600">Password Strength</span>
                  <span
                    className={
                      isStrongPassword ? 'text-emerald-600 font-bold' : 'text-rose-700 font-bold'
                    }
                  >
                    {password ? strengthLabel : 'Required'} ({passedCount}/{PASSWORD_RULES.length})
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-rose-100 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${strengthBarColor}`}
                    style={{ width: `${(passedCount / PASSWORD_RULES.length) * 100}%` }}
                  />
                </div>
                <ul className="grid grid-cols-1 gap-1 pt-0.5">
                  {ruleResults.map((rule) => (
                    <li
                      key={rule.id}
                      className={`flex items-center gap-1.5 text-[11px] ${
                        rule.passed ? 'text-emerald-700 font-medium' : 'text-gray-500'
                      }`}
                    >
                      {rule.passed ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      ) : (
                        <Circle className="w-3.5 h-3.5 text-rose-300 shrink-0" />
                      )}
                      <span>{rule.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer select-none pt-0.5">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-rose-300 text-rose-600 focus:ring-rose-500"
              />
              <span>Remember me & auto-fill my checkout details</span>
            </label>

            {error && (
              <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || (isPasswordRuleStep && !isStrongPassword)}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-55 disabled:cursor-not-allowed"
            >
              <span>
                {loading
                  ? step === 'login'
                    ? 'Logging in...'
                    : step === 'reset'
                      ? 'Updating password...'
                      : 'Creating account...'
                  : step === 'login'
                    ? 'Login to PhoolVatika'
                    : step === 'reset'
                      ? 'Reset Password & Sign In'
                      : 'Sign Up & Enter Store'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        <div className="my-4 flex items-center gap-3">
          <div className="h-px flex-1 bg-rose-100" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-rose-400">
            or
          </span>
          <div className="h-px flex-1 bg-rose-100" />
        </div>

        <button
          type="button"
          onClick={handleGuest}
          className="w-full py-2.5 rounded-xl border border-rose-200 bg-rose-50/60 hover:bg-rose-100/70 text-[#2D0A14] font-semibold text-sm transition-all flex items-center justify-center gap-2"
        >
          <Sparkles className="w-4 h-4 text-rose-500" />
          <span>{onClose ? 'Continue Exploring as Guest' : 'Explore as Guest'}</span>
        </button>
      </div>
    </div>
  );
}
