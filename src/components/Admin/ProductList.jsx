import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, Search, Package, AlertCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';

const ProductList = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [error, setError] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('products')
                .select(`*, categories (name)`)
                .order('created_at', { ascending: false });

            if (error) throw error;
            setProducts(data || []);
        } catch (error) {
            console.error('Error fetching products:', error);
            setError('Failed to load products: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            try {
                setDeletingId(id);
                const { error } = await supabase
                    .from('products')
                    .delete()
                    .eq('id', id);

                if (error) throw error;
                setProducts(products.filter(p => p.id !== id));
            } catch (error) {
                console.error('Error deleting product:', error);
                alert('Failed to delete product');
            } finally {
                setDeletingId(null);
            }
        }
    };

    const filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return (
        <div className="flex flex-col items-center justify-center py-20">
            <div className="w-10 h-10 border-3 border-primary/20 border-t-primary rounded-full animate-spin" />
            <p className="text-sm text-gray-400 mt-4">Loading products...</p>
        </div>
    );

    if (error) return (
        <div className="flex flex-col items-center justify-center py-20">
            <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center mb-3">
                <AlertCircle size={24} className="text-red-500" />
            </div>
            <p className="text-sm text-red-600 font-medium">{error}</p>
        </div>
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Products</h2>
                    <p className="text-sm text-gray-400 mt-0.5">{products.length} total products</p>
                </div>
                <Link
                    to="/admin/products/new"
                    className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-all font-bold text-sm shadow-lg shadow-gray-200"
                >
                    <Plus size={18} />
                    <span>Add Product</span>
                </Link>
            </div>

            {/* Search */}
            <div className="relative max-w-sm">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                    type="text"
                    placeholder="Search products..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                />
            </div>

            {/* Product Cards Grid */}
            {filteredProducts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 bg-white rounded-2xl border border-gray-100">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                        <Package size={24} className="text-gray-300" />
                    </div>
                    <p className="text-gray-500 font-medium">No products found</p>
                    <p className="text-xs text-gray-400 mt-1">Try a different search term</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* Group products by brand and name */}
                    {Object.values(filteredProducts.reduce((acc, p) => {
                        const key = `${p.brand?.toLowerCase() || 'no-brand'}-${p.name?.toLowerCase()}`;
                        if (!acc[key]) acc[key] = { ...p, variants: [] };
                        acc[key].variants.push(p);
                        return acc;
                    }, {})).map((group) => (
                        <div
                            key={group.id}
                            className={`bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-lg transition-all duration-300 group ${deletingId === group.id ? 'opacity-50 scale-95' : ''
                                }`}
                        >
                            {/* Image */}
                            <div className="relative h-48 bg-gray-50 flex items-center justify-center p-6">
                                {group.image ? (
                                    <img src={group.image} alt={group.name} className="h-full object-contain group-hover:scale-105 transition-transform duration-300" />
                                ) : (
                                    <Package size={32} className="text-gray-200" />
                                )}
                                {/* Category Badge */}
                                <span className="absolute top-3 left-3 px-2.5 py-1 bg-white/90 backdrop-blur-sm text-[10px] font-bold text-gray-600 rounded-lg border border-gray-100 shadow-sm uppercase tracking-wider">
                                    {group.categories?.name || 'Uncategorized'}
                                </span>
                                {group.variants.length > 1 && (
                                    <span className="absolute top-3 right-3 px-2.5 py-1 bg-primary text-white text-[10px] font-bold rounded-lg shadow-lg shadow-primary/20 uppercase tracking-wider">
                                        {group.variants.length} Variants
                                    </span>
                                )}
                            </div>

                            {/* Info */}
                            <div className="p-5">
                                <div className="mb-3">
                                    <span className="text-[10px] font-bold text-primary uppercase tracking-widest">{group.brand || 'No Brand'}</span>
                                    <h3 className="font-bold text-gray-900 text-base line-clamp-1">{group.name}</h3>
                                </div>
                                
                                {/* Variant Summary */}
                                <div className="flex flex-wrap gap-1.5 mb-4">
                                    {group.variants.sort((a,b) => {
                                        const getNum = (s) => parseFloat(s?.replace(/[^0-9.]/g, '') || 0);
                                        return getNum(a.weight) - getNum(b.weight);
                                    }).map(v => (
                                        <div key={v.id} className="flex items-center gap-1.5 bg-gray-50 border border-gray-100 px-2 py-1 rounded-lg">
                                            <span className="text-[10px] font-bold text-gray-700">{v.weight || 'Default'}</span>
                                            {v.servings && (
                                                <>
                                                    <span className="w-1 h-1 rounded-full bg-gray-300" />
                                                    <span className="text-[9px] font-bold text-primary/70">{v.servings} S.</span>
                                                </>
                                            )}
                                            <span className="w-1 h-1 rounded-full bg-gray-300" />
                                            <span className="text-[10px] font-bold text-gray-500">₹{v.discounted_price || v.price}</span>
                                        </div>
                                    ))}
                                </div>

                                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Stock</span>
                                        <span className={`text-sm font-bold ${group.variants.reduce((sum, v) => sum + v.stock, 0) > 0 ? 'text-green-600' : 'text-red-500'}`}>
                                            {group.variants.reduce((sum, v) => sum + v.stock, 0)} Units
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        {group.variants.length === 1 ? (
                                            <div className="flex items-center gap-1">
                                                <Link
                                                    to={`/admin/products/${group.id}/edit`}
                                                    className="w-9 h-9 flex items-center justify-center text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-xl transition-all"
                                                >
                                                    <Edit size={16} />
                                                </Link>
                                                <button
                                                    onClick={() => handleDelete(group.id)}
                                                    className="w-9 h-9 flex items-center justify-center text-red-500 bg-red-50 hover:bg-red-100 rounded-xl transition-all"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col items-end gap-1">
                                                <span className="text-[9px] font-bold text-gray-400 uppercase mb-1">Manage Variants</span>
                                                <div className="flex flex-wrap justify-end gap-1">
                                                    {group.variants.map(v => (
                                                        <Link
                                                            key={v.id}
                                                            to={`/admin/products/${v.id}/edit`}
                                                            className="px-2 py-1 text-[9px] font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-100 transition-all"
                                                        >
                                                            Edit {v.weight}
                                                        </Link>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ProductList;
