import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Plus, Trash2, CheckCircle, XCircle, Image as ImageIcon, Layout, Save, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const BannerManagement = () => {
    const [banners, setBanners] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isAdding, setIsAdding] = useState(false);
    const [newBanner, setNewBanner] = useState({
        title: '',
        description: '',
        image: '',
        buttonText: 'Shop Now',
        active: true
    });

    useEffect(() => {
        fetchBanners();
    }, []);

    const fetchBanners = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('banners')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setBanners(data || []);
        } catch (error) {
            console.error('Error fetching banners:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleToggleActive = async (banner) => {
        try {
            const { error } = await supabase
                .from('banners')
                .update({ active: !banner.active })
                .eq('id', banner.id);

            if (error) throw error;
            fetchBanners();
        } catch (error) {
            console.error('Error toggling banner status:', error);
        }
    };

    const handleDeleteBanner = async (id) => {
        if (!window.confirm('Are you sure you want to delete this banner?')) return;
        try {
            const { error } = await supabase
                .from('banners')
                .delete()
                .eq('id', id);

            if (error) throw error;
            fetchBanners();
        } catch (error) {
            console.error('Error deleting banner:', error);
        }
    };

    const handleAddBanner = async (e) => {
        e.preventDefault();
        try {
            const { error } = await supabase
                .from('banners')
                .insert([newBanner]);

            if (error) throw error;
            setIsAdding(false);
            setNewBanner({ title: '', description: '', image: '', buttonText: 'Shop Now', active: true });
            fetchBanners();
        } catch (error) {
            console.error('Error adding banner:', error);
            alert('Failed to add banner. Make sure the "banners" table exists in your Supabase database.');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Banner Management</h2>
                    <p className="text-sm text-gray-500">Manage promotional banners on the homepage</p>
                </div>
                <button
                    onClick={() => setIsAdding(true)}
                    className="flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
                >
                    <Plus size={18} />
                    Add New Banner
                </button>
            </div>

            <AnimatePresence>
                {isAdding && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm"
                    >
                        <form onSubmit={handleAddBanner} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Banner Title</label>
                                    <input
                                        required
                                        type="text"
                                        value={newBanner.title}
                                        onChange={(e) => setNewBanner({ ...newBanner, title: e.target.value })}
                                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                                        placeholder="e.g. Summer Mega Sale"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Button Text</label>
                                    <input
                                        required
                                        type="text"
                                        value={newBanner.buttonText}
                                        onChange={(e) => setNewBanner({ ...newBanner, buttonText: e.target.value })}
                                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                                        placeholder="e.g. Shop Now"
                                    />
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Image URL</label>
                                <input
                                    required
                                    type="text"
                                    value={newBanner.image}
                                    onChange={(e) => setNewBanner({ ...newBanner, image: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                                    placeholder="e.g. https://example.com/image.jpg or /banner_protein_1.png"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Description</label>
                                <textarea
                                    value={newBanner.description}
                                    onChange={(e) => setNewBanner({ ...newBanner, description: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 outline-none resize-none"
                                    rows="2"
                                    placeholder="Enter banner description..."
                                />
                            </div>
                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setIsAdding(false)}
                                    className="px-4 py-2 text-sm font-semibold text-gray-500 hover:bg-gray-100 rounded-xl transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex items-center gap-2 bg-gray-900 text-white px-6 py-2 rounded-xl text-sm font-semibold hover:bg-gray-800 transition-all shadow-md"
                                >
                                    <Save size={16} />
                                    Save Banner
                                </button>
                            </div>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {banners.map((banner) => (
                    <motion.div
                        layout
                        key={banner.id}
                        className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm group hover:shadow-md transition-all"
                    >
                        <div className="relative h-40 bg-gray-100">
                            <img
                                src={banner.image}
                                alt={banner.title}
                                className="w-full h-full object-cover"
                            />
                            <div className="absolute top-3 right-3 flex gap-2">
                                <button
                                    onClick={() => handleToggleActive(banner)}
                                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${banner.active ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'
                                        }`}
                                    title={banner.active ? 'Deactivate' : 'Activate'}
                                >
                                    {banner.active ? <CheckCircle size={18} /> : <XCircle size={18} />}
                                </button>
                                <button
                                    onClick={() => handleDeleteBanner(banner.id)}
                                    className="w-8 h-8 bg-red-100 text-red-600 rounded-lg flex items-center justify-center hover:bg-red-200 transition-all"
                                    title="Delete"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                            {!banner.active && (
                                <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] flex items-center justify-center">
                                    <span className="bg-gray-800 text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full">Inactive</span>
                                </div>
                            )}
                        </div>
                        <div className="p-4 space-y-2">
                            <div className="flex items-start justify-between">
                                <h3 className="font-bold text-gray-800 line-clamp-1">{banner.title}</h3>
                            </div>
                            <p className="text-xs text-gray-500 line-clamp-2 min-h-[32px]">{banner.description}</p>
                            <div className="flex items-center justify-between pt-2 border-t border-gray-50">
                                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1">
                                    <Layout size={10} /> {banner.buttonText}
                                </span>
                            </div>
                        </div>
                    </motion.div>
                ))}

                {banners.length === 0 && !loading && (
                    <div className="col-span-full py-20 flex flex-col items-center justify-center text-gray-400 gap-3 border-2 border-dashed border-gray-200 rounded-3xl">
                        <ImageIcon size={48} strokeWidth={1} />
                        <p className="text-sm font-medium">No banners found. Add your first promotional banner!</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default BannerManagement;
