import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Store, Star, MapPin, Search } from 'lucide-react';

export default function ShopPage() {
    const { id } = useParams();
    const [shop, setShop] = useState(null);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchShopDetails();
    }, [id]);

    const fetchShopDetails = async () => {
        try {
            const { data: shopData } = await supabase
                .from('shops')
                .select(`*, farmer:users(name)`)
                .eq('id', id)
                .single();

            setShop(shopData);

            if (shopData) {
                const { data: productsData } = await supabase
                    .from('products')
                    .select('*')
                    .eq('shop_id', id)
                    .gt('quantity', 0);

                setProducts(productsData || []);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Approaching stall...</div>;
    if (!shop) return <div className="p-8 text-center">Shop not found.</div>;

    return (
        <div className="min-h-[calc(100vh-64px)] bg-gray-50">
            {/* Shop Header Cover */}
            <div className="h-48 md:h-64 bg-secondary w-full relative overflow-hidden">
                <div className="absolute inset-0 bg-black/20"></div>
                <div className="absolute -bottom-6 left-0 right-0 h-16 bg-gradient-to-t from-gray-50 to-transparent"></div>
            </div>

            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative -mt-16 sm:-mt-24 mb-12">
                <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-lg border border-gray-100 flex flex-col md:flex-row gap-8 items-center md:items-start text-center md:text-left">
                    <div className="h-24 w-24 sm:h-32 sm:w-32 bg-primary rounded-2xl flex items-center justify-center text-white shadow-inner flex-shrink-0 border-4 border-white">
                        <Store className="h-12 w-12 sm:h-16 sm:w-16" />
                    </div>

                    <div className="flex-1">
                        <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4 mb-2">
                            <div>
                                <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-1">{shop.name}</h1>
                                <p className="text-lg text-gray-500">Proprietor: <span className="font-semibold text-gray-700">{shop.farmer?.name}</span></p>
                            </div>
                            <div className="inline-flex items-center justify-center gap-1 bg-yellow-50 text-yellow-700 px-3 py-1.5 rounded-lg border border-yellow-200 font-bold">
                                <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" /> 4.9 <span className="text-yellow-600/60 font-medium text-xs ml-1">(120 verified)</span>
                            </div>
                        </div>

                        <p className="text-gray-600 max-w-2xl mt-4 leading-relaxed">{shop.description || 'Welcome to our digital market stall. Everything is fresh, grown locally, and brought straight to you.'}</p>

                        <div className="mt-6 pt-6 border-t border-gray-100 flex flex-wrap gap-4 text-sm font-medium text-gray-500">
                            <span className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {shop.market_location}</span>
                            <span className="flex items-center gap-1 text-green-600"><span className="h-2 w-2 rounded-full bg-green-500 mr-1"></span> {shop.is_open ? 'Currently Accepting Orders' : 'Closed'}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
                <div className="flex justify-between items-end mb-8">
                    <h2 className="text-2xl font-bold text-gray-900 border-l-4 border-accent pl-3">Fresh Produce</h2>
                </div>

                {products.length === 0 ? (
                    <div className="bg-white p-12 text-center rounded-2xl border border-gray-100">
                        <p className="text-gray-500">The shelves are empty right now. Check back later!</p>
                    </div>
                ) : (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {products.map(product => (
                            <div key={product.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-lg transition group">
                                <div className="h-48 bg-gray-100 relative overflow-hidden">
                                    <img src={product.image_url || 'https://via.placeholder.com/300?text=Fresh+Produce'} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                                    <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-md text-white px-2 py-1 rounded text-xs font-bold">
                                        {product.quantity} in stock
                                    </div>
                                </div>
                                <div className="p-5">
                                    <h3 className="font-bold text-lg text-gray-900 mb-1">{product.name}</h3>
                                    <div className="flex justify-between items-center mt-3">
                                        <p className="text-xl font-black text-primary">₹{product.price}</p>
                                    </div>
                                    <div className="mt-5 grid grid-cols-2 gap-2">
                                        <Link to={`/product/${product.id}`} className="block text-center bg-gray-50 hover:bg-gray-100 text-gray-800 font-medium py-2 rounded-lg transition text-sm">
                                            Details
                                        </Link>
                                        <Link to={`/negotiation/${product.id}`} className="block text-center bg-primary hover:bg-green-700 text-white font-medium py-2 rounded-lg transition text-sm shadow-sm">
                                            Negotiate
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
