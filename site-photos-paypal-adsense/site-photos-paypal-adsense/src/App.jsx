
import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const samplePhotos = [
  {
    id: "p1",
    title: "Coucher de soleil",
    author: "A. Kpé",
    price: 15.0,
    src: "https://images.unsplash.com/photo-1501973801540-537f08ccae7b?q=80&w=1200&auto=format&fit=crop&ixlib=rb-4.0.3&s=1",
    tags: ["nature", "sunset"],
  },
  {
    id: "p2",
    title: "Rue animée",
    author: "G. Kouhoundji",
    price: 10.0,
    src: "https://images.unsplash.com/photo-1467269204594-9661b134dd2b?q=80&w=1200&auto=format&fit=crop&ixlib=rb-4.0.3&s=2",
    tags: ["street", "city"],
  },
  {
    id: "p3",
    title: "Montagnes brumeuses",
    author: "M. Adé",
    price: 20.0,
    src: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=1200&auto=format&fit=crop&ixlib=rb-4.0.3&s=3",
    tags: ["mountain", "nature"],
  },
];

const money = (n) => `${n.toFixed(2)} €`;

export default function App() {
  const [photos, setPhotos] = useState(() => {
    try {
      const saved = localStorage.getItem("ps_photos");
      return saved ? JSON.parse(saved) : samplePhotos;
    } catch (e) {
      return samplePhotos;
    }
  });

  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem("ps_cart");
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      return {};
    }
  });

  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [showAdmin, setShowAdmin] = useState(false);
  const [view, setView] = useState("gallery"); // gallery | cart | checkout

  useEffect(() => {
    localStorage.setItem("ps_photos", JSON.stringify(photos));
  }, [photos]);
  useEffect(() => {
    localStorage.setItem("ps_cart", JSON.stringify(cart));
  }, [cart]);

  const addToCart = (photoId) => {
    setCart((c) => ({ ...c, [photoId]: (c[photoId] || 0) + 1 }));
  };
  const removeFromCart = (photoId) => {
    setCart((c) => {
      const copy = { ...c };
      delete copy[photoId];
      return copy;
    });
  };
  const clearCart = () => setCart({});

  const subtotal = Object.entries(cart).reduce((acc, [id, qty]) => {
    const p = photos.find((x) => x.id === id);
    return acc + (p ? p.price * qty : 0);
  }, 0);

  const handleUpload = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const base = reader.result;
      const newPhoto = {
        id: "p" + Math.random().toString(36).slice(2, 9),
        title: file.name,
        author: "Admin",
        price: 9.99,
        src: base,
        tags: ["upload"],
      };
      setPhotos((s) => [newPhoto, ...s]);
    };
    reader.readAsDataURL(file);
  };

