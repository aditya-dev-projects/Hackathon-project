import { useState } from 'react';
import { useAuth } from '../lib/AuthContext';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import { Store, User, Eye, EyeOff, Sprout, ArrowRight, ShieldCheck, Zap, Leaf, Phone, CheckCircle2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function AuthPage() {
    const [isLogin, setIsLogin] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [showPassword, setShowPassword] = useState(false);
    const [showOtp, setShowOtp] = useState(false); // New state for OTP UI
    const [otpCode, setOtpCode] = useState(''); // New state for OTP value
    const { signIn, signUp, profile } = useAuth();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: '',
        password: '',
        phone: '', // Added phone field
        name: '',
        role: 'buyer',
        address: '',
        location: '',
        pincode: ''
    });

    if (profile) {
        return <Navigate to={profile.role === 'farmer' ? '/farmer/dashboard' : '/marketplace'} />;
    }

    const handleChange = (e) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            if (isLogin) {
                const { error } = await signIn(formData.email, formData.password);
                if (error) throw error;
            } else {
                // CLEAN PHONE NUMBER: Remove spaces or dashes and ensure it starts with +
                const cleanPhone = formData.phone.trim().replace(/\s+/g, '');
                
                if (!cleanPhone.startsWith('+')) {
                    throw new Error("Phone number must start with + and country code (e.g., +91)");
                }

                // 1. Sign up with email/password
                const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
                    email: formData.email.trim(),
                    password: formData.password,
                    options: {
                        data: {
                            name: formData.name.trim(),
                            role: formData.role,
                            address: formData.address.trim(),
                            location: formData.location.trim(),
                            pincode: formData.pincode.trim(),
                            phone: cleanPhone
                        }
                    }
                });
                
                if (signUpError) throw signUpError;

                // 2. Trigger Phone OTP via Supabase (Twilio integration)
                const { error: otpError } = await supabase.auth.signInWithOtp({
                    phone: cleanPhone,
                });

                if (otpError) throw otpError;

                // 3. Switch to OTP UI
                setShowOtp(true);
            }
        } catch (err) {
            setError(err.message || 'An error occurred during authentication.');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const cleanPhone = formData.phone.trim().replace(/\s+/g, '');
            const { error } = await supabase.auth.verifyOtp({
                phone: cleanPhone,
                token: otpCode.trim(),
                type: 'sms'
            });

            if (error) throw error;

            // Head to landing page or dashboard directly after verification
            navigate('/');
        } catch (err) {
            setError(err.message || 'Invalid OTP. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-[#f8fafc] relative overflow-hidden font-sans">

            {/* Left Storytelling Panel - Hidden on Mobile */}
            <div className="hidden lg:flex w-[45%] xl:w-[50%] relative flex-col justify-between p-12 overflow-hidden bg-green-950 text-white">
                <div className="absolute inset-0 z-0">
                    <img
                        src="https://images.unsplash.com/photo-1595856453083-9b418cd0f321?q=80&w=2070&auto=format&fit=crop"
                        alt="Local farming"
                        className="w-full h-full object-cover opacity-50 mix-blend-overlay"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-green-950 via-green-900/80 to-transparent"></div>
                    <div className="absolute inset-0 bg-green-900/30"></div>
                </div>

                <div className="relative z-10">
                    <Link to="/" className="flex items-center gap-2 group w-max">
                        <div className="bg-white/10 p-2 rounded-xl backdrop-blur-md group-hover:bg-white/20 transition">
                            <Sprout className="h-8 w-8 text-green-400" />
                        </div>
                        <span className="text-2xl font-bold tracking-tight text-white">Digital Santhe</span>
                    </Link>
                </div>

                <div className="relative z-10 max-w-lg mt-20 xl:mt-32 flex-1">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-800/50 border border-green-700/50 backdrop-blur-sm text-green-300 text-sm font-medium mb-6">
                        <Leaf className="h-4 w-4" /> Eco-friendly commerce
                    </div>
                    <h1 className="text-4xl xl:text-5xl font-extrabold mb-6 leading-[1.15] tracking-tight">
                        {isLogin ? "Welcome back to the future of farming." : "Empower farmers. Deliver freshness."}
                    </h1>
                    <p className="text-lg text-green-100/80 mb-10 max-w-md leading-relaxed">
                        {isLogin
                            ? "Log in to manage your local marketplace, negotiate with precision, and grow your agricultural business securely."
                            : "Join our hyperlocal digital farmers market. Connect directly, negotiate fairly, and eliminate the middlemen."}
                    </p>

                    <div className="grid grid-cols-2 gap-6 pb-12">
                        <div>
                            <div className="h-10 w-10 rounded-full bg-green-800/40 flex items-center justify-center mb-3">
                                <Zap className="h-5 w-5 text-green-400" />
                            </div>
                            <h4 className="font-semibold text-white mb-1">Real-time Trading</h4>
                            <p className="text-sm text-green-200/60 leading-relaxed">Live offer queue and instant negotiation capabilities.</p>
                        </div>
                        <div>
                            <div className="h-10 w-10 rounded-full bg-green-800/40 flex items-center justify-center mb-3">
                                <ShieldCheck className="h-5 w-5 text-green-400" />
                            </div>
                            <h4 className="font-semibold text-white mb-1">Verified Locality</h4>
                            <p className="text-sm text-green-200/60 leading-relaxed">Connect securely with verified local buyers and sellers.</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Authentication Panel */}
            <div className="w-full lg:w-[55%] xl:w-[50%] flex items-center justify-center p-6 sm:p-12 relative overflow-hidden">
                
                <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-primary/20 rounded-full mix-blend-multiply filter blur-[80px] opacity-70 animate-pulse"></div>
                <div className="absolute top-[20%] right-[-10%] w-[400px] h-[400px] bg-emerald-300/20 rounded-full mix-blend-multiply filter blur-[80px] opacity-70 animate-pulse" style={{ animationDelay: '2s' }}></div>
                <div className="absolute bottom-[-10%] left-[20%] w-[600px] h-[600px] bg-yellow-400/10 rounded-full mix-blend-multiply filter blur-[100px] opacity-70 animate-pulse" style={{ animationDelay: '4s' }}></div>

                <div className="relative z-10 w-full max-w-[440px]">

                    <div className="lg:hidden flex flex-col items-center mb-8">
                        <div className="bg-white p-3 rounded-2xl shadow-sm mb-3">
                            <Sprout className="h-10 w-10 text-primary" />
                        </div>
                        <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Digital Santhe</h2>
                    </div>

                    <div className="backdrop-blur-xl bg-white/60 border border-white/80 shadow-[0_8px_32px_rgba(0,0,0,0.06)] rounded-[2rem] p-8 sm:p-10 transition-all duration-500 overflow-hidden relative">
                        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-primary via-emerald-400 to-green-300"></div>

                        <div className="text-center mb-8 mt-2">
                            <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight mb-2">
                                {showOtp ? 'Verify OTP' : (isLogin ? 'Sign in' : 'Create an account')}
                            </h3>
                            <p className="text-sm text-gray-500 font-medium">
                                {showOtp ? `Enter code sent to ${formData.phone}` : (isLogin ? 'Enter your details to proceed.' : 'Start your digital farming journey today.')}
                            </p>
                        </div>

                        {showOtp ? (
                            /* OTP ENTRY FORM */
                            <form className="space-y-6" onSubmit={handleVerifyOtp}>
                                {error && <div className="bg-red-50/80 text-red-600 px-4 py-3 rounded-xl text-sm font-medium animate-in fade-in zoom-in-95">{error}</div>}
                                
                                <div className="bg-primary/5 p-4 rounded-xl flex items-center gap-3 border border-primary/20">
                                    <ShieldCheck className="h-6 w-6 text-primary" />
                                    <p className="text-xs text-gray-600 font-medium italic">We've sent a 6-digit code to your mobile for verification.</p>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">6-Digit Code</label>
                                    <input 
                                        type="text" 
                                        required 
                                        maxLength="6" 
                                        value={otpCode} 
                                        onChange={(e) => setOtpCode(e.target.value)} 
                                        className="appearance-none block w-full px-4 py-4 bg-white/70 border border-white/60 rounded-xl shadow-sm placeholder-gray-400 text-center text-2xl tracking-[0.5em] font-bold focus:outline-none focus:ring-2 focus:ring-primary" 
                                        placeholder="000000" 
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl shadow-md text-sm font-bold text-white bg-primary hover:bg-green-700 transition-all"
                                >
                                    {loading ? 'Verifying...' : 'Verify & Continue'}
                                    {!loading && <CheckCircle2 className="h-4 w-4" />}
                                </button>
                            </form>
                        ) : (
                            /* ORIGINAL AUTH FORM */
                            <form className="space-y-5" onSubmit={handleSubmit}>
                                {error && (
                                    <div className="bg-red-50/80 backdrop-blur-sm border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm font-medium animate-in fade-in zoom-in-95 duration-200">
                                        {error}
                                    </div>
                                )}

                                {!isLogin && (
                                    <div className="animate-in slide-in-from-bottom-2 fade-in duration-300">
                                        <label className="block text-[13px] font-bold text-gray-700 uppercase tracking-widest mb-3">I am a</label>
                                        <div className="grid grid-cols-2 gap-3">
                                            <button
                                                type="button"
                                                onClick={() => setFormData(prev => ({ ...prev, role: 'buyer' }))}
                                                className={`relative flex flex-col items-center justify-center p-4 border-2 rounded-2xl transition-all duration-200 ${formData.role === 'buyer'
                                                    ? 'border-primary bg-primary/5 text-primary shadow-sm scale-[1.02]'
                                                    : 'border-white/60 bg-white/40 text-gray-500 hover:border-primary/40 hover:bg-white/60'
                                                    }`}
                                            >
                                                <User className="h-6 w-6 mb-2" strokeWidth={formData.role === 'buyer' ? 2.5 : 2} />
                                                <span className="font-bold text-sm">Buyer</span>
                                                {formData.role === 'buyer' && <div className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-primary rounded-full border-2 border-white"></div>}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setFormData(prev => ({ ...prev, role: 'farmer' }))}
                                                className={`relative flex flex-col items-center justify-center p-4 border-2 rounded-2xl transition-all duration-200 ${formData.role === 'farmer'
                                                    ? 'border-yellow-500 bg-yellow-50 text-yellow-700 shadow-sm scale-[1.02]'
                                                    : 'border-white/60 bg-white/40 text-gray-500 hover:border-yellow-400/40 hover:bg-white/60'
                                                    }`}
                                            >
                                                <Store className="h-6 w-6 mb-2" strokeWidth={formData.role === 'farmer' ? 2.5 : 2} />
                                                <span className="font-bold text-sm">Farmer</span>
                                                {formData.role === 'farmer' && <div className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-yellow-500 rounded-full border-2 border-white"></div>}
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {!isLogin && (
                                    <div className="animate-in slide-in-from-bottom-3 fade-in duration-400">
                                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name</label>
                                        <input name="name" type="text" required={!isLogin} value={formData.name} onChange={handleChange} className="appearance-none block w-full px-4 py-3 bg-white/70 border border-white/60 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent focus:bg-white transition-all sm:text-sm" placeholder="John Doe" />
                                    </div>
                                )}

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email address</label>
                                    <input name="email" type="email" required value={formData.email} onChange={handleChange} className="appearance-none block w-full px-4 py-3 bg-white/70 border border-white/60 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent focus:bg-white transition-all sm:text-sm" placeholder="you@example.com" />
                                </div>

                                {!isLogin && (
                                    <div className="animate-in slide-in-from-bottom-3 fade-in duration-400">
                                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone Number (with +91)</label>
                                        <div className="relative">
                                            <Phone className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-400 h-12 w-10" />
                                            <input name="phone" type="tel" required={!isLogin} value={formData.phone} onChange={handleChange} className="appearance-none block w-full pl-11 px-4 py-3 bg-white/70 border border-white/60 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all sm:text-sm" placeholder="+91 9876543210" />
                                        </div>
                                    </div>
                                )}

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
                                    <div className="relative">
                                        <input name="password" type={showPassword ? "text" : "password"} minLength="6" required value={formData.password} onChange={handleChange} className="appearance-none block w-full px-4 py-3 pr-12 bg-white/70 border border-white/60 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent focus:bg-white transition-all sm:text-sm" placeholder="Minimum 6 characters" />
                                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-primary transition-colors focus:outline-none">
                                            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                                        </button>
                                    </div>
                                </div>

                                {!isLogin && (
                                    <div className="space-y-5 animate-in slide-in-from-bottom-4 fade-in duration-500">
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Address Line</label>
                                            <input name="address" type="text" required={!isLogin} value={formData.address} onChange={handleChange} className="appearance-none block w-full px-4 py-3 bg-white/70 border border-white/60 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent focus:bg-white transition-all sm:text-sm" placeholder="Street or village name" />
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Location</label>
                                                <input name="location" type="text" required={!isLogin} value={formData.location} onChange={handleChange} className="appearance-none block w-full px-4 py-3 bg-white/70 border border-white/60 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent focus:bg-white transition-all sm:text-sm" placeholder="City or District" />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Pincode</label>
                                                <input name="pincode" type="text" required={!isLogin} value={formData.pincode} onChange={handleChange} className="appearance-none block w-full px-4 py-3 bg-white/70 border border-white/60 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent focus:bg-white transition-all sm:text-sm" placeholder="e.g. 560001" />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div className="pt-2">
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="group w-full flex items-center justify-center gap-2 py-3.5 px-4 border border-transparent rounded-xl shadow-md text-sm font-bold text-white bg-primary hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-70 disabled:cursor-not-allowed transition-all"
                                    >
                                        {loading ? 'Processing...' : (isLogin ? 'Sign in to account' : 'Create my account')}
                                        {!loading && <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>

                    <div className="mt-8 text-center bg-white/40 backdrop-blur-sm rounded-full py-3 px-6 border border-white/50 w-max mx-auto shadow-sm">
                        <span className="text-sm font-medium text-gray-600">
                            {isLogin ? "Don't have an account?" : "Already part of the market?"}
                        </span>
                        <button
                            type="button"
                            onClick={() => { setIsLogin(!isLogin); setShowOtp(false); }}
                            className="ml-2 font-bold text-primary hover:text-green-800 transition"
                        >
                            {isLogin ? 'Join us today' : 'Sign in instead'}
                        </button>
                    </div>

                </div>
            </div>
        </div>
    );
}