import { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/AuthContext';
import { ShoppingBag, MapPin, Truck, ShieldCheck, CheckCircle } from 'lucide-react';

export default function CheckoutPage() {
    const { id } = useParams(); // Product ID
    const [searchParams] = useSearchParams();
    const offerId = searchParams.get('offer');

    const { profile } = useAuth();
    const navigate = useNavigate();

    const [product, setProduct] = useState(null);
    const [offer, setOffer] = useState(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [success, setSuccess] = useState(false);

    const [quantity, setQuantity] = useState(1);
    const [paymentMethod, setPaymentMethod] = useState('cash_on_pickup');

    useEffect(() => {
        fetchCheckoutData();
    }, [id, offerId]);

    const fetchCheckoutData = async () => {
        try {
            const { data: pData } = await supabase
                .from('products')
                .select(`*, shop:shops(id, name, market_location, farmer:users(name))`)
                .eq('id', id)
                .single();

            setProduct(pData);

            if (offerId) {
                const { data: oData } = await supabase
                    .from('offers')
                    .select('*')
                    .eq('id', offerId)
                    .single();

                if (oData && oData.status === 'accepted') {
                    setOffer(oData);
                }
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCheckout = async (e) => {
        e.preventDefault();
        if (quantity > product.quantity) {
            alert("Cannot order more than available stock.");
            return;
        }

        setProcessing(true);
        const finalPrice = offer ? offer.offer_price : product.price;

        try {
            // Create order
            const { error: orderError } = await supabase
                .from('orders')
                .insert([{
                    product_id: product.id,
                    buyer_id: profile.id,
                    shop_id: product.shop.id,
                    final_price: finalPrice,
                    quantity: quantity,
                    payment_method: paymentMethod,
                    status: 'completed'
                }]);

            if (orderError) throw orderError;

            // Update product quantity stock
            await supabase
                .from('products')
                .update({ quantity: product.quantity - quantity })
                .eq('id', product.id);

            setSuccess(true);
        } catch (err) {
            console.error(err);
            alert('Failed to process checkout');
            setProcessing(false);
        }
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Preparing checkout...</div>;
    if (!product) return <div className="p-8 text-center">Checkout unavailable.</div>;

    const unitPrice = offer ? offer.offer_price : product.price;
    const totalAmount = unitPrice * quantity;

    if (success) {
        return (
            <div className="min-h-[calc(100vh-64px)] bg-gray-50 flex items-center justify-center py-12 px-4">
                <div className="max-w-md w-full bg-white rounded-3xl shadow-lg p-8 text-center border border-green-100">
                    <div className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
                        <CheckCircle className="h-10 w-10 text-green-600" />
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">Order Confirmed!</h2>
                    <p className="text-gray-600 mb-8">Your purchase from {product.shop.name} was successful. The farmer has been notified.</p>

                    <div className="bg-gray-50 rounded-xl p-4 mb-8 text-left">
                        <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-2 border-b pb-2">Order Details</h3>
                        <div className="flex justify-between text-sm py-1">
                            <span className="text-gray-600">Item:</span>
                            <span className="font-semibold text-gray-900">{product.name} x {quantity}</span>
                        </div>
                        <div className="flex justify-between text-sm py-1">
                            <span className="text-gray-600">Total Paid:</span>
                            <span className="font-semibold text-primary">₹{totalAmount}</span>
                        </div>
                        <div className="flex justify-between text-sm py-1 mt-2 border-t pt-2">
                            <span className="text-gray-600 flex items-center gap-1"><MapPin className="h-4 w-4" /> Pickup at:</span>
                            <span className="font-semibold text-gray-900">{product.shop.market_location}</span>
                        </div>
                    </div>

                    <Link to="/buyer/profile" className="inline-block w-full bg-primary hover:bg-green-700 text-white font-bold py-3.5 rounded-xl transition">
                        View My Orders
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-[calc(100vh-64px)] bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                <div className="flex items-center gap-3 mb-8">
                    <ShoppingBag className="h-8 w-8 text-primary" />
                    <h1 className="text-3xl font-bold text-gray-900">Secure Checkout</h1>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    {/* Order Summary & Payment Form */}
                    <div className="md:col-span-2 space-y-6">

                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8">
                            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                                <ShieldCheck className="h-6 w-6 text-green-600" /> Order Details
                            </h2>

                            <div className="flex flex-col sm:flex-row gap-6 mb-6 pb-6 border-b border-gray-100">
                                <img src={product.image_url || 'https://via.placeholder.com/150'} alt={product.name} className="h-24 w-24 rounded-xl object-cover border border-gray-200" />
                                <div className="flex-1">
                                    <h3 className="font-bold text-lg text-gray-900">{product.name}</h3>
                                    <p className="text-sm text-gray-500 mb-2">Sold by <span className="font-semibold text-gray-700">{product.shop.name}</span></p>

                                    {offer ? (
                                        <div className="inline-flex items-center bg-green-50 text-green-700 px-3 py-1 rounded-lg text-sm font-semibold border border-green-200">
                                            Negotiated Special Price: ₹{offer.offer_price}
                                        </div>
                                    ) : (
                                        <div className="text-gray-900 font-bold">Standard Price: ₹{product.price}</div>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-center justify-between mb-2">
                                <label className="font-semibold text-gray-700">Quantity Required:</label>
                                <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                                    <button type="button" onClick={() => setQuantity(q => Math.max(1, q - 1))} className="px-3 py-1 bg-gray-50 hover:bg-gray-100 text-gray-600 font-bold">-</button>
                                    <input type="number" readOnly value={quantity} className="w-12 text-center py-1 outline-none text-gray-900 font-semibold" />
                                    <button type="button" onClick={() => setQuantity(q => Math.min(product.quantity, q + 1))} className="px-3 py-1 bg-gray-50 hover:bg-gray-100 text-gray-600 font-bold">+</button>
                                </div>
                            </div>
                            <p className="text-xs text-right text-gray-400 font-medium">({product.quantity} available in stock)</p>
                        </div>

                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8">
                            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                                <Truck className="h-6 w-6 text-primary" /> Delivery & Payment
                            </h2>

                            <div className="mb-6 bg-blue-50 border border-blue-100 p-4 rounded-xl">
                                <h4 className="font-bold text-blue-900 flex items-center gap-2 mb-1"><MapPin className="h-4 w-4" /> Pick-up Location</h4>
                                <p className="text-sm text-blue-800 ml-6">Digital Santhe currently supports Direct Farm Pickup. You must collect your order from: <strong>{product.shop.market_location}</strong></p>
                            </div>

                            <div>
                                <label className="block font-semibold text-gray-700 mb-3">Select Payment Method:</label>
                                <div className="space-y-3">
                                    <label className={`block cursor-pointer p-4 border rounded-xl flex items-center gap-4 transition ${paymentMethod === 'cash_on_pickup' ? 'border-primary bg-primary/5 shadow-sm' : 'hover:bg-gray-50'}`}>
                                        <input type="radio" name="payment" value="cash_on_pickup" checked={paymentMethod === 'cash_on_pickup'} onChange={e => setPaymentMethod(e.target.value)} className="text-primary focus:ring-primary h-5 w-5" />
                                        <div>
                                            <h4 className="font-bold text-gray-900">Cash on Pickup</h4>
                                            <p className="text-sm text-gray-500">Pay directly to the farmer when you collect.</p>
                                        </div>
                                    </label>

                                    <label className={`block cursor-pointer p-4 border rounded-xl flex items-center gap-4 transition ${paymentMethod === 'online' ? 'border-primary bg-primary/5 shadow-sm' : 'hover:bg-gray-50'}`}>
                                        <input type="radio" name="payment" value="online" checked={paymentMethod === 'online'} onChange={e => setPaymentMethod(e.target.value)} className="text-primary focus:ring-primary h-5 w-5" />
                                        <div>
                                            <h4 className="font-bold text-gray-900">Online UPI</h4>
                                            <p className="text-sm text-gray-500">Fast and secure digital payment via standard UPI.</p>
                                        </div>
                                    </label>
                                </div>
                            </div>
                        </div>

                    </div>

                    {/* Checkout Total Sidebar */}
                    <div>
                        <div className="bg-white rounded-2xl shadow-lg border border-primary/20 p-6 sticky top-24">
                            <h2 className="text-xl font-bold text-gray-900 mb-6">Summary</h2>

                            <div className="space-y-4 mb-6">
                                <div className="flex justify-between text-gray-600">
                                    <span>Unit Price</span>
                                    <span className="font-medium">₹{unitPrice}</span>
                                </div>
                                <div className="flex justify-between text-gray-600">
                                    <span>Quantity</span>
                                    <span className="font-medium">x {quantity}</span>
                                </div>
                                <div className="flex justify-between text-gray-600">
                                    <span>Digital Santhe Fee</span>
                                    <span className="text-green-600 font-medium font-bold">₹0 (Free)</span>
                                </div>
                            </div>

                            <div className="border-t border-gray-100 pt-4 mb-6">
                                <div className="flex justify-between items-center">
                                    <span className="text-lg font-bold text-gray-900">Total Details</span>
                                    <span className="text-3xl font-black text-primary">₹{totalAmount}</span>
                                </div>
                            </div>

                            <button
                                onClick={handleCheckout}
                                disabled={processing}
                                className="w-full bg-primary hover:bg-green-700 text-white font-bold py-4 rounded-xl shadow-[0_4px_0_0_#166534] hover:shadow-[0_2px_0_0_#166534] hover:translate-y-[2px] transition mb-3 disabled:opacity-70 disabled:shadow-none"
                            >
                                {processing ? 'Processing Securely...' : 'Confirm Order'}
                            </button>

                            <p className="text-xs text-center text-gray-400 flex items-center justify-center gap-1">
                                <ShieldCheck className="h-3 w-3" /> Secure Transaction by Digital Santhe
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
