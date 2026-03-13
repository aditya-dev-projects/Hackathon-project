import { useState, useEffect } from 'react';
import { useAuth } from '../lib/AuthContext';
import { supabase } from '../lib/supabase';
import { Store, Package, IndianRupee, Bell, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function FarmerDashboard() {
    const { profile } = useAuth();
    const [shop, setShop] = useState(null);
    const [offers, setOffers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, [profile.id]);

    const fetchDashboardData = async () => {
        try {
            const { data: shopData } = await supabase
                .from('shops')
                .select('*')
                .eq('farmer_id', profile.id)
                .maybeSingle();

            if (shopData) {
                setShop(shopData);
                // Fetch offers
                const { data: offersData } = await supabase
                    .from('offers')
                    .select(`*, product:products(*), buyer:users(*)`)
                    .eq('shop_id', shopData.id)
                    .order('updated_at', { ascending: false });

                setOffers(offersData || []);

                // Listen for new offers in real-time
                const offerSub = supabase
                    .channel('schema-db-changes')
                    .on('postgres_changes', { event: '*', schema: 'public', table: 'offers', filter: `shop_id=eq.${shopData.id}` }, payload => {
                        fetchDashboardData();
                    })
                    .subscribe();

                return () => supabase.removeChannel(offerSub);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleOfferAction = async (offerId, status, counterPrice = null) => {
        try {
            const updateData = { status, updated_at: new Date() };
            if (counterPrice) updateData.offer_price = counterPrice;

            await supabase.from('offers').update(updateData).eq('id', offerId);

            // Update local state optimistic UI
            setOffers(offers.map(o => o.id === offerId ? { ...o, ...updateData } : o));
        } catch (err) {
            console.error(err);
            alert('Failed to update offer');
        }
    };

    if (loading) return <div className="p-8">Loading dashboard...</div>;

    const pendingOffers = offers.filter(o => o.status === 'pending');
    const pastOffers = offers.filter(o => o.status !== 'pending');

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome back, {profile.name}</h1>
                <p className="text-gray-600">Here's your farm's digital performance at a glance.</p>
            </div>

            {!shop ? (
                <div className="bg-yellow-50 border border-yellow-200 p-6 rounded-2xl flex items-center justify-between">
                    <div>
                        <h3 className="text-lg font-bold text-yellow-900 mb-1">Set up your Digital Shop</h3>
                        <p className="text-yellow-700">You need to create your shop before you can start selling.</p>
                    </div>
                    <Link to="/farmer/shop" className="bg-accent text-yellow-900 font-bold px-6 py-3 rounded-lg hover:bg-yellow-500 transition shadow-sm">
                        Create Shop
                    </Link>
                </div>
            ) : (
                <>
                    <div className="grid md:grid-cols-4 gap-6 mb-10">
                        <Link to="/farmer/shop" className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:border-primary transition group">
                            <Store className="h-8 w-8 text-primary mb-4 group-hover:scale-110 transition" />
                            <h3 className="font-bold text-gray-900">Shop details</h3>
                            <p className="text-sm text-gray-500 mt-1">{shop.is_open ? 'Currently Open' : 'Closed'}</p>
                        </Link>
                        <Link to="/farmer/products" className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:border-primary transition group">
                            <Package className="h-8 w-8 text-primary mb-4 group-hover:scale-110 transition" />
                            <h3 className="font-bold text-gray-900">Products</h3>
                            <p className="text-sm text-gray-500 mt-1">Manage listings</p>
                        </Link>
                        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden">
                            <Bell className="h-8 w-8 text-accent mb-4" />
                            <h3 className="font-bold text-gray-900">Pending Offers</h3>
                            <p className="text-sm text-gray-500 mt-1">{pendingOffers.length} awaiting response</p>
                            {pendingOffers.length > 0 && (
                                <div className="absolute top-6 right-6 h-3 w-3 bg-red-500 rounded-full animate-pulse"></div>
                            )}
                        </div>
                        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                            <IndianRupee className="h-8 w-8 text-green-600 mb-4" />
                            <h3 className="font-bold text-gray-900">Total Sales</h3>
                            <p className="text-sm text-gray-500 mt-1">₹0 today</p>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                                <Bell className="h-5 w-5 text-accent" /> Offer Queue
                            </h2>
                        </div>

                        <div className="p-6">
                            {pendingOffers.length === 0 ? (
                                <div className="text-center py-10 text-gray-500">No pending offers at the moment.</div>
                            ) : (
                                <div className="space-y-4">
                                    {pendingOffers.map(offer => (
                                        <div key={offer.id} className="border border-yellow-100 bg-yellow-50/50 rounded-xl p-5 flex flex-col sm:flex-row justify-between items-center gap-4">

                                            <div className="flex items-center gap-4 w-full sm:w-auto">
                                                <img src={offer.product.image_url || 'https://via.placeholder.com/60'} alt={offer.product.name} className="h-16 w-16 rounded-lg object-cover bg-white" />
                                                <div>
                                                    <h4 className="font-bold text-gray-900">{offer.product.name}</h4>
                                                    <p className="text-sm text-gray-600">Buyer: <span className="font-medium text-gray-900">{offer.buyer.name}</span></p>
                                                    <div className="text-xs text-gray-500 mt-1">Min Acceptable: ₹{offer.product.min_price}</div>
                                                </div>
                                            </div>

                                            <div className="text-center sm:text-right border-y sm:border-y-0 sm:border-l border-yellow-200 py-3 sm:py-0 sm:pl-6 w-full sm:w-auto">
                                                <div className="text-sm text-gray-600 mb-1">Offered Price</div>
                                                <div className={`text-2xl font-bold ${offer.offer_price >= offer.product.min_price ? 'text-green-600' : 'text-orange-500'}`}>
                                                    ₹{offer.offer_price}
                                                </div>
                                            </div>

                                            <div className="flex gap-2 w-full sm:w-auto">
                                                <button onClick={() => handleOfferAction(offer.id, 'accepted')} className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition shadow-sm">
                                                    <CheckCircle className="h-4 w-4" /> Accept
                                                </button>
                                                <button onClick={() => {
                                                    const price = prompt('Enter counter offer price (₹):', offer.product.price);
                                                    if (price) handleOfferAction(offer.id, 'counter', price);
                                                }} className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-800 px-4 py-2 rounded-lg font-medium transition">
                                                    <RefreshCw className="h-4 w-4" /> Counter
                                                </button>
                                                <button onClick={() => handleOfferAction(offer.id, 'rejected')} className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 px-4 py-2 rounded-lg font-medium transition">
                                                    <XCircle className="h-4 w-4" /> Reject
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="mt-8">
                        <h2 className="text-xl font-bold text-gray-900 mb-4 px-2">Past Interactions</h2>
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {pastOffers.slice(0, 6).map(offer => (
                                <div key={offer.id} className="bg-white p-4 justify-between border border-gray-100 rounded-xl shadow-sm flex items-center">
                                    <div>
                                        <h4 className="font-semibold text-gray-900 text-sm truncate w-40">{offer.product.name}</h4>
                                        <p className="text-xs text-gray-500">{offer.buyer.name}</p>
                                    </div>
                                    <div className="text-right">
                                        <span className={`text-xs font-bold uppercase tracking-wider px-2 py-1 rounded-full ${offer.status === 'accepted' ? 'bg-green-100 text-green-700' : offer.status === 'counter' ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'}`}>
                                            {offer.status}
                                        </span>
                                        <p className="font-bold text-gray-900 mt-1 text-sm">₹{offer.offer_price}</p>
                                    </div>
                                </div>
                            ))}
                            {pastOffers.length === 0 && <p className="text-sm text-gray-500 px-2">No past history yet.</p>}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
