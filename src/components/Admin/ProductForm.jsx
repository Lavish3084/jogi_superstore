import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Upload, X, ImageIcon, ChevronDown, Plus } from 'lucide-react';
import { supabase } from '../../lib/supabase';

const ProductForm = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEditMode = !!id;

    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState([]);
    const [uploading, setUploading] = useState(false);
    
    const [commonFields, setCommonFields] = useState({
        name: '',
        brand: '',
        category_id: '',
        description: '',
        key_benefits: '',
        usage_instructions: '',
        image: ''
    });

    const variantTemplate = {
        id: null, // null for new variants
        weight: '',
        flavour: '',
        servings: '',
        price: '',
        discounted_price: '',
        stock: ''
    };

    const [variants, setVariants] = useState([{ ...variantTemplate }]);
    const [initialVariantIds, setInitialVariantIds] = useState([]);

    useEffect(() => {
        fetchCategories();
        if (isEditMode) {
            fetchProduct();
        }
    }, [id]);

    const fetchCategories = async () => {
        try {
            const { data, error } = await supabase.from('categories').select('*');
            if (error) throw error;
            setCategories(data || []);
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    const fetchProduct = async () => {
        try {
            // First fetch the specific variant from URL
            const { data: initialProduct, error: initialError } = await supabase
                .from('products')
                .select('*')
                .eq('id', id)
                .single();

            if (initialError) throw initialError;
            
            if (initialProduct) {
                // Now fetch all variants in this group (brand + name)
                const { data: allVariants, error: variantsError } = await supabase
                    .from('products')
                    .select('*')
                    .eq('name', initialProduct.name)
                    .eq('brand', initialProduct.brand);

                if (variantsError) throw variantsError;

                setCommonFields({
                    name: initialProduct.name,
                    brand: initialProduct.brand || '',
                    category_id: initialProduct.category_id || '',
                    description: initialProduct.description || '',
                    key_benefits: initialProduct.key_benefits || '',
                    usage_instructions: initialProduct.usage_instructions || '',
                    image: initialProduct.image || ''
                });

                const variantList = allVariants.map(v => ({
                    id: v.id,
                    weight: v.weight || '',
                    flavour: v.flavour || '',
                    servings: v.servings || '',
                    price: v.price || '',
                    discounted_price: v.discounted_price || '',
                    stock: v.stock || 0
                }));
                
                setVariants(variantList);
                setInitialVariantIds(variantList.map(v => v.id));
            }
        } catch (error) {
            console.error('Error fetching product group:', error);
        }
    };

    const handleCommonChange = (e) => {
        const { name, value } = e.target;
        setCommonFields(prev => ({ ...prev, [name]: value }));
    };

    const handleVariantChange = (index, field, value) => {
        setVariants(prev => {
            const updated = [...prev];
            updated[index] = { ...updated[index], [field]: value };
            return updated;
        });
    };

    const handleAddVariant = () => {
        setVariants(prev => [...prev, { ...variantTemplate }]);
    };

    const handleRemoveVariant = (index) => {
        if (variants.length > 1) {
            setVariants(prev => prev.filter((_, i) => i !== index));
        }
    };

    const handleImageUpload = async (e) => {
        try {
            setUploading(true);
            if (!e.target.files || e.target.files.length === 0) {
                throw new Error('You must select an image to upload.');
            }

            const file = e.target.files[0];
            const fileExt = file.name.split('.').pop();
            const fileName = `${Math.random()}.${fileExt}`;
            const filePath = `${fileName}`;

            const { error: uploadError } = await supabase.storage
                .from('products')
                .upload(filePath, file);

            if (uploadError) throw uploadError;

            const { data } = supabase.storage
                .from('products')
                .getPublicUrl(filePath);

            setCommonFields(prev => ({ ...prev, image: data.publicUrl }));
        } catch (error) {
            alert('Error uploading image: ' + error.message);
            console.error(error);
        } finally {
            setUploading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Prepare data for each variant
            const batchData = variants.map(v => ({
                id: v.id, // Include ID if it exists (for update)
                ...commonFields,
                weight: v.weight,
                flavour: v.flavour,
                servings: v.servings ? parseInt(v.servings) : null,
                price: parseFloat(v.price),
                discounted_price: v.discounted_price ? parseFloat(v.discounted_price) : null,
                stock: parseInt(v.stock),
            }));

            // In Edit Mode, we need to handle updates and potential deletions
            if (isEditMode) {
                // 1. Separate existing variants (for upsert) and new variants (for insert)
                const toUpsert = batchData.filter(v => v.id);
                const toInsert = batchData.filter(v => !v.id).map(({ id, ...rest }) => rest);

                // 2. Perform upsert for existing variants
                if (toUpsert.length > 0) {
                    const { error: upsertError } = await supabase
                        .from('products')
                        .upsert(toUpsert, { onConflict: 'id' });
                    if (upsertError) throw upsertError;
                }

                // 3. Perform insert for new variants
                if (toInsert.length > 0) {
                    const { error: insertError } = await supabase
                        .from('products')
                        .insert(toInsert);
                    if (insertError) throw insertError;
                }

                // 4. Handle deletions of variants removed from the list
                const currentIds = toUpsert.map(v => v.id);
                const idsToDelete = initialVariantIds.filter(id => !currentIds.includes(id));

                if (idsToDelete.length > 0) {
                    const { error: deleteError } = await supabase
                        .from('products')
                        .delete()
                        .in('id', idsToDelete);
                    if (deleteError) throw deleteError;
                }
            } else {
                // In Create Mode, we just insert all (remove the null ids)
                const toInsert = batchData.map(({ id, ...rest }) => rest);
                const { error: insertError } = await supabase
                    .from('products')
                    .insert(toInsert);
                
                if (insertError) throw insertError;
            }

            navigate('/admin/products');
        } catch (error) {
            console.error('Error saving product group:', error);
            alert('Failed to save product group: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    const inputClass = "w-full px-4 py-2.5 bg-gray-50/50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none focus:bg-white transition-all";

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center gap-3">
                <button
                    onClick={() => navigate('/admin/products')}
                    className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-gray-100 text-gray-500 transition-colors"
                >
                    <ArrowLeft size={18} />
                </button>
                <div>
                    <h2 className="text-xl font-bold text-gray-800">
                        {isEditMode ? 'Edit Product' : 'New Product'}
                    </h2>
                    <p className="text-xs text-gray-400 mt-0.5">{isEditMode ? 'Update product details' : 'Add a new product to your store'}</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
                {/* Image Upload Card */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 block">Product Image</label>
                    <div className="border-2 border-dashed border-gray-200 rounded-2xl p-6 flex flex-col items-center justify-center bg-gray-50/50 hover:bg-gray-50 transition-colors cursor-pointer relative group">
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            disabled={uploading}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                        />
                        {commonFields.image ? (
                            <div className="relative w-full max-w-xs mx-auto">
                                <img
                                    src={commonFields.image}
                                    alt="Preview"
                                    className="w-full h-48 object-contain rounded-xl"
                                />
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        setCommonFields(prev => ({ ...prev, image: '' }));
                                    }}
                                    className="absolute top-2 right-2 w-7 h-7 bg-red-500 text-white rounded-lg flex items-center justify-center hover:bg-red-600 z-10 shadow-md"
                                >
                                    <X size={14} />
                                </button>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center py-4">
                                <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center mb-3 group-hover:bg-primary/10 transition-colors">
                                    {uploading ? (
                                        <div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
                                    ) : (
                                        <ImageIcon size={22} className="text-gray-400 group-hover:text-primary transition-colors" />
                                    )}
                                </div>
                                <span className="text-sm font-medium text-gray-600">
                                    {uploading ? 'Uploading...' : 'Click to upload image'}
                                </span>
                                <span className="text-[11px] text-gray-400 mt-1">PNG, JPG up to 5MB</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Basic Info Card */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Basic Information</h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-gray-600">Product Name *</label>
                            <input required name="name" value={commonFields.name} onChange={handleCommonChange} className={inputClass} placeholder="e.g. Whey Protein" />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-gray-600">Category *</label>
                            <div className="relative">
                                <select required name="category_id" value={commonFields.category_id} onChange={handleCommonChange} className={`${inputClass} appearance-none pr-10`}>
                                    <option value="">Select Category</option>
                                    {categories.map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                                    ))}
                                </select>
                                <ChevronDown size={14} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                            </div>
                        </div>
                        <div className="space-y-1.5 md:col-span-2">
                            <label className="text-xs font-medium text-gray-600">Brand</label>
                            <input name="brand" value={commonFields.brand} onChange={handleCommonChange} className={inputClass} placeholder="e.g. MuscleBlaze" />
                        </div>
                    </div>
                </div>

                {/* Variants Card */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-6">
                    <div className="flex items-center justify-between">
                        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Variants (Weights, Flavours, Pricing)</h3>
                        <button
                            type="button"
                            onClick={handleAddVariant}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 text-primary rounded-xl text-[11px] font-bold hover:bg-primary/20 transition-all border border-primary/5"
                        >
                            <Plus size={14} />
                            Add Variant
                        </button>
                    </div>

                    <div className="space-y-4">
                        {variants.map((variant, index) => (
                            <div key={index} className="p-4 bg-gray-50/50 rounded-2xl border border-gray-100 relative group/variant">
                                {variants.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveVariant(index)}
                                        className="absolute -top-2 -right-2 w-7 h-7 bg-red-50 text-red-500 border border-red-100 rounded-lg flex items-center justify-center hover:bg-red-500 hover:text-white transition-all opacity-0 group-hover/variant:opacity-100 shadow-sm"
                                    >
                                        <X size={14} />
                                    </button>
                                )}
                                <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-gray-400 uppercase">Flavour</label>
                                        <input
                                            value={variant.flavour}
                                            onChange={(e) => handleVariantChange(index, 'flavour', e.target.value)}
                                            className={inputClass}
                                            placeholder="Chocolate"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-gray-400 uppercase">Weight *</label>
                                        <input
                                            required
                                            value={variant.weight}
                                            onChange={(e) => handleVariantChange(index, 'weight', e.target.value)}
                                            className={inputClass}
                                            placeholder="1kg"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-gray-400 uppercase">Servings</label>
                                        <input
                                            type="number"
                                            value={variant.servings}
                                            onChange={(e) => handleVariantChange(index, 'servings', e.target.value)}
                                            className={inputClass}
                                            placeholder="e.g. 30"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-gray-400 uppercase">Price (₹) *</label>
                                        <input
                                            required
                                            type="number"
                                            value={variant.price}
                                            onChange={(e) => handleVariantChange(index, 'price', e.target.value)}
                                            className={inputClass}
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-gray-400 uppercase">Disc. Price</label>
                                        <input
                                            type="number"
                                            value={variant.discounted_price}
                                            onChange={(e) => handleVariantChange(index, 'discounted_price', e.target.value)}
                                            className={inputClass}
                                            placeholder="Optional"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-gray-400 uppercase">Stock *</label>
                                        <input
                                            required
                                            type="number"
                                            value={variant.stock}
                                            onChange={(e) => handleVariantChange(index, 'stock', e.target.value)}
                                            className={inputClass}
                                            placeholder="0"
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Details Card */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Details</h3>

                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-gray-600">Description</label>
                        <textarea name="description" rows={3} value={commonFields.description} onChange={handleCommonChange} className={`${inputClass} resize-none`} placeholder="Describe this product..." />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-gray-600">Key Benefits</label>
                        <textarea name="key_benefits" rows={3} value={commonFields.key_benefits} onChange={handleCommonChange} className={`${inputClass} resize-none`} placeholder="List key benefits..." />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-gray-600">Usage Instructions</label>
                        <textarea name="usage_instructions" rows={2} value={commonFields.usage_instructions} onChange={handleCommonChange} className={`${inputClass} resize-none`} placeholder="How to use..." />
                    </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between pt-2 pb-8">
                    <button
                        type="button"
                        onClick={() => navigate('/admin/products')}
                        className="px-5 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={loading || uploading}
                        className="inline-flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-white px-6 py-2.5 rounded-xl text-sm font-semibold shadow-lg shadow-gray-400/20 hover:shadow-xl hover:shadow-gray-400/30 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-lg"
                    >
                        <Save size={16} />
                        {loading ? 'Saving...' : isEditMode ? 'Update Product' : 'Save Product'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ProductForm;
