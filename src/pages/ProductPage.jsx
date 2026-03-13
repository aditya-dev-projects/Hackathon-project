import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Store, User, ShoppingCart, MessageSquare, ArrowLeft, ShieldCheck } from 'lucide-react';
import { useAuth } from '../lib/AuthContext';

export default function ProductPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { profile } = useAuth();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchProduct();
    }, [id]);

    const fetchProduct = async () => {
        try {
            const { data } = await supabase
                .from('products')
                .select(`
          *,
          shop:shops(id, name, farmer:users(name))
        `)
                .eq('id', id)
                .single();

            setProduct(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading product...</div>;
    if (!product) return <div className="p-8 text-center">Product not found.</div>;

    return (
        <div className="min-h-[calc(100vh-64px)] bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-5xl mx-auto">

                <Link to={`/shop/${product.shop.id}`} className="inline-flex items-center text-primary font-medium hover:text-green-700 mb-6 transition">
                    <ArrowLeft className="h-4 w-4 mr-2" /> Back to {product.shop.name}
                </Link>

                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden mt-6">
                    <div className="grid md:grid-cols-2 gap-0">
                        {/* Image Area */}
                        <div className="bg-gray-100 flex items-center justify-center p-8 min-h-[400px] border-b md:border-b-0 md:border-r border-gray-100 relative">
                            {product.image_url ? (
                                <img src={product.image_url} alt={product.name} className="max-w-full max-h-[500px] object-contain drop-shadow-xl hover:scale-105 transition duration-500" />
                            ) : (
                                <div className="text-gray-400 font-medium">No image provided</div>
                            )}
                        </div>

                        {/* Content Area */}
                        <div className="p-8 md:p-10 flex flex-col justify-between">
                            <div>
                                <div className="flex items-center gap-2 text-sm text-gray-500 font-medium mb-3">
                                    <Store className="h-4 w-4 text-accent" /> {product.shop.name}
                                </div>

                                <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-4">{product.name}</h1>
                                <p className="text-gray-600 leading-relaxed mb-6">{product.description || 'Fresh produce straight from the farm.'}</p>

                                <div className="flex items-end gap-3 mb-6 pb-6 border-b border-gray-100">
                                    <p className="text-4xl font-black text-primary">₹{product.price}</p>
                                    <p className="text-sm text-gray-400 font-medium mb-1">per unit</p>
                                </div>

                                <div className="grid grid-cols-2 gap-4 mb-8">
                                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                                        <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-1">Stock</p>
                                        <p className="font-bold text-gray-900">{product.quantity} Units Available</p>
                                    </div>
                                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                                        <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-1">Farmer</p>
                                        <p className="font-bold text-gray-900 flex items-center gap-1"><User className="h-4 w-4 text-gray-400" /> {product.shop.farmer.name}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="flex items-center gap-2 mb-4 text-sm font-medium text-green-700 bg-green-50 px-4 py-2 rounded-lg border border-green-200">
                                    <ShieldCheck className="h-5 w-5" /> 100% Direct Farmer Purchase protected by Digital Santhe
                                </div>

                                {profile?.role === 'buyer' ? (
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        <button
                                            onClick={() => navigate(`/negotiation/${product.id}`)}
                                            className="flex-1 bg-white hover:bg-gray-50 text-gray-900 font-bold py-4 rounded-xl border-2 border-gray-200 hover:border-accent transition flex items-center justify-center gap-2 shadow-sm"
                                        >
                                            <MessageSquare className="h-5 w-5 text-accent" /> Negotiate Price
                                        </button>
                                        <button
                                            onClick={() => navigate(`/checkout/${product.id}`)}
                                            className="flex-1 bg-primary hover:bg-green-700 text-white font-bold py-4 rounded-xl transition shadow-lg shadow-green-200 flex items-center justify-center gap-2"
                                        >
                                            <ShoppingCart className="h-5 w-5" /> Buy Now
                                        </button>
                                    </div>
                                ) : (
                                    <div className="bg-yellow-50 text-yellow-800 p-4 rounded-xl text-center border border-yellow-200 font-medium">
                                        You must be logged in as a Buyer to purchase or negotiate.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
