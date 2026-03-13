import { useState, useEffect } from 'react';
import { useAuth } from '../lib/AuthContext';
import { supabase } from '../lib/supabase';
import { User, Package, MessageSquare, IndianRupee, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function BuyerProfilePage() {
    const { profile } = useAuth();
    const [orders, setOrders] = useState([]);
    const [negotiations, setNegotiations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('orders'); // 'orders' or 'negotiations'

    useEffect(() => {
        fetchProfileData();
    }, [profile.id]);

    const fetchProfileData = async () => {
        try {
            const [ordersRes, negRes] = await Promise.all([
                supabase
                    .from('orders')
                    .select('*, product:products(name, image_url), shop:shops(name, market_location)')
                    .eq('buyer_id', profile.id)
                    .order('created_at', { ascending: false }),

                supabase
                    .from('offers')
                    .select('*, product:products(name, image_url), shop:shops(name)')
                    .eq('buyer_id', profile.id)
                    .order('updated_at', { ascending: false })
            ]);

            if (ordersRes.data) setOrders(ordersRes.data);
            if (negRes.data) setNegotiations(negRes.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading your profile...</div>;

    return (
        <div className="bg-gray-50 min-h-[calc(100vh-64px)] py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-5xl mx-auto">

                {/* Profile Card */}
                <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 flex flex-col md:flex-row items-center md:items-start gap-6 mb-8">
                    <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center text-primary border-4 border-green-50 shadow-inner">
                        <User className="h-10 w-10" />
                    </div>
                    <div className="flex-1 text-center md:text-left">
                        <h1 className="text-3xl font-extrabold text-gray-900 mb-2">{profile.name}</h1>
                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-sm font-medium text-gray-600">
                            <span className="bg-gray-100 px-3 py-1 rounded-full">{profile.email}</span>
                            <span className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {profile.location} ({profile.pincode})</span>
                        </div>
                    </div>
                    <div className="flex gap-4">
                        <div className="text-center">
                            <div className="text-2xl font-black text-primary">{orders.length}</div>
                            <div className="text-xs text-gray-500 uppercase font-bold">Total Orders</div>
                        </div>
                        <div className="w-px bg-gray-200"></div>
                        <div className="text-center">
                            <div className="text-2xl font-black text-accent">{negotiations.length}</div>
                            <div className="text-xs text-gray-500 uppercase font-bold">Negotiations</div>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-gray-200 mb-8">
                    <button
                        onClick={() => setActiveTab('orders')}
                        className={`pb-4 px-6 font-bold flex items-center gap-2 transition-colors ${activeTab === 'orders' ? 'border-b-4 border-primary text-primary' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        <Package className="h-5 w-5" /> Order History
                    </button>
                    <button
                        onClick={() => setActiveTab('negotiations')}
                        className={`pb-4 px-6 font-bold flex items-center gap-2 transition-colors ${activeTab === 'negotiations' ? 'border-b-4 border-accent text-accent' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        <MessageSquare className="h-5 w-5" /> Active Negotiations
                    </button>
                </div>

                {/* Main Content Areas */}
                <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">

                    {activeTab === 'orders' && (
                        <div>
                            <h2 className="text-xl font-bold text-gray-900 mb-6">Recent Purchases</h2>
                            {orders.length === 0 ? (
                                <div className="text-center py-12 text-gray-500">
                                    <Package className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                                    <p>You haven't bought anything from the digital market yet.</p>
                                    <Link to="/marketplace" className="text-primary font-bold mt-2 block hover:underline">Start Browsing</Link>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {orders.map(order => (
                                        <div key={order.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-5 rounded-2xl border border-gray-100 bg-gray-50 hover:bg-white hover:border-green-200 transition">
                                            <div className="flex items-center gap-4 w-full sm:w-auto mb-4 sm:mb-0">
                                                <img src={order.product.image_url || 'https://via.placeholder.com/60'} className="h-16 w-16 object-cover rounded-xl border border-gray-200" alt={order.product.name} />
                                                <div>
                                                    <h4 className="font-bold text-gray-900 text-lg">{order.product.name} <span className="text-sm font-medium text-gray-500 ml-2">x {order.quantity}</span></h4>
                                                    <p className="text-sm text-gray-500 font-medium">Sold by: {order.shop.name}</p>
                                                    <p className="text-xs text-green-600 mt-1 flex items-center gap-1 font-bold">
                                                        <span className="w-2 h-2 rounded-full bg-green-500"></span> Status: Completed
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="text-left sm:text-right w-full sm:w-auto border-t sm:border-0 border-gray-200 pt-3 sm:pt-0">
                                                <div className="text-sm text-gray-500 mb-1">Total Paid</div>
                                                <div className="text-2xl font-black text-primary">₹{order.final_price * order.quantity}</div>
                                                <div className="text-xs text-gray-400 capitalize mt-1">Via {order.payment_method.replace(/_/g, ' ')}</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'negotiations' && (
                        <div>
                            <h2 className="text-xl font-bold text-gray-900 mb-6">Negotiation Tracker</h2>
                            {negotiations.length === 0 ? (
                                <div className="text-center py-12 text-gray-500">
                                    <MessageSquare className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                                    <p>No active or past negotiations found.</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {negotiations.map(neg => (
                                        <Link to={`/negotiation/${neg.product_id}`} key={neg.id} className="block w-full">
                                            <div className="flex flex-col sm:flex-row items-center justify-between p-5 rounded-2xl border border-gray-100 hover:border-accent hover:shadow-sm transition bg-white group">
                                                <div className="flex items-center gap-4 w-full sm:w-auto">
                                                    <img src={neg.product.image_url || 'https://via.placeholder.com/60'} className="h-14 w-14 object-cover rounded-xl" alt={neg.product.name} />
                                                    <div>
                                                        <h4 className="font-bold text-gray-900 group-hover:text-accent transition">{neg.product.name}</h4>
                                                        <p className="text-sm text-gray-500">{neg.shop.name}</p>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-6 mt-4 sm:mt-0 w-full sm:w-auto justify-between sm:justify-end">
                                                    <div className="text-right">
                                                        <div className="text-xs text-gray-500 font-semibold uppercase">Latest Offer</div>
                                                        <div className="text-lg font-bold text-gray-900">₹{neg.offer_price}</div>
                                                    </div>

                                                    <div className={`px-4 py-2 rounded-lg font-bold text-sm text-center min-w-[100px] shadow-sm
                            ${neg.status === 'accepted' ? 'bg-green-100 text-green-700' :
                                                            neg.status === 'rejected' ? 'bg-red-100 text-red-700' :
                                                                neg.status === 'counter' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-800'}
                          `}>
                                                        {neg.status.toUpperCase()}
                                                    </div>
                                                </div>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
}
