import { useState, useEffect } from 'react';
import { useAuth } from '../lib/AuthContext';
import { supabase } from '../lib/supabase';
import { Store, MapPin, Globe, Loader2, Info } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function ShopManagementPage() {
    const { profile } = useAuth();
    const { t } = useTranslation();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [hasShop, setHasShop] = useState(false);
    const [shopData, setShopData] = useState({
        name: '',
        description: '',
        market_location: '',
        visibility: 'native',
        is_open: true
    });

    useEffect(() => {
        fetchShop();
    }, [profile.id]);

    const fetchShop = async () => {
        try {
            const { data, error } = await supabase
                .from('shops')
                .select('*')
                .eq('farmer_id', profile.id)
                .maybeSingle(); // maybeSingle returns null if no rows instead of throwing

            if (data) {
                setShopData(data);
                setHasShop(true);
            }
        } catch (error) {
            console.error('Error fetching shop:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setShopData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            if (hasShop) {
                // Update existing shop
                const { error } = await supabase
                    .from('shops')
                    .update(shopData)
                    .eq('farmer_id', profile.id);
                if (error) throw error;
                alert('Shop updated successfully!');
            } else {
                // Create new shop
                const { data, error } = await supabase
                    .from('shops')
                    .insert([{ ...shopData, farmer_id: profile.id }])
                    .select()
                    .single();
                if (error) throw error;
                setShopData(data);
                setHasShop(true);
                alert('Shop created successfully!');
            }
        } catch (error) {
            console.error('Error saving shop:', error);
            alert('Failed to save shop details.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="p-8 flex justify-center"><Loader2 className="animate-spin text-primary h-8 w-8" /></div>;
    }

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            <div className="flex items-center gap-3 mb-8 text-gray-900 border-b pb-4">
                <Store className="h-8 w-8 text-primary" />
                <h1 className="text-3xl font-bold">{hasShop ? t('Manage Your Shop') : t('Create Your Shop')}</h1>
            </div>

            <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100">
                <form onSubmit={handleSubmit} className="space-y-6">

                    <div className="flex items-center justify-between p-4 bg-green-50 rounded-xl border border-green-100">
                        <div>
                            <h3 className="font-semibold text-green-900">{t('Shop Status')}</h3>
                            <p className="text-sm text-green-700">{t('Toggle whether your shop is currently open for business.')}</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" name="is_open" checked={shopData.is_open} onChange={handleChange} className="sr-only peer" />
                            <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-primary"></div>
                            <span className="ml-3 text-sm font-medium text-gray-900">{shopData.is_open ? t('Open') : t('Closed')}</span>
                        </label>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">{t('Shop Name')}</label>
                        <input required type="text" name="name" value={shopData.name} onChange={handleChange} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition" placeholder={t('e.g. Green Valley Farms')} />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">{t('Description')}</label>
                        <textarea required rows="3" name="description" value={shopData.description || ''} onChange={handleChange} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition" placeholder={t('Tell buyers about your farm and what you grow...')}></textarea>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1 flex items-center gap-2">
                            <MapPin className="h-4 w-4" /> {t('Market Location (Pincode/Area)')}
                        </label>
                        <input required type="text" name="market_location" value={shopData.market_location} onChange={handleChange} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition" placeholder={t('e.g. 560001, Bangalore')} />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                            <Globe className="h-4 w-4" /> {t('Visibility')}
                        </label>
                        <div className="grid grid-cols-2 gap-4">
                            <label className={`cursor-pointer p-4 border rounded-xl flex items-start gap-4 transition ${shopData.visibility === 'native' ? 'border-primary bg-primary/5' : 'hover:bg-gray-50'}`}>
                                <input type="radio" name="visibility" value="native" checked={shopData.visibility === 'native'} onChange={handleChange} className="mt-1 text-primary focus:ring-primary" />
                                <div>
                                    <h4 className="font-semibold text-gray-900">{t('Native Marketplace')}</h4>
                                    <p className="text-sm text-gray-500 text-balance">{t('Only buyers in your pincode can see your shop.')}</p>
                                </div>
                            </label>

                            <label className={`cursor-pointer p-4 border rounded-xl flex items-start gap-4 transition ${shopData.visibility === 'global' ? 'border-primary bg-primary/5' : 'hover:bg-gray-50'}`}>
                                <input type="radio" name="visibility" value="global" checked={shopData.visibility === 'global'} onChange={handleChange} className="mt-1 text-primary focus:ring-primary" />
                                <div>
                                    <h4 className="font-semibold text-gray-900">{t('Entire Marketplace')}</h4>
                                    <p className="text-sm text-gray-500 text-balance">{t('Anyone on the platform can view and order.')}</p>
                                </div>
                            </label>
                        </div>
                    </div>

                    <div className="pt-4 border-t">
                        <button disabled={saving} type="submit" className="w-full bg-primary hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition disabled:opacity-50">
                            {saving ? t('Saving...') : (hasShop ? t('Save Changes') : t('Open Shop'))}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
}
