// components/ProductDetails.jsx
import React, { useState } from "react";
import { useParams } from "react-router-dom";
import { Minus, Plus, ShoppingCart } from "lucide-react";

const ProductDetails = () => {
  const { id } = useParams();
  const [quantity, setQuantity] = useState(1);

  // Validate product ID
  const productId = parseInt(id, 10);
  if (isNaN(productId)) {
    return <div className="text-center text-red-500">Invalid Product ID</div>;
  }

  // Mock product data
  const product = {
    id: productId,
    name: "Sample Product",
    price: 29.99,
    description:
      "Detailed product description goes here. This is a longer description that provides more information about the product's features and benefits.",
    category: "electronics",
    image: "https://via.placeholder.com/600x400", // Updated placeholder image
    stock: 10,
    specifications: [
      { label: "Brand", value: "BrandName" },
      { label: "Weight", value: "0.5 kg" },
      { label: "Dimensions", value: "10 x 5 x 3 inches" },
    ],
  };

  // Handle quantity changes
  const handleQuantityChange = (delta) => {
    const newQuantity = quantity + delta;
    if (newQuantity >= 1 && newQuantity <= product.stock) {
      setQuantity(newQuantity);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Product Image */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              {product.name}
            </h1>
            <p className="text-2xl text-emerald-600 font-semibold mt-2">
              ${product.price.toFixed(2)}
            </p>
          </div>

          <p className="text-gray-600">{product.description}</p>

          {/* Quantity Selector */}
          <div className="flex items-center space-x-4">
            <span className="text-gray-700">Quantity:</span>
            <div className="flex items-center border rounded-md">
              <button
                onClick={() => handleQuantityChange(-1)}
                className="p-2 hover:bg-gray-100"
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
              >
                <Minus size={20} />
              </button>
              <span className="px-4 py-2 border-x">{quantity}</span>
              <button
                onClick={() => handleQuantityChange(1)}
                className="p-2 hover:bg-gray-100"
                disabled={quantity >= product.stock}
                aria-label="Increase quantity"
              >
                <Plus size={20} />
              </button>
            </div>
            <span className="text-gray-500">({product.stock} available)</span>
          </div>

          {/* Add to Cart Button */}
          <button
            className="w-full bg-emerald-600 text-white py-3 rounded-lg hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2"
            aria-label="Add to Cart"
          >
            <ShoppingCart size={20} />
            Add to Cart
          </button>

          {/* Specifications */}
          <div className="border-t pt-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Specifications
            </h2>
            <div className="space-y-2">
              {product.specifications.map((spec, index) => (
                <div key={index} className="flex">
                  <span className="w-1/3 text-gray-600">{spec.label}:</span>
                  <span className="w-2/3 text-gray-800">{spec.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
