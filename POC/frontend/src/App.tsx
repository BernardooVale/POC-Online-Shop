import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { 
  ShoppingBag, 
  Plus, 
  Minus, 
  X, 
  CheckCircle2, 
  Loader2, 
  ShoppingCart, 
  Trash2, 
  AlertCircle, 
  Search, 
  WifiOff, 
  RefreshCw, 
  Languages 
} from 'lucide-react';
import { translations } from './utils/translations';

const animationStyles = `
  @keyframes shake {
    0%, 100% { transform: scale(1); }
    25% { transform: scale(1.1) rotate(-5deg); }
    50% { transform: scale(1.1) rotate(5deg); }
    75% { transform: scale(1.1) rotate(-3deg); }
  }
  .animate-cart-shake {
    animation: shake 0.4s ease-in-out;
  }
  .item-exit {
    transform: translateX(100%);
    opacity: 0;
    transition: all 0.3s ease-in;
  }
`;

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image?: string;
}

interface EnrichedCartItem {
  productId: number;
  name: string;
  price: number;
  quantity: number;
  subtotal: number;
  image?: string;
}

interface CartResponse {
  clientId: string;
  items: EnrichedCartItem[];
}

interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

const MIN_QTY = 1;
const MAX_QTY = 10;
const PAGE_LIMIT = 12;
const TOAST_COOLDOWN = 10000;

