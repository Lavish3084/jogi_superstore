import React, { useState } from 'react';
import { ShoppingCart } from 'lucide-react';
import { motion } from 'framer-motion';

const ProductCard = ({ group, index, useCart, navigate }) => {
  const [selectedVariant, setSelectedVariant] = useState(group.variants[0]);
  const { state, dispatch } = useCart();

  const cartItem = state.items.find(item => item.id === selectedVariant.id);
  const displayPrice = selectedVariant.discounted_price || selectedVariant.price;
  const hasDiscount = selectedVariant.discounted_price && selectedVariant.discounted_price < selectedVariant.price;
  const isOutOfStock = selectedVariant.stock <= 0;

  // Derive unique flavours and weights for the current selection
  const flavours = Array.from(new Set(group.variants.map(v => v.flavour).filter(Boolean)));
  const weightsForCurrentFlavour = group.variants
    .filter(v => v.flavour === selectedVariant.flavour)
    .sort((a, b) => {
      const getNum = (s) => parseFloat(s?.replace(/[^0-9.]/g, '') || 0);
      return getNum(a.weight) - getNum(b.weight);
    });

  const handleFlavourChange = (flavour) => {
    const firstWithFlavour = group.variants.find(v => v.flavour === flavour);
    if (firstWithFlavour) setSelectedVariant(firstWithFlavour);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 10 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="h-full"
    >
      <div
        className={`group bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-xl hover:shadow-gray-200/50 hover:border-primary/20 transition-all duration-300 relative h-full flex flex-col ${isOutOfStock ? 'opacity-75' : ''}`}
      >
        <div onClick={() => navigate(`/products/${selectedVariant.id}`)} className="cursor-pointer flex flex-col h-full">
          {/* Image Area */}
          <div className="relative bg-gray-50/80 p-4 flex items-center justify-center h-36 sm:h-40">
            <img
              src={selectedVariant.image}
              alt={selectedVariant.name}
              className={`max-h-full object-contain group-hover:scale-110 transition-transform duration-500 select-none ${isOutOfStock ? 'grayscale opacity-50' : ''}`}
            />
            {hasDiscount && !isOutOfStock && (
              <span className="absolute top-2 left-2 bg-red-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-md">
                {Math.round(((selectedVariant.price - selectedVariant.discounted_price) / selectedVariant.price) * 100)}% OFF
              </span>
            )}
            {isOutOfStock && (
              <div className="absolute inset-0 bg-white/40 backdrop-blur-[1px] flex items-center justify-center">
                <span className="bg-gray-800 text-white text-[10px] font-bold px-2 py-1 rounded-lg uppercase tracking-wider">Out of Stock</span>
              </div>
            )}
          </div>

          {/* Info */}
          <div className="p-3 space-y-1.5 flex-grow">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
               {selectedVariant.brand && <span className="text-primary/60">{selectedVariant.brand}</span>}
               <div className="flex items-center gap-1.5">
                 {selectedVariant.servings && (
                   <span className="text-primary bg-primary/5 px-1.5 py-0.5 rounded border border-primary/10">
                     {selectedVariant.servings} Servings
                   </span>
                 )}
                 {selectedVariant.flavour && <span className="text-gray-400">{selectedVariant.flavour}</span>}
               </div>
            </div>
            <h3 className="text-xs sm:text-sm font-semibold text-gray-800 line-clamp-2 leading-tight h-8 sm:h-10">
              {selectedVariant.name}
            </h3>

            <div className="flex items-center justify-between pt-1">
              <div>
                <span className="text-sm font-bold text-gray-900">₹{displayPrice}</span>
                {hasDiscount && (
                  <span className="text-[10px] text-gray-400 line-through ml-1">₹{selectedVariant.price}</span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="p-3 pt-0 space-y-3">
          {/* Variant Selectors */}
          <div className="space-y-1.5 min-h-[50px]">
            {flavours.length > 1 && (
              <div className="flex flex-wrap gap-1">
                {flavours.map((f) => (
                  <button
                    key={f}
                    onClick={(e) => { e.stopPropagation(); handleFlavourChange(f); }}
                    className={`px-2 py-0.5 rounded-md text-[8px] font-black transition-all border ${selectedVariant.flavour === f
                      ? 'bg-gray-800 text-white border-gray-800 shadow-sm'
                      : 'bg-gray-50 text-gray-500 border-gray-100 hover:border-gray-200'
                      }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            )}

            {weightsForCurrentFlavour.length > 1 && (
              <div className="flex flex-wrap gap-1">
                {weightsForCurrentFlavour.map((v) => (
                  <button
                    key={v.id}
                    onClick={(e) => { e.stopPropagation(); setSelectedVariant(v); }}
                    className={`px-2 py-0.5 rounded-md text-[9px] font-bold transition-all border ${selectedVariant.id === v.id
                      ? 'bg-primary text-white border-primary shadow-sm shadow-primary/20'
                      : 'bg-gray-50 text-gray-500 border-gray-100 hover:border-gray-200'
                      }`}
                  >
                    {v.weight}
                  </button>
                ))}
              </div>
            )}
            
            {weightsForCurrentFlavour.length === 1 && selectedVariant.weight && (
              <span className="text-[10px] text-gray-400 font-medium">{selectedVariant.weight}</span>
            )}
          </div>

          <div className="w-full">
            {isOutOfStock ? (
              <button disabled className="w-full py-1.5 text-[11px] font-bold text-gray-400 bg-gray-100 rounded-lg cursor-not-allowed uppercase">SOLD</button>
            ) : cartItem ? (
              <div className="flex items-center justify-between bg-primary/5 border border-primary/20 rounded-lg overflow-hidden h-8">
                <button
                  onClick={(e) => { e.stopPropagation(); dispatch({ type: 'DECREASE_QUANTITY', payload: selectedVariant.id }); }}
                  className="w-8 h-full flex items-center justify-center text-primary hover:bg-primary/10 font-bold text-sm"
                >−</button>
                <span className="flex-1 text-center text-xs font-bold text-primary">
                  {cartItem.quantity}
                </span>
                <button
                  onClick={(e) => { e.stopPropagation(); dispatch({ type: 'INCREASE_QUANTITY', payload: selectedVariant.id }); }}
                  className="w-8 h-full flex items-center justify-center text-primary hover:bg-primary/10 font-bold text-sm"
                >+</button>
              </div>
            ) : (
              <button
                onClick={(e) => { e.stopPropagation(); dispatch({ type: 'ADD_ITEM', payload: selectedVariant }); }}
                className="w-full py-1.5 text-[11px] font-bold text-white bg-gray-900 rounded-lg shadow-md shadow-gray-200 hover:bg-gray-800 transition-all uppercase"
              >
                ADD
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;
