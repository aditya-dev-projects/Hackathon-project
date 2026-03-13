import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/AuthContext';
import { MessageSquare, IndianRupee, Handshake, CheckCircle } from 'lucide-react';

export default function NegotiationPage() {
    const { id } = useParams(); // productId
    const { profile } = useAuth();
    const navigate = useNavigate();

    const [product, setProduct] = useState(null);
    const [offer, setOffer] = useState(null);
    const [offerPrice, setOfferPrice] = useState('');
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        fetchData();
    }, [id, profile.id]);

    const fetchData = async () => {
        try {
            // Fetch product details
            const { data: pData } = await supabase
                .from('products')
                .select(`*, shop:shops(id, name, farmer:users(name))`)
                .eq('id', id)
                .single();

            setProduct(pData);

            // Check if there is an existing pending offer for this buyer/product
            const { data: oData } = await supabase
                .from('offers')
                .select('*')
                .eq('product_id', id)
                .eq('buyer_id', profile.id)
                .order('created_at', { ascending: false })
                .limit(1);

            if (oData && oData.length > 0) {
                setOffer(oData[0]);
            }

            // Real-time subscription to current offer
            const offerSub = supabase
                .channel(`offer-${id}-${profile.id}`)
                .on('postgres_changes', { event: '*', schema: 'public', table: 'offers', filter: `product_id=eq.${id}` }, payload => {
                    if (payload.new.buyer_id === profile.id) {
                        setOffer(payload.new);
                    }
                })
                .subscribe();

            return () => supabase.removeChannel(offerSub);

        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleMakeOffer = async (e) => {
        e.preventDefault();
        const parsedPrice = parseFloat(offerPrice);

        // Frontend validation: hidden rule check
        // Wait, requirement: "Minimum price must not be visible to buyers. Buyer cannot offer below this value."
        // We enforce this rule in the UI without revealing the exact price unless they guess too low.
        if (parsedPrice < product.min_price) {
            alert("The farmer has set a hard limit higher than your offer. Please offer a fairer price.");
            return;
        }

        setProcessing(true);
        try {
            if (offer && offer.status !== 'accepted') {
                // Update existing offer flow (Countering)
                await supabase
                    .from('offers')
                    .update({ offer_price: parsedPrice, status: 'pending', updated_at: new Date() })
                    .eq('id', offer.id);
            } else {
                // New offer
                await supabase
                    .from('offers')
                    .insert([{
                        product_id: id,
                        buyer_id: profile.id,
                        shop_id: product.shop.id,
                        offer_price: parsedPrice,
                        status: 'pending'
                    }]);
            }
            setOfferPrice('');
            fetchData(); // Reload to get the new row
        } catch (err) {
            console.error(err);
            alert('Error submitting offer');
        } finally {
            setProcessing(false);
        }
    };

    const proceedToCheckout = () => {
        // Passes the offer ID or just goes to checkout since checkout pulls accepted offers
        navigate(`/checkout/${product.id}?offer=${offer.id}`);
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Connecting to farmer...</div>;

    return (
        <div className="min-h-[calc(100vh-64px)] bg-gray-50 py-12 px-4 flex items-center justify-center">
            <div className="max-w-xl w-full bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">

                {/* Header */}
                <div className="bg-primary p-6 text-white text-center border-b-4 border-accent">
                    <Handshake className="h-12 w-12 mx-auto mb-3 text-accent" />
                    <h1 className="text-2xl font-bold">Live Negotiation</h1>
                    <p className="text-green-100 font-medium">with {product.shop.farmer.name} • {product.shop.name}</p>
                </div>

                <div className="p-8">
                    <div className="flex items-center gap-4 mb-8 bg-gray-50 p-4 rounded-xl border border-gray-100">
                        <img src={product.image_url || 'https://via.placeholder.com/60'} alt={product.name} className="h-16 w-16 object-cover rounded-lg bg-white shadow-sm" />
                        <div>
                            <h3 className="font-bold text-gray-900">{product.name}</h3>
                            <p className="text-sm text-gray-500">Listed Price: <span className="font-bold text-gray-900 line-through decoration-red-500">₹{product.price}</span></p>
                        </div>
                    </div>

                    {!offer || offer.status === 'rejected' ? (
                        <form onSubmit={handleMakeOffer} className="space-y-6">
                            {offer && offer.status === 'rejected' && (
                                <div className="p-4 bg-red-50 text-red-700 rounded-xl border border-red-200 font-medium text-center">
                                    Your previous offer was rejected. Try a different amount.
                                </div>
                            )}
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Your Offer Price (₹)</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <IndianRupee className="h-5 w-5 text-gray-400" />
                                    </div>
                                    <input
                                        type="number"
                                        required
                                        min="1"
                                        step="0.01"
                                        value={offerPrice}
                                        onChange={e => setOfferPrice(e.target.value)}
                                        className="block w-full pl-11 pr-4 py-4 text-xl border-2 border-gray-200 rounded-xl focus:ring-0 focus:border-accent outline-none font-bold text-gray-900 transition"
                                        placeholder="Enter fair price..."
                                    />
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full bg-accent hover:bg-yellow-500 text-yellow-900 font-bold py-4 rounded-xl shadow-[0_4px_0_0_#ca8a04] hover:shadow-[0_2px_0_0_#ca8a04] hover:translate-y-[2px] transition"
                            >
                                {processing ? 'Sending...' : 'Send Offer to Farmer'}
                            </button>
                        </form>
                    ) : offer.status === 'pending' ? (
                        <div className="text-center py-8 space-y-4">
                            <div className="inline-block animate-pulse p-4 rounded-full bg-yellow-50 text-accent mb-4">
                                <MessageSquare className="h-10 w-10" />
                            </div>
                            <h2 className="text-xl font-bold text-gray-900">Offer Sent!</h2>
                            <p className="text-gray-600">You offered <strong className="text-lg text-primary">₹{offer.offer_price}</strong></p>
                            <p className="text-sm text-gray-400">Waiting for {product.shop.farmer.name} to respond...</p>
                            <div className="mt-8 pt-6 border-t border-gray-100">
                                <p className="text-xs text-gray-500 italic">This page updates automatically when the farmer responds.</p>
                            </div>
                        </div>
                    ) : offer.status === 'counter' ? (
                        <div className="text-center py-6 space-y-6">
                            <div className="p-6 bg-blue-50 border border-blue-100 rounded-2xl">
                                <h2 className="text-xl font-bold text-blue-900 mb-2">Farmer Countered!</h2>
                                <p className="text-blue-700 mb-4">{product.shop.farmer.name} proposed a new price:</p>
                                <div className="text-4xl font-black text-primary">₹{offer.offer_price}</div>
                            </div>

                            <form onSubmit={handleMakeOffer} className="border-t pt-6 mt-6 border-gray-100">
                                <label className="block text-sm font-bold text-gray-700 mb-2 text-left">Counter their offer (₹)</label>
                                <div className="relative mb-4">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <IndianRupee className="h-5 w-5 text-gray-400" />
                                    </div>
                                    <input type="number" required value={offerPrice} onChange={e => setOfferPrice(e.target.value)} className="block w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg outline-none focus:border-accent font-bold" placeholder="Your counter..." />
                                </div>
                                <div className="flex gap-3">
                                    <button type="button" onClick={() => proceedToCheckout()} className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg transition">Accept & Buy</button>
                                    <button type="submit" disabled={processing} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold py-3 rounded-lg transition">Counter Again</button>
                                </div>
                            </form>
                        </div>
                    ) : offer.status === 'accepted' ? (
                        <div className="text-center py-8 space-y-4">
                            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
                            <h2 className="text-2xl font-bold text-gray-900">Offer Accepted!</h2>
                            <p className="text-gray-600">The farmer agreed to <strong className="text-xl text-primary">₹{offer.offer_price}</strong>.</p>
                            <button
                                onClick={proceedToCheckout}
                                className="mt-6 w-full bg-primary hover:bg-green-700 text-white font-bold py-4 rounded-xl transition shadow-lg shadow-green-200"
                            >
                                Proceed to Checkout
                            </button>
                        </div>
                    ) : null}

                </div>
            </div>
        </div>
    );
}
