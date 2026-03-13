import React, { useState, useEffect } from 'react';
import { Search, Filter, Plus, Edit2, Trash2, Image as ImageIcon, Upload, RefreshCw } from 'lucide-react';
import { collection, onSnapshot, query, orderBy, addDoc, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { MOCK_PRODUCTS } from '../../data/products';

export const ProductsManagement = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [stock, setStock] = useState('');
  const [image, setImage] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const productsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setProducts(productsData);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching products:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const syncMockData = async () => {
    if (window.confirm('Are you sure you want to sync mock products to Firestore?')) {
      try {
        setIsLoading(true);
        for (const product of MOCK_PRODUCTS) {
          await addDoc(collection(db, 'products'), {
            ...product,
            createdAt: new Date().toISOString(),
          });
        }
        alert('Sync complete!');
      } catch (error) {
        console.error("Error syncing products:", error);
        alert("Failed to sync products.");
      } finally {
        setIsLoading(false);
      }
    }
  };

  const filteredProducts = products.filter(product => 
    (product.name && product.name.toLowerCase().includes(searchTerm.toLowerCase())) || 
    (product.category && product.category.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      try {
        const file = e.target.files[0];
        setImageFile(file);
        
        // Show temporary local preview instantly
        const objectUrl = URL.createObjectURL(file);
        setImage(objectUrl);
      } catch (err) {
        console.error("Error reading file:", err);
      }
    }
  };

  const resizeImage = (file: File, maxWidth: number = 800): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          if (width > maxWidth) {
            height *= maxWidth / width;
            width = maxWidth;
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.8)); // 80% quality JPEG
        };
      };
    });
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsUploading(true);
      let imageUrl = image;

      // Upload image as Base64 string if a new file was selected
      if (imageFile) {
        imageUrl = await resizeImage(imageFile);
      }

      const productData = {
        name,
        description,
        price: Number(price),
        category,
        stock: Number(stock),
        image: imageUrl,
        updatedAt: new Date().toISOString(),
      };

      if (editingProduct) {
        await updateDoc(doc(db, 'products', editingProduct.id), productData);
      } else {
        await addDoc(collection(db, 'products'), {
          ...productData,
          createdAt: new Date().toISOString(),
        });
      }

      setIsAdding(false);
      setEditingProduct(null);
      resetForm();
    } catch (error) {
      console.error("Error saving product:", error);
      alert("Failed to save product.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await deleteDoc(doc(db, 'products', id));
      } catch (error) {
        console.error("Error deleting product:", error);
        alert("Failed to delete product.");
      }
    }
  };

  const handleEditProduct = (product: any) => {
    setEditingProduct(product);
    setName(product.name);
    setDescription(product.description || '');
    setPrice(product.price.toString());
    setCategory(product.category);
    setStock(product.stock?.toString() || '0');
    setImage(product.image || '');
    setImageFile(null);
    setIsAdding(true);
  };

  const resetForm = () => {
    setName('');
    setDescription('');
    setPrice('');
    setCategory('');
    setStock('');
    setImage('');
    setImageFile(null);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E5E5E5] shadow-sm overflow-hidden">
      <div className="p-6 border-b border-[#E5E5E5] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-xl font-bold">Products Management</h3>
          <p className="text-sm text-[#666666]">Add, edit, or remove cakes</p>
        </div>
        <div className="flex gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#999999]" size={16} />
            <input 
              type="text" 
              placeholder="Search products..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-[#F7F7F9] rounded-xl text-sm border border-transparent focus:border-[#1A1A1A] focus:bg-white transition-all outline-none"
            />
          </div>
          <button className="p-2 bg-[#F7F7F9] rounded-xl text-[#666666] hover:text-[#1A1A1A] hover:bg-[#F0F0F0] transition-colors border border-transparent" onClick={syncMockData} title="Sync Mock Data">
            <RefreshCw size={20} />
          </button>
          <button className="p-2 bg-[#F7F7F9] rounded-xl text-[#666666] hover:text-[#1A1A1A] hover:bg-[#F0F0F0] transition-colors border border-transparent">
            <Filter size={20} />
          </button>
          <button 
            onClick={() => {
              resetForm();
              setEditingProduct(null);
              setIsAdding(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-[#1A1A1A] text-white rounded-xl text-sm font-medium hover:bg-black transition-colors"
          >
            <Plus size={18} />
            Add Cake
          </button>
        </div>
      </div>
      
      {isAdding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-opacity">
          <div className="bg-white rounded-3xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl relative">
            <h4 className="font-serif font-bold text-2xl text-[#1A1A1A] mb-8">{editingProduct ? 'Edit Product' : 'Add New Product'}</h4>
            
            <form onSubmit={handleSaveProduct} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-[#666666] uppercase tracking-wider mb-2">Product Name</label>
                  <input required placeholder="e.g. Chocolate Cake" type="text" value={name} onChange={e => setName(e.target.value)} className="w-full p-4 bg-[#F7F7F9] border border-transparent focus:border-[#1A1A1A] focus:bg-white rounded-xl outline-none transition-all" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#666666] uppercase tracking-wider mb-2">Category</label>
                  <input required placeholder="e.g. Desserts" type="text" value={category} onChange={e => setCategory(e.target.value)} className="w-full p-4 bg-[#F7F7F9] border border-transparent focus:border-[#1A1A1A] focus:bg-white rounded-xl outline-none transition-all" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#666666] uppercase tracking-wider mb-2">Price (UZS)</label>
                  <input required placeholder="0" type="number" min="0" value={price} onChange={e => setPrice(e.target.value)} className="w-full p-4 bg-[#F7F7F9] border border-transparent focus:border-[#1A1A1A] focus:bg-white rounded-xl outline-none transition-all" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#666666] uppercase tracking-wider mb-2">Stock</label>
                  <input required placeholder="0" type="number" min="0" value={stock} onChange={e => setStock(e.target.value)} className="w-full p-4 bg-[#F7F7F9] border border-transparent focus:border-[#1A1A1A] focus:bg-white rounded-xl outline-none transition-all" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[#666666] uppercase tracking-wider mb-2">Description</label>
                  <textarea required placeholder="Write a short description..." value={description} onChange={e => setDescription(e.target.value)} className="w-full p-4 bg-[#F7F7F9] border border-transparent focus:border-[#1A1A1A] focus:bg-white rounded-xl outline-none transition-all resize-none" rows={4} />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[#666666] uppercase tracking-wider mb-2">Product Image</label>
                  <div className="flex items-center gap-6">
                    {image ? (
                      <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-[#E5E5E5] shrink-0 bg-[#F7F7F9] flex items-center justify-center">
                        <img src={image} alt="Preview" className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-dashed border-[#CCCCCC] shrink-0 bg-[#F7F7F9] flex items-center justify-center text-[#999999]">
                        <ImageIcon size={32} />
                      </div>
                    )}
                    <div className="flex-1">
                      <input 
                        type="file" 
                        accept="image/jpeg, image/png, image/webp" 
                        onChange={handleImageChange} 
                        className="hidden" 
                        id="product-image-upload"
                      />
                      <label 
                        htmlFor="product-image-upload"
                        className="flex flex-col items-center justify-center gap-2 w-full p-6 border-2 border-dashed border-[#CCCCCC] rounded-2xl cursor-pointer hover:border-[#1A1A1A] hover:bg-gray-50 transition-colors text-[#666666]"
                      >
                        <Upload size={24} className="text-[#1A1A1A]" />
                        <span className="font-medium text-[#1A1A1A]">{imageFile ? imageFile.name : 'Click to upload image'}</span>
                        <span className="text-xs text-[#999999]">JPG, PNG, WEBP up to 5MB</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end gap-3 pt-6 border-t border-[#E5E5E5]">
                <button type="button" onClick={() => setIsAdding(false)} className="px-6 py-3 font-bold text-[#666666] hover:bg-[#F0F0F0] rounded-xl transition-colors" disabled={isUploading}>
                  Cancel
                </button>
                <button type="submit" className="px-6 py-3 font-bold text-white bg-[#1A1A1A] hover:bg-black shadow-lg hover:shadow-xl rounded-xl transition-all disabled:opacity-50 disabled:shadow-none flex items-center gap-2" disabled={isUploading}>
                  {isUploading ? (
                    <>
                      <RefreshCw size={18} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Save Product'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F7F7F9] text-[#666666] text-xs font-bold uppercase tracking-widest border-b border-[#E5E5E5]">
              <th className="px-6 py-4 font-medium">Product</th>
              <th className="px-6 py-4 font-medium">Category</th>
              <th className="px-6 py-4 font-medium">Price</th>
              <th className="px-6 py-4 font-medium">Stock</th>
              <th className="px-6 py-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E5E5]">
            {isLoading ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-[#666666]">
                  Loading products...
                </td>
              </tr>
            ) : filteredProducts.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-[#666666]">
                  No products found matching your search.
                </td>
              </tr>
            ) : (
              filteredProducts.map((product) => (
                <tr key={product.id} className="hover:bg-[#F7F7F9]/50 transition-colors">
                  <td className="px-6 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-2xl bg-[#F7F7F9] border border-[#E5E5E5] flex items-center justify-center text-[#999999] overflow-hidden shrink-0 shadow-sm">
                        {product.image ? (
                          <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                        ) : (
                          <ImageIcon size={24} />
                        )}
                      </div>
                      <div>
                        <div className="font-bold text-[15px] text-[#1A1A1A] mb-1">{product.name}</div>
                        <div className="text-xs text-[#666666] line-clamp-2 max-w-[250px] leading-relaxed">{product.description}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-6">
                    <span className="inline-flex items-center px-3 py-1.5 bg-blue-50 text-blue-700 text-xs font-bold rounded-lg border border-blue-100">
                      {product.category}
                    </span>
                  </td>
                  <td className="px-6 py-6 font-bold text-[#1A1A1A] whitespace-nowrap">
                    {product.price.toLocaleString('uz-UZ')} <span className="text-xs text-[#999999] font-medium ml-1">UZS</span>
                  </td>
                  <td className="px-6 py-6">
                    <div className="flex items-center gap-2">
                      <div className={`w-2.5 h-2.5 rounded-full shadow-sm ${product.stock > 10 ? 'bg-green-500 shadow-green-500/30' : product.stock > 0 ? 'bg-orange-500 shadow-orange-500/30' : 'bg-red-500 shadow-red-500/30'}`} />
                      <span className={`text-sm font-bold ${product.stock > 10 ? 'text-green-700' : product.stock > 0 ? 'text-orange-700' : 'text-red-700'}`}>
                        {product.stock > 10 ? `${product.stock} in stock` : product.stock > 0 ? `Low (${product.stock})` : 'Out of Stock'}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => handleEditProduct(product)} className="p-2.5 bg-white border border-[#E5E5E5] text-[#666666] hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 transition-all rounded-xl shadow-sm tooltip" title="Edit Product">
                        <Edit2 size={18} />
                      </button>
                      <button onClick={() => handleDeleteProduct(product.id)} className="p-2.5 bg-white border border-[#E5E5E5] text-[#666666] hover:text-red-600 hover:border-red-200 hover:bg-red-50 transition-all rounded-xl shadow-sm tooltip" title="Delete Product">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
