import { useState } from 'react';
import { useAuth } from '../lib/AuthContext';
import { useNavigate, Navigate } from 'react-router-dom';
import { Store, User } from 'lucide-react';

export default function AuthPage() {
    const [isLogin, setIsLogin] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const { signIn, signUp, profile } = useAuth();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: '',
        password: '',
        name: '',
        role: 'buyer',
        address: '',
        location: '',
        pincode: ''
    });

    // Redirect if already logged in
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
                // Navigation handled by the auto-redirect above once profile loads
            } else {
                await signUp(formData.email.trim(), formData.password, {
                    name: formData.name.trim(),
                    role: formData.role,
                    address: formData.address.trim(),
                    location: formData.location.trim(),
                    pincode: formData.pincode.trim()
                });
                // Success info
                alert('Signup successful! Please you can now log in.');
                setIsLogin(true);
            }
        } catch (err) {
            setError(err.message || 'An error occurred during authentication.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <h2 className="mt-6 text-center text-3xl font-extrabold text-primary">
                    {isLogin ? 'Sign in to your account' : 'Join Digital Santhe'}
                </h2>
                <p className="mt-2 text-center text-sm text-secondary">
                    {isLogin ? 'Or ' : 'Already have an account? '}
                    <button
                        type="button"
                        onClick={() => setIsLogin(!isLogin)}
                        className="font-medium text-accent hover:text-yellow-600 transition"
                    >
                        {isLogin ? 'create a new account' : 'sign in instead'}
                    </button>
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white py-8 px-4 shadow-xl sm:rounded-lg sm:px-10 border border-gray-100">
                    <form className="space-y-6" onSubmit={handleSubmit}>
                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md text-sm">
                                {error}
                            </div>
                        )}

                        {!isLogin && (
                            <>
                                {/* Role Selection */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">I am a...</label>
                                    <div className="grid grid-cols-2 gap-4">
                                        <button
                                            type="button"
                                            onClick={() => setFormData(prev => ({ ...prev, role: 'buyer' }))}
                                            className={`flex flex-col items-center justify-center p-4 border rounded-xl transition ${formData.role === 'buyer'
                                                ? 'border-primary bg-green-50 text-primary'
                                                : 'border-gray-200 text-gray-500 hover:border-primary hover:bg-green-50'
                                                }`}
                                        >
                                            <User className="h-8 w-8 mb-2" />
                                            <span className="font-semibold">Buyer</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setFormData(prev => ({ ...prev, role: 'farmer' }))}
                                            className={`flex flex-col items-center justify-center p-4 border rounded-xl transition ${formData.role === 'farmer'
                                                ? 'border-accent bg-yellow-50 text-yellow-700'
                                                : 'border-gray-200 text-gray-500 hover:border-accent hover:bg-yellow-50'
                                                }`}
                                        >
                                            <Store className="h-8 w-8 mb-2" />
                                            <span className="font-semibold">Farmer</span>
                                        </button>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Full Name</label>
                                    <div className="mt-1">
                                        <input name="name" type="text" required={!isLogin} value={formData.name} onChange={handleChange} className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" />
                                    </div>
                                </div>
                            </>
                        )}

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Email address</label>
                            <div className="mt-1">
                                <input name="email" type="email" required value={formData.email} onChange={handleChange} className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Password</label>
                            <div className="mt-1">
                                <input name="password" type="password" minLength="6" required value={formData.password} onChange={handleChange} className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" placeholder="Minimum 6 characters" />
                            </div>
                        </div>

                        {!isLogin && (
                            <>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Address line</label>
                                    <div className="mt-1">
                                        <input name="address" type="text" required={!isLogin} value={formData.address} onChange={handleChange} className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">City / Location</label>
                                        <div className="mt-1">
                                            <input name="location" type="text" required={!isLogin} value={formData.location} onChange={handleChange} className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Pincode</label>
                                        <div className="mt-1">
                                            <input name="pincode" type="text" required={!isLogin} value={formData.pincode} onChange={handleChange} className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" />
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}

                        <div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 transition"
                            >
                                {loading ? 'Processing...' : (isLogin ? 'Sign in' : 'Create account')}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
