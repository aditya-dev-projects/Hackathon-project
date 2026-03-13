import { useState, useEffect } from 'react';
import { useAuth } from '../lib/AuthContext';
import { supabase } from '../lib/supabase';
import { Plus, Edit2, Trash2, Package, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function ProductManagementPage() {
    const { profile } = useAuth();
    const { t } = useTranslation();
    const [shop, setShop] = useState(null);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);

    const [formData, setFormData] = useState({
        name: '',
        description: '',
        image_url: '',
        price: '',
        min_price: '',
        quantity: ''
    });

    useEffect(() => {
        fetchShopAndProducts();
    }, [profile.id]);

    const fetchShopAndProducts = async () => {
        try {
            const { data: shopData } = await supabase
                .from('shops')
                .select('id')
                .eq('farmer_id', profile.id)
                .maybeSingle();

            if (shopData) {
                setShop(shopData);
                const { data: productsData } = await supabase
                    .from('products')
                    .select('*')
                    .eq('shop_id', shopData.id)
                    .order('created_at', { ascending: false });

                setProducts(productsData || []);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (product = null) => {
        if (product) {
            setEditingProduct(product.id);
            setFormData({
                name: product.name,
                description: product.description || '',
                image_url: product.image_url || '',
                price: product.price,
                min_price: product.min_price,
                quantity: product.quantity
            });
        } else {
            setEditingProduct(null);
            setFormData({ name: '', description: '', image_url: '', price: '', min_price: '', quantity: '' });
        }
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this product?')) return;
        try {
            await supabase.from('products').delete().eq('id', id);
            setProducts(products.filter(p => p.id !== id));
        } catch (err) {
            console.error(err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                ...formData,
                price: parseFloat(formData.price),
                min_price: parseFloat(formData.min_price),
                quantity: parseInt(formData.quantity, 10),
                shop_id: shop.id
            };

            if (editingProduct) {
                const { data, error } = await supabase
                    .from('products')
                    .update(payload)
                    .eq('id', editingProduct)
                    .select()
                    .single();
                if (error) throw error;
                setProducts(products.map(p => p.id === editingProduct ? data : p));
            } else {
                const { data, error } = await supabase
                    .from('products')
                    .insert([payload])
                    .select()
                    .single();
                if (error) throw error;
                setProducts([data, ...products]);
            }
            setShowModal(false);
        } catch (err) {
            console.error(err);
            alert('Error saving product');
        }
    };

    if (loading) return <div className="p-8">Loading...</div>;

    if (!shop) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-16 text-center">
                <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-gray-900 mb-2">{t('You don\'t have a shop yet')}</h2>
                <p className="text-gray-600 mb-6">{t('Create your shop first before adding products.')}</p>
                <Link to="/farmer/shop" className="bg-primary text-white px-6 py-3 rounded-lg font-medium inline-flex items-center hover:bg-green-700">
                    {t('Create Shop First')}
                </Link>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto px-4 py-8">
            <div className="flex justify-between items-center mb-8 pb-4 border-b">
                <div className="flex items-center gap-3">
                    <Package className="h-8 w-8 text-primary" />
                    <h1 className="text-3xl font-bold text-gray-900">{t('Manage Products')}</h1>
                </div>
                <button
                    onClick={() => handleOpenModal()}
                    className="bg-primary hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium inline-flex items-center gap-2 transition"
                >
                    <Plus className="h-5 w-5" /> {t('Add Product')}
                </button>
            </div>

            {products.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-300">
                    <Package className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                    <h3 className="text-lg font-medium text-gray-900 mb-1">{t('No products listed')}</h3>
                    <p className="text-gray-500 mb-4">{t('Get started by adding your first fresh produce.')}</p>
                </div>
            ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {products.map(product => (
                        <div key={product.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition group">
                            <div className="h-48 bg-gray-100 relative">
                                {product.image_url ? (
                                    <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="flex items-center justify-center h-full text-gray-400">
                                        <Package className="h-12 w-12" />
                                    </div>
                                )}
                                <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm rounded-lg p-1 hidden group-hover:flex gap-1 shadow-sm">
                                    <button onClick={() => handleOpenModal(product)} className="p-2 text-gray-600 hover:text-primary transition"><Edit2 className="h-4 w-4" /></button>
                                    <button onClick={() => handleDelete(product.id)} className="p-2 text-gray-600 hover:text-red-600 transition"><Trash2 className="h-4 w-4" /></button>
                                </div>
                            </div>
                            <div className="p-5">
                                <h3 className="font-bold text-lg text-gray-900 mb-1">{product.name}</h3>
                                <p className="text-gray-500 text-sm line-clamp-2 mb-4">{product.description}</p>
                                <div className="flex justify-between items-end">
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">{t('Listing Price')}</p>
                                        <p className="text-xl font-bold text-primary">₹{product.price}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">{t('Min Price')}</p>
                                        <p className="text-sm font-bold text-gray-400">₹{product.min_price}</p>
                                    </div>
                                </div>
                                <div className="mt-4 pt-4 border-t flex justify-between items-center text-sm">
                                    <span className="text-gray-600">{t('Stock:')}</span>
                                    <span className="font-semibold text-gray-900">{product.quantity} {t('units')}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal Overlay */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex flex-col justify-end sm:justify-center px-4 overflow-y-auto w-full h-full">
                    <div className="bg-white rounded-t-3xl sm:rounded-2xl max-w-lg w-full sm:mx-auto my-auto p-6 relative">
                        <h2 className="text-2xl font-bold mb-6">{editingProduct ? t('Edit Product') : t('Add New Product')}</h2>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">{t('Product Name')}</label>
                                <input required type="text" name="name" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary" />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">{t('Description')}</label>
                                <textarea rows="2" name="description" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary"></textarea>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">{t('Image URL (Optional)')}</label>
                                <input type="text" name="image_url" value={formData.image_url} onChange={e => setFormData({ ...formData, image_url: e.target.value })} className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary" placeholder="https://example.com/image.jpg" />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">{t('Listing Price (₹)')}</label>
                                    <input required type="number" min="0" step="0.01" name="price" value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary" />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">{t('Minimum Price (₹) *Hidden')}</label>
                                    <input required type="number" min="0" step="0.01" name="min_price" value={formData.min_price} onChange={e => setFormData({ ...formData, min_price: e.target.value })} className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">{t('Available Quantity (Units)')}</label>
                                <input required type="number" min="0" name="quantity" value={formData.quantity} onChange={e => setFormData({ ...formData, quantity: e.target.value })} className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary" />
                            </div>

                            <div className="flex justify-end gap-3 pt-4 mt-2 border-t">
                                <button type="button" onClick={() => setShowModal(false)} className="px-5 py-2.5 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition">{t('Cancel')}</button>
                                <button type="submit" className="px-5 py-2.5 bg-primary text-white font-medium rounded-lg hover:bg-green-700 transition">{t('Save Product')}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
