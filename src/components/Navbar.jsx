import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext';
import { Sprout, LogOut, User, Store } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function Navbar() {
    const { profile, signOut } = useAuth();
    const { t } = useTranslation();
    const navigate = useNavigate();

    const handleSignOut = async () => {
        await signOut();
        navigate('/');
    };

    return (
        <nav className="bg-white border-b border-gray-100 shadow-sm sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex items-center">
                        <Link to="/" className="flex items-center gap-2">
                            <Sprout className="h-8 w-8 text-primary" />
                            <span className="text-xl font-bold bg-gradient-to-r from-primary to-green-600 bg-clip-text text-transparent">
                                {t('Digital Santhe')}
                            </span>
                        </Link>
                    </div>

                    <div className="flex items-center gap-4">
                        <Link to="/marketplace" className="text-gray-600 hover:text-primary transition font-medium">
                            {t('Marketplace')}
                        </Link>

                        {profile ? (
                            <div className="flex items-center gap-4 ml-4 pl-4 border-l border-gray-200">
                                <Link
                                    to={profile.role === 'farmer' ? '/farmer/dashboard' : '/buyer/profile'}
                                    className="flex items-center gap-2 text-gray-700 hover:text-primary transition"
                                >
                                    {profile.role === 'farmer' ? <Store className="h-5 w-5" /> : <User className="h-5 w-5" />}
                                    <span className="font-medium">{profile.name}</span>
                                </Link>
                                <button
                                    onClick={handleSignOut}
                                    className="p-2 text-red-500 hover:bg-red-50 rounded-full transition"
                                    title="Sign Out"
                                >
                                    <LogOut className="h-5 w-5" />
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-3 ml-4">
                                <Link
                                    to="/auth"
                                    className="text-primary font-medium hover:text-green-700 transition"
                                >
                                    {t('Sign In')}
                                </Link>
                                <Link
                                    to="/auth"
                                    className="bg-primary hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium shadow-sm transition"
                                >
                                    Sign up
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}