/* PayPal integration (client-side)
   - Replace YOUR_PAYPAL_CLIENT_ID with your PayPal client id (sandbox or live).
   - For production, set up server-side verification (webhooks) to confirm payments before delivering files.
*/
  useEffect(() => {
    if (view !== "checkout") return;
    const existing = document.getElementById("paypal-sdk");
    if (existing) existing.remove();

    const script = document.createElement("script");
    const PAYPAL_CLIENT_ID = "YOUR_PAYPAL_CLIENT_ID"; // <-- replace this
    script.id = "paypal-sdk";
    script.src = `https://www.paypal.com/sdk/js?client-id=${PAYPAL_CLIENT_ID}&currency=EUR`;
    script.async = true;
    script.onload = () => {
      if (!window.paypal) return;
      window.paypal.Buttons({
        style: { layout: "vertical", color: "blue", shape: "rect", label: "pay" },
        createOrder: function (data, actions) {
          return actions.order.create({
            purchase_units: [
              {
                amount: {
                  value: subtotal.toFixed(2),
                },
              },
            ],
          });
        },
        onApprove: function (data, actions) {
          return actions.order.capture().then(function (details) {
            alert("Paiement réussi — merci " + (details.payer?.name?.given_name || "client") + ". Détails: " + details.status);
            clearCart();
            setView("gallery");
          });
        },
        onError: function (err) {
          console.error("PayPal error", err);
          alert("Erreur lors du paiement PayPal.");
        },
        onCancel: function () {
          alert("Paiement annulé.");
        }
      }).render("#paypal-button-container");
    };
    document.body.appendChild(script);
    return () => {
      const el = document.getElementById("paypal-sdk");
      if (el) el.remove();
      const container = document.getElementById("paypal-button-container");
      if (container) container.innerHTML = "";
    };
  }, [view, subtotal]);

  // AdSense placeholder: replace ca-pub-XXXXXXXXXXXXXXXX with your AdSense publisher id
  useEffect(() => {
    // inject adsense script once (does nothing until ads are defined in DOM)
    if (document.getElementById("adsbygoogle-js")) return;
    const s = document.createElement("script");
    s.id = "adsbygoogle-js";
    s.async = true;
    s.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX";
    s.crossOrigin = "anonymous";
    document.head.appendChild(s);
  }, []);

  const filtered = photos.filter(
    (p) =>
      p.title.toLowerCase().includes(query.toLowerCase()) ||
      p.author.toLowerCase().includes(query.toLowerCase()) ||
      p.tags.join(" ").toLowerCase().includes(query.toLowerCase())
  );

  // Free download flow: show ad modal then provide download link
  const [downloading, setDownloading] = useState(null); // photo id being downloaded
  const startFreeDownload = (photo) => {
    setDownloading(photo.id);
    // Show ad modal for 3 seconds (simulate user viewing ad), then provide download
    setTimeout(() => {
      // create a temporary link and trigger download (for base64 or remote URL)
      const link = document.createElement("a");
      link.href = photo.src;
      link.download = photo.title;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setDownloading(null);
      alert("Téléchargement terminé. (Exemple)"); // in prod, record analytics/payment-by-ad views server-side
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white text-gray-900">
      <header className="max-w-6xl mx-auto p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-pink-500 rounded-md flex items-center justify-center text-white font-bold text-lg">PS</div>
          <div>
            <h1 className="text-xl font-semibold">PhotoShop — Boutique de photos</h1>
            <p className="text-sm text-gray-500">Prototype — PayPal + AdSense</p>
          </div>
        </div>

        <nav className="flex items-center gap-3">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher titre, auteur, tag..."
            className="px-3 py-2 border rounded-md text-sm w-64"
          />
          <button
            onClick={() => setView("gallery")}
            className={`px-3 py-2 rounded-md text-sm ${view === "gallery" ? "bg-indigo-600 text-white" : "border"}`}>
            Galerie
          </button>
          <button
            onClick={() => setView("cart")}
            className={`px-3 py-2 rounded-md text-sm ${view === "cart" ? "bg-indigo-600 text-white" : "border"}`}>
            Panier ({Object.keys(cart).length})
          </button>
          <button
            onClick={() => setShowAdmin((s) => !s)}
            className="px-3 py-2 rounded-md text-sm border">
            Admin
          </button>
        </nav>
      </header>

      <main className="max-w-6xl mx-auto p-4">
        <AnimatePresence>
          {showAdmin && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mb-6 p-4 border rounded-md bg-white">
              <h2 className="font-semibold mb-2">Panneau Admin (upload rapide)</h2>
              <div className="flex gap-3 items-center">
                <input type="file" accept="image/*" onChange={handleUpload} />
                <button
                  onClick={() => {
                    localStorage.removeItem("ps_photos");
                    setPhotos(samplePhotos);
                  }}
                  className="px-3 py-1 border rounded-md text-sm">
                  Réinitialiser photos
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {view === "gallery" && (
          <section>
            <h2 className="text-lg font-semibold mb-4">Galerie</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {filtered.map((p) => (
                <motion.article key={p.id} layout whileHover={{ scale: 1.02 }} className="bg-white rounded-md shadow-sm overflow-hidden">
                  <div className="relative">
                    <img src={p.src} alt={p.title} className="w-full h-48 object-cover" />
                    <div className="absolute top-2 right-2 flex gap-2">
                      <button onClick={() => setSelected(p)} className="px-2 py-1 bg-white/80 text-sm rounded-md">Voir</button>
                      <button onClick={() => addToCart(p.id)} className="px-2 py-1 bg-indigo-600 text-white text-sm rounded-md">Ajouter</button>
                      <button onClick={() => startFreeDownload(p)} className="px-2 py-1 bg-green-600 text-white text-sm rounded-md">Télécharger Gratuit</button>
                    </div>
                  </div>
                  <div className="p-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium">{p.title}</h3>
                        <p className="text-xs text-gray-500">par {p.author}</p>
                      </div>
                      <div className="text-sm font-semibold">{money(p.price)}</div>
                    </div>
                    <p className="text-xs text-gray-400 mt-2">Tags: {p.tags.join(", ")}</p>
                  </div>
                </motion.article>
              ))}
            </div>
          </section>
        )}

        {view === "cart" && (
          <section>
            <h2 className="text-lg font-semibold mb-4">Ton panier</h2>
            <div className="bg-white p-4 rounded-md">
              {Object.keys(cart).length === 0 ? (
                <p>Ton panier est vide.</p>
              ) : (
                <div className="flex flex-col gap-3">
                  {Object.entries(cart).map(([id, qty]) => {
                    const p = photos.find((x) => x.id === id);
                    if (!p) return null;
                    return (
                      <div key={id} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <img src={p.src} alt={p.title} className="w-16 h-12 object-cover rounded-sm" />
                          <div>
                            <div className="font-medium">{p.title}</div>
                            <div className="text-xs text-gray-500">par {p.author}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-sm">{qty} × {money(p.price)}</div>
                          <button onClick={() => removeFromCart(id)} className="px-2 py-1 border rounded-md text-sm">Supprimer</button>
                        </div>
                      </div>
                    );
                  })}

                  <div className="flex items-center justify-between mt-4">
                    <div className="text-lg font-semibold">Total: {money(subtotal)}</div>
                    <div className="flex gap-2">
                      <button onClick={() => setView("gallery")} className="px-3 py-2 border rounded-md">Continuer</button>
                      <button onClick={() => setView("checkout")} className="px-3 py-2 bg-indigo-600 text-white rounded-md">Passer à la caisse</button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {view === "checkout" && (
          <section>
            <h2 className="text-lg font-semibold mb-4">Checkout</h2>
            <div className="bg-white p-4 rounded-md">
              <p className="text-sm text-gray-600 mb-4">Payer avec PayPal ou télécharger gratuitement (avec pub). Remplace <code>YOUR_PAYPAL_CLIENT_ID</code> et <code>ca-pub-XXXXXXXXXXXXXXXX</code>.</p>
              <div className="space-y-3">
                <div className="text-lg font-semibold">Total: {money(subtotal)}</div>
                <div id="paypal-button-container"></div>
                <div className="mt-4">
                  <button onClick={() => setView('cart')} className="px-3 py-2 border rounded-md">Retour</button>
                </div>
              </div>
            </div>
          </section>
        )}

        <AnimatePresence>
          {selected && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 flex items-center justify-center p-4">
              <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="bg-white rounded-md max-w-3xl w-full overflow-hidden shadow-lg">
                <div className="flex gap-4">
                  <img src={selected.src} alt={selected.title} className="w-1/2 object-cover h-96" />
                  <div className="p-4 flex-1">
                    <h3 className="text-xl font-semibold">{selected.title}</h3>
                    <p className="text-sm text-gray-500">par {selected.author}</p>
                    <p className="mt-4 text-lg font-bold">{money(selected.price)}</p>
                    <p className="mt-4 text-sm text-gray-600">Tags: {selected.tags.join(", ")}</p>

                    <div className="mt-6 flex gap-2">
                      <button onClick={() => addToCart(selected.id)} className="px-3 py-2 bg-indigo-600 text-white rounded-md">Ajouter au panier</button>
                      <button onClick={() => startFreeDownload(selected)} className="px-3 py-2 bg-green-600 text-white rounded-md">Télécharger Gratuit</button>
                      <button onClick={() => setSelected(null)} className="px-3 py-2 border rounded-md">Fermer</button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Ad modal shown during free download to simulate ad viewing */}
        <AnimatePresence>
          {downloading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
              <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="bg-white rounded-md max-w-xl w-full p-6">
                <h3 className="text-lg font-semibold mb-2">Publicité — chargement du téléchargement</h3>
                <p className="text-sm text-gray-600 mb-4">Ton téléchargement commencera automatiquement après la pub.</p>
                {/* AdSense placeholder block */}
                <div className="mb-4 flex items-center justify-center border rounded p-4">
                  <ins className="adsbygoogle"
                       style={{display:'block', width:'320px', height:'100px'}}
                       data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
                       data-ad-slot="1234567890"></ins>
                </div>
                <p className="text-xs text-gray-400">Remplace le `ca-pub-XXXXXXXXXXXXXXXX` par ton identifiant AdSense.</p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <footer className="mt-8 text-center text-sm text-gray-500">Prototype — pas pour production. Intégrer backend, webhooks PayPal et la validation AdSense pour la monétisation réelle.</footer>
      </main>
    </div>
  );
}
