import { useState, useEffect } from 'react';
import { useAuth } from '../lib/AuthContext';
import { supabase } from '../lib/supabase';
import { Link } from 'react-router-dom';
import { MapPin, Search, Store, Navigation } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function MarketplacePage() {
    const { profile } = useAuth();
    const { t } = useTranslation();
    const [shops, setShops] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterMode, setFilterMode] = useState('native'); // native or entire
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        fetchShops();
    }, [filterMode, profile?.pincode]);

    const fetchShops = async () => {
        setLoading(true);
        try {
            let query = supabase
                .from('shops')
                .select(`
          *,
          farmer:users(name),
          products(name, image_url, price)
        `)
                .eq('is_open', true) // Only show open shops as per requirements
                .order('created_at', { ascending: false });

            if (filterMode === 'native' && profile?.pincode) {
                // Native marketplace uses the user's pincode
                // But shops don't have pincode directly, they have 'market_location'. 
                // We will assume market_location contains the pincode, or join with users.pincode
                // Let's filter post-fetch for flexibility or exact match if structured well.
                // For simplicity, we just filter those where visibility is native AND location matches.
                // Or visibility is native (meaning meant for local) vs global.
                query = query.or(`visibility.eq.global,market_location.ilike.%${profile.pincode}%`);
            }

            const { data, error } = await query;
            if (error) throw error;
            setShops(data || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const filteredShops = shops.filter(shop =>
        shop.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        shop.market_location.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="bg-background min-h-[calc(100vh-64px)]">
            {/* Header Area */}
            <div className="bg-primary px-4 py-8 sm:px-6 lg:px-8 text-white relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                <div className="max-w-7xl mx-auto relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div>
                        <h1 className="text-3xl font-extrabold mb-2">Digital Farmers Market</h1>
                        <p className="text-green-100 flex items-center gap-2">
                            <MapPin className="h-4 w-4" />
                            {filterMode === 'native' ? `Browsing Native Market (${profile?.pincode || 'Unknown'})` : 'Browsing Entire State'}
                        </p>
                    </div>
                    <div className="bg-white/10 p-1 rounded-lg backdrop-blur-sm inline-flex">
                        <button
                            onClick={() => setFilterMode('native')}
                            className={`px-4 py-2 rounded-md font-medium transition ${filterMode === 'native' ? 'bg-white text-primary shadow-sm' : 'text-white hover:bg-white/20'}`}
                        >
                            {t('Native Market')}
                        </button>
                        <button
                            onClick={() => setFilterMode('entire')}
                            className={`px-4 py-2 rounded-md font-medium transition ${filterMode === 'entire' ? 'bg-white text-primary shadow-sm' : 'text-white hover:bg-white/20'}`}
                        >
                            {t('Entire Market')}
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Search */}
                <div className="mb-8 relative max-w-xl mx-auto md:mx-0">
                    <input
                        type="text"
                        placeholder={t('Search')}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 rounded-xl border-gray-200 shadow-sm focus:ring-primary focus:border-primary transition"
                    />
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                </div>

                {loading ? (
                    <div className="text-center py-20">
                        <div className="inline-block animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mb-4"></div>
                        <p className="text-gray-500">Scouting the market...</p>
                    </div>
                ) : filteredShops.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
                        <Store className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">{t('No stalls found')}</h3>
                        <p className="text-gray-500 max-w-sm mx-auto">
                            {filterMode === 'native' ? "Try checking the Entire Market to see farms beyond your pincode." : "Looks like it's quiet right now. Come back later!"}
                        </p>
                        {filterMode === 'native' && (
                            <button
                                onClick={() => setFilterMode('entire')}
                                className="mt-6 text-primary font-medium hover:text-green-700"
                            >
                                Browse Entire Market &rarr;
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredShops.map((shop) => (
                            <Link key={shop.id} to={`/shop/${shop.id}`} className="group bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-xl hover:border-primary/30 transition duration-300 flex flex-col">
                                <div className="px-6 border-b border-gray-50 bg-green-50/30">
                                    <div className="py-6 flex justify-between items-start gap-4">
                                        <div>
                                            <h3 className="text-xl font-bold text-gray-900 group-hover:text-primary transition">{shop.name}</h3>
                                            <p className="text-sm text-gray-600 font-medium flex items-center gap-1 mt-1">
                                                Farmer {shop.farmer?.name}
                                            </p>
                                        </div>
                                        <span className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-green-100 text-green-700 whitespace-nowrap">
                                            {t('Open for Business')}
                                        </span>
                                    </div>
                                    <div className="pb-4 text-xs font-semibold text-gray-400 flex items-center gap-1">
                                        <Navigation className="h-3 w-3" /> {shop.market_location}
                                    </div>
                                </div>

                                <div className="p-6 flex-1 flex flex-col justify-between">
                                    <div>
                                        <p className="text-sm font-semibold text-gray-900 mb-3">On the shelfs today:</p>
                                        <div className="flex flex-wrap gap-2">
                                            {shop.products && shop.products.slice(0, 3).map((p, i) => (
                                                <div key={i} className="bg-gray-50 border border-gray-100 px-3 py-1.5 rounded-lg text-sm flex items-center gap-2">
                                                    <span className="text-gray-700">{p.name}</span>
                                                    <span className="text-gray-400 text-xs font-medium">₹{p.price}</span>
                                                </div>
                                            ))}
                                            {shop.products && shop.products.length > 3 && (
                                                <div className="bg-gray-50 border border-gray-100 px-3 py-1.5 rounded-lg text-sm text-gray-500">
                                                    +{shop.products.length - 3} more
                                                </div>
                                            )}
                                            {(!shop.products || shop.products.length === 0) && (
                                                <div className="text-sm text-gray-400 italic">No products listed right now.</div>
                                            )}
                                        </div>
                                    </div>
                                    <div className="mt-6 text-primary font-medium text-sm flex items-center group-hover:underline">
                                        {t('Visit Stall')} <ArrowRightIcon className="ml-1 h-4 w-4" />
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

const ArrowRightIcon = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
);