export default function App() {
  // --- Estados de UI (Fixado no Dark Mode) ---
  const [language, setLanguage] = useState<'pt' | 'en'>(() => 
    (localStorage.getItem('lang') as 'pt' | 'en') || 'pt'
  );
  
  const t = translations[language];

  // --- Estados da Aplicação ---
  const [products, setProducts] = useState<Product[]>([]);
  const [cartItems, setCartItems] = useState<EnrichedCartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [fetchingMore, setFetchingMore] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  
  // Pesquisa
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  
  // Paginação
  const [nextCursor, setNextCursor] = useState<number | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [fetchError, setFetchError] = useState(false);
  
  const lastToastTime = useRef<number>(0);
  const [cartShake, setCartShake] = useState(false);
  const [removingItemId, setRemovingItemId] = useState<number | null>(null);
  const observerTarget = useRef(null);

  const [clientId] = useState(() => {
    const saved = localStorage.getItem('client_id');
    if (saved) return saved;
    const newId = `client_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem('client_id', newId);
    return newId;
  });

  // --- Efeitos de Persistência e Aplicação forçada do Tema Escuro ---
  useEffect(() => {
    localStorage.setItem('lang', language);
  }, [language]);

  useEffect(() => {
    // Força a classe dark na raíz do documento para manter apenas o modo noturno
    document.documentElement.classList.add('dark');
  }, []);

  // --- Lógica de Debounce para Pesquisa ---
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 400); 
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'success', ignoreCooldown = false) => {
    const now = Date.now();
    if (type === 'error' && !ignoreCooldown && now - lastToastTime.current < TOAST_COOLDOWN) return;
    if (type === 'error') lastToastTime.current = now;

    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  const saveLocalCart = (items: EnrichedCartItem[]) => {
    localStorage.setItem(`cart_${clientId}`, JSON.stringify(items));
    setCartItems(items);
  };

  const getLocalCart = (): EnrichedCartItem[] => {
    const saved = localStorage.getItem(`cart_${clientId}`);
    try { return saved ? JSON.parse(saved) : []; } catch { return []; }
  };

  const syncLocalToServer = async (localItems: EnrichedCartItem[]) => {
    try {
      await fetch(`api/cart`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId }),
      });
      if (localItems.length > 0) {
        const promises = localItems.map(item => 
          fetch(`api/cart`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ clientId, productId: item.productId, quantity: item.quantity }),
          })
        );
        await Promise.all(promises);
      }
    } catch (e) { console.error("Sync error", e); }
  };

  const fetchProducts = useCallback(async (cursor: number | null = null, isManual = false, query = debouncedSearchTerm) => {
    const isInitialLoad = cursor === null;
    
    if (isInitialLoad) setLoading(true);
    else setFetchingMore(true);
    
    setFetchError(false);

    try {
      let url = `api/products?limit=${PAGE_LIMIT}`;
      if (cursor) url += `&cursor=${cursor}`;
      if (query.trim() !== '') url += `&q=${encodeURIComponent(query.trim())}`;

      const response = await fetch(url);
      if (!response.ok) throw new Error();
      
      const data = await response.json();
      
      setProducts(prev => isInitialLoad ? data.items : [...prev, ...data.items]);
      setNextCursor(data.nextCursor);
      setHasMore(data.nextCursor !== null);

      if (isInitialLoad && query === '') {
        localStorage.setItem('products_cache', JSON.stringify(data.items));
      }
    } catch (error) {
      setFetchError(true);
      const cached = localStorage.getItem('products_cache');
      
      if (cached && isInitialLoad && query === '') {
        setProducts(JSON.parse(cached));
        showToast(t.offlineCache, 'info');
      } else {
        showToast(t.errorLoading, 'error', isManual);
      }
    } finally {
      setLoading(false);
      setFetchingMore(false);
    }
  }, [showToast, t, debouncedSearchTerm]);

  useEffect(() => {
    fetchProducts(null, false, debouncedSearchTerm);
  }, [debouncedSearchTerm, fetchProducts]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && hasMore && !fetchingMore && !loading && !fetchError) {
          fetchProducts(nextCursor);
        }
      },
      { threshold: 1.0 }
    );
    if (observerTarget.current) observer.observe(observerTarget.current);
    return () => observer.disconnect();
  }, [hasMore, fetchingMore, loading, nextCursor, fetchProducts, fetchError]);

  const fetchCart = async () => {
    const localItems = getLocalCart();
    setCartItems(localItems);
    try {
      const response = await fetch(`api/cart?clientId=${clientId}`);
      if (response.ok) {
        const data: CartResponse = await response.json();
        const serverItems = data.items || [];
        if (serverItems.length === 0 && localItems.length > 0) {
          await syncLocalToServer(localItems);
        } else if (serverItems.length > 0) {
          saveLocalCart(serverItems);
        }
      }
    } catch (error) { console.log(t.serverOffline); }
  };

  const addToCart = async (product: Product) => {
    const local = getLocalCart();
    const existing = local.find(item => item.productId === product.id);
    const newQty = existing ? existing.quantity + 1 : 1;

    if (newQty > MAX_QTY) {
      showToast(t.limitReached, 'error');
      return;
    }

    setCartShake(true);
    setTimeout(() => setCartShake(false), 400);

    const updatedLocal = existing 
      ? local.map(item => item.productId === product.id ? { ...item, quantity: newQty, subtotal: newQty * item.price } : item)
      : [...local, { productId: product.id, name: product.name, price: product.price, quantity: 1, subtotal: product.price }];
    
    saveLocalCart(updatedLocal);
    showToast(`${product.name} ${t.addedToCart}`);

    try {
      const response = await fetch(`api/cart`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId, productId: product.id, quantity: newQty }),
      });
      if (response.ok) {
        const data: CartResponse = await response.json();
        if (data.items.length < updatedLocal.length) await syncLocalToServer(updatedLocal);
      }
    } catch (error) { }
  };

  const updateQuantity = async (productId: number, newQty: number) => {
    if (newQty < MIN_QTY || newQty > MAX_QTY) return;
    const updatedLocal = cartItems.map(item => 
      item.productId === productId ? { ...item, quantity: newQty, subtotal: newQty * item.price } : item
    );
    saveLocalCart(updatedLocal);
    try {
      await fetch(`api/cart/${productId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId, quantity: newQty }),
      });
    } catch (error) { }
  };

  const removeFromCart = async (productId: number) => {
    setRemovingItemId(productId);
    setTimeout(async () => {
      const updatedLocal = cartItems.filter(item => item.productId !== productId);
      saveLocalCart(updatedLocal);
      setRemovingItemId(null);
      showToast(t.itemRemoved);
      try {
        await fetch(`api/cart/${productId}`, {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ clientId }),
        });
      } catch (error) { }
    }, 300);
  };

  const clearCart = async () => {
    saveLocalCart([]);
    setIsCartOpen(false);
    showToast(t.cartCleared);
    try {
      await fetch(`api/cart`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId }),
      });
    } catch (error) { }
  };

  const handleCheckout = async () => {
    const itemsToCheckout = getLocalCart();
    if (itemsToCheckout.length === 0) return;
    try {
      await syncLocalToServer(itemsToCheckout);
      const response = await fetch(`api/cart/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId }),
      });
      if (response.ok) {
        setOrderPlaced(true);
        saveLocalCart([]);
        setIsCartOpen(false);
        showToast(t.checkout + ' success!');
      } else {
        const errorData = await response.json();
        showToast(errorData.error || t.checkoutError, 'error');
      }
    } catch (error) { showToast(t.noConnectionCheckout, 'error'); }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  // --- Lógica de Filtro: API com Fallback Local se houver erro ---
  const filteredProducts = useMemo(() => {
    // Se houve erro na API e o usuário está pesquisando,
    // filtramos localmente os itens que já foram carregados anteriormente.
    if (fetchError && searchTerm.trim() !== '') {
      return products.filter((product) =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    // Caso contrário, confiamos na lista 'products' que já vem filtrada do servidor (se ok)
    return products;
  }, [products, searchTerm, fetchError]);

  const cartTotal = useMemo(() => cartItems.reduce((acc, item) => acc + item.subtotal, 0), [cartItems]);
  const cartCount = useMemo(() => cartItems.reduce((acc, item) => acc + item.quantity, 0), [cartItems]);

  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 transition-colors">
        <div className="bg-slate-900 p-8 rounded-2xl shadow-xl max-w-md w-full text-center animate-in fade-in zoom-in duration-300 border border-slate-800">
          <CheckCircle2 className="w-20 h-20 text-green-500 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-white mb-2">{t.orderPlaced}</h1>
          <p className="text-slate-400 mb-8">{t.orderSuccess} <strong>{clientId}</strong>.</p>
          <button onClick={() => setOrderPlaced(false)} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-colors shadow-lg shadow-blue-500/20">
            {t.backToStore}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 font-sans text-slate-100 transition-colors">
      <style>{animationStyles}</style>
      
      <header className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 shadow-sm transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 flex-shrink-0">
            <div className="bg-blue-600 p-2 rounded-lg">
              <ShoppingBag className="text-white w-5 h-5 md:w-6 md:h-6" />
            </div>
            <span className="hidden sm:inline text-xl font-bold tracking-tight text-blue-500 uppercase">Online <span className="text-white">Shop</span></span>
          </div>

          <div className="flex-grow max-w-lg relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-slate-700 rounded-full bg-slate-800 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-white"
            />
          </div>

          <div className="flex items-center gap-1 md:gap-3 flex-shrink-0">
            <button 
              onClick={() => setLanguage(l => l === 'pt' ? 'en' : 'pt')}
              className="p-2 text-slate-400 hover:bg-slate-800 rounded-full transition-all flex items-center gap-1"
              title="Trocar Idioma / Switch Language"
            >
              <Languages className="w-5 h-5" />
              <span className="text-[10px] font-bold uppercase">{language}</span>
            </button>

            <div className="w-px h-6 bg-slate-800 mx-1 hidden md:block"></div>

            <button 
              onClick={() => setIsCartOpen(true)}
              className={`relative p-2 text-slate-300 hover:text-blue-400 hover:bg-slate-800 rounded-full transition-all ${cartShake ? 'animate-cart-shake text-blue-600 bg-blue-50/10' : ''}`}
            >
              <ShoppingCart className="w-6 h-6" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-slate-900">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-extrabold text-white">
            {searchTerm ? `${t.resultsFor} "${searchTerm}"` : t.ourProducts}
          </h2>
          <p className="text-slate-400 mt-2">{t.heroText}</p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-10 h-10 text-blue-600 animate-spin mb-4" />
            <p className="text-slate-400">{t.loadingCatalog}</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="bg-slate-900 p-6 rounded-full mb-4">
              <Search className="w-12 h-12 text-slate-700" />
            </div>
            <h3 className="text-lg font-bold text-white">{t.noProducts}</h3>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map((product) => (
                <div key={product.id} className="bg-slate-900 rounded-xl shadow-sm border border-slate-800 overflow-hidden hover:shadow-md transition-all flex flex-col group">
                  <div className="aspect-square bg-slate-800 overflow-hidden relative">
                    <img 
                      src={product.image || `https://placehold.co/400x400/e2e8f0/1e40af?text=${product.name}`} 
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-5 flex flex-col flex-grow">
                    <h3 className="font-bold text-lg text-white mb-1">{product.name}</h3>
                    <p className="text-slate-400 text-sm mb-4 flex-grow line-clamp-2">{product.description}</p>
                    <div className="flex items-center justify-between mt-auto">
                      <span className="text-xl font-black text-blue-400">
                        {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.price)}
                      </span>
                      <button 
                        onClick={() => addToCart(product)}
                        className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg transition-all active:scale-90 shadow-lg shadow-blue-500/20"
                      >
                        <Plus className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div ref={observerTarget} className="w-full min-h-[140px] flex flex-col items-center justify-center mt-8 px-4 text-center pb-12">
              {fetchingMore && !fetchError ? (
                <div className="flex items-center gap-2 text-blue-600 font-medium">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>{t.loadingCatalog}</span>
                </div>
              ) : fetchError ? (
                <div className="bg-red-950/20 border border-red-900/50 p-6 rounded-2xl flex flex-col items-center gap-3 animate-in fade-in slide-in-from-bottom-4 shadow-sm w-full max-w-sm">
                  <div className="flex items-center gap-2 text-red-400 font-bold">
                    <AlertCircle className="w-5 h-5" />
                    <span>{t.connectionLost}</span>
                  </div>
                  <p className="text-sm text-red-400/70">{t.scrollPaused}</p>
                  <button 
                    onClick={() => fetchProducts(nextCursor, true)}
                    className="flex items-center gap-2 bg-red-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-red-700 active:scale-95 transition-all shadow-md mt-2"
                  >
                    <RefreshCw className="w-4 h-4" />
                    {t.tryAgain}
                  </button>
                </div>
              ) : hasMore ? (
                <div className="text-slate-600 text-sm animate-pulse">{t.loadMore}</div>
              ) : (
                <div className="text-slate-600 text-sm font-medium border-t border-slate-800 w-full pt-10">
                  {t.endOfCatalog}
                </div>
              )}
            </div>
          </>
        )}
      </main>

      {/* Sidebar do Carrinho */}
      <div className={`fixed inset-0 z-50 overflow-hidden transition-all duration-300 ${isCartOpen ? 'visible' : 'invisible'}`}>
        <div className={`absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-300 ${isCartOpen ? 'opacity-100' : 'opacity-0'}`} onClick={() => setIsCartOpen(false)} />
        <div className="absolute inset-y-0 right-0 max-w-full flex">
          <div className={`w-screen max-w-md bg-slate-900 shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out ${isCartOpen ? 'translate-x-0' : 'translate-x-full'}`}>
            <div className="flex items-center justify-between p-6 border-b border-slate-800">
              <div className="flex items-center gap-2 text-blue-500">
                <ShoppingCart className="w-5 h-5" />
                <h2 className="text-xl font-bold text-white">{t.cartTitle}</h2>
              </div>
              <div className="flex items-center gap-1">
                {cartItems.length > 0 && (
                  <button onClick={clearCart} className="flex items-center gap-1 p-2 text-red-500 hover:bg-red-950/30 rounded-lg transition-colors text-xs font-bold mr-2">
                    <Trash2 className="w-4 h-4" />
                    <span>{t.clear}</span>
                  </button>
                )}
                <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-400"><X className="w-6 h-6" /></button>
              </div>
            </div>

            <div className="flex-grow overflow-y-auto p-6 space-y-6">
              {cartItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center py-10 opacity-40">
                  <ShoppingBag className="w-12 h-12 mb-4 text-slate-500" />
                  <p className="text-slate-400 font-medium">{t.emptyCart}</p>
                </div>
              ) : (
                cartItems.map((item) => (
                  <div key={item.productId} className={`flex gap-4 group transition-all duration-300 ${removingItemId === item.productId ? 'item-exit' : ''}`}>
                    <div className="w-20 h-20 bg-slate-800 rounded-lg overflow-hidden flex-shrink-0">
                      <img src={`https://placehold.co/100x100/e2e8f0/1e40af?text=${item.name[0]}`} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-grow">
                      <div className="flex justify-between mb-1">
                        <h4 className="font-bold text-white line-clamp-1">{item.name}</h4>
                        <button onClick={() => removeFromCart(item.productId)} className="text-slate-600 hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
                      </div>
                      <div className="text-blue-400 font-bold mb-3">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.price)}</div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center border border-slate-700 rounded-lg overflow-hidden bg-slate-800">
                          <button onClick={() => updateQuantity(item.productId, item.quantity - 1)} disabled={item.quantity <= MIN_QTY} className="p-1.5 hover:bg-slate-700 disabled:opacity-30 transition-colors">
                            <Minus className="w-4 h-4 text-slate-500" />
                          </button>
                          <span className="w-8 text-center text-sm font-bold text-white">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.productId, item.quantity + 1)} disabled={item.quantity >= MAX_QTY} className="p-1.5 hover:bg-slate-700 disabled:opacity-30 transition-colors">
                            <Plus className="w-4 h-4 text-slate-500" />
                          </button>
                        </div>
                        <div className="text-sm font-bold text-white">
                          {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.subtotal)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cartItems.length > 0 && (
              <div className="p-6 border-t border-slate-800 bg-slate-900/50">
                <div className="flex justify-between items-center mb-6">
                  <span className="text-slate-400 font-medium">{t.total}</span>
                  <span className="text-2xl font-black text-blue-400">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(cartTotal)}</span>
                </div>
                <button onClick={handleCheckout} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2">
                  {t.checkout} <CheckCircle2 className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sistema de Toasts */}
      <div className="fixed bottom-6 left-6 z-[60] flex flex-col gap-2 pointer-events-none">
        {toasts.map((toast) => (
          <div 
            key={toast.id} 
            className={`flex items-start gap-3 p-3 pr-4 rounded-xl shadow-lg border w-fit max-w-[260px] pointer-events-auto animate-in slide-in-from-left-4 duration-300 ${
              toast.type === 'success' ? 'bg-slate-900 border-green-900/30 text-green-400' : 
              toast.type === 'error' ? 'bg-slate-900 border-red-900/30 text-red-400' :
              'bg-slate-900 border-blue-900/30 text-blue-300'
            }`}
          >
            <div className="flex-shrink-0 mt-0.5">
              {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-green-500" />}
              {toast.type === 'error' && <AlertCircle className="w-4 h-4 text-red-500" />}
              {toast.type === 'info' && <WifiOff className="w-4 h-4 text-blue-500" />}
            </div>
            <span className="text-xs font-bold leading-tight break-words">{toast.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}