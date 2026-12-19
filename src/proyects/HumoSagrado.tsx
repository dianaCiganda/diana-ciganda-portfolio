
import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import Swal from "sweetalert2";
import "./HumoSagrado.css";

const API_URL = "https://blue-antelope-598493.hostingersite.com";
const IMAGE_BASE_URL = "https://dianaciganda.com.ar";
const WHATSAPP_NUMBER = "5492983351727";

type Product = {
  id: number;
  name: string;
  category: string;
  description: string;
  price: number;
  image?: string | null;
  emoji: string;
  available: boolean;
  stock: number;
};

type ApiProduct = {
  id: number;
  name: string;
  category: string;
  description: string;
  price: number | string;
  image?: string | null;
  available: boolean;
  stock?: number | string | null;
};

type OrderResponse = {
  id: number;
  customerName: string;
  total: number | string;
  status: string;
};

type CustomerData = {
  customerName: string;
  email: string;
  phone: string;
  address: string;
};

// ALERTAS
const showSuccess = (message: string) =>
  Swal.fire({
    icon: "success",
    title: "¡Perfecto!",
    text: message,
    confirmButtonText: "Aceptar",
    confirmButtonColor: "#8b5cf6",
  });

const showError = (message: string) =>
  Swal.fire({
    icon: "error",
    title: "¡Ups!",
    text: message,
    confirmButtonText: "Aceptar",
    confirmButtonColor: "#8b5cf6",
  });

// NORMALIZAR RUTAS DE IMÁGENES
function getImageUrl(image: string): string {
  const cleanImage = image.trim().replace(/\\/g, "/");

  if (!cleanImage) return "";

  if (/^https?:\/\//i.test(cleanImage)) return cleanImage;

  if (cleanImage.startsWith("/images/")) return cleanImage;

  if (cleanImage.startsWith("images/")) return `/${cleanImage}`;

  if (cleanImage.startsWith("/uploads/")) {
    return `${IMAGE_BASE_URL}${cleanImage}`;
  }

  if (cleanImage.startsWith("uploads/")) {
    return `${IMAGE_BASE_URL}/${cleanImage}`;
  }

  return cleanImage;
}

// IMÁGENES LOCALES
function getLocalProductImage(name: string, category: string): string {
  const productName = `${name} ${category}`
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  if (
    productName.includes("almizcle") ||
    productName.includes("amizcle")
  ) {
    return "/images/sahumo-amizcle.jpeg";
  }

  if (productName.includes("lavanda")) {
    return "/images/sahumo-lavanda.jpeg";
  }

  if (productName.includes("palo santo")) {
    return "/images/sahumo-palosanto.jpeg";
  }

  if (
    productName.includes("porta") ||
    productName.includes("cemento")
  ) {
    return "/images/porta-cemento.jpeg";
  }

  if (
    productName.includes("tableta") ||
    productName.includes("defumacion")
  ) {
    return "/images/tabletas-defumacion.jpeg";
  }

  return "";
}

// EMOJIS POR CATEGORÍA
function getEmoji(category: string): string {
  switch (category.toLowerCase()) {
    case "sahumos":
      return "🌿";
    case "accesorios":
      return "🏺";
    case "defumación":
    case "defumacion":
      return "✨";
    default:
      return "🌱";
  }
}

function HumoSagrado({ onBack }: { onBack: () => void }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // CARRITO GUARDADO
  const [cart, setCart] = useState<Product[]>(() => {
    try {
      const savedCart = localStorage.getItem("humo-sagrado-cart");
      return savedCart ? JSON.parse(savedCart) : [];
    } catch {
      return [];
    }
  });

  const [category, setCategory] = useState("Todos");
  const [search, setSearch] = useState("");
  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);

  const [customer, setCustomer] = useState<CustomerData>({
    customerName: "",
    email: "",
    phone: "",
    address: "",
  });

  const [sendingOrder, setSendingOrder] = useState(false);

  // GUARDAR CARRITO
  useEffect(() => {
    localStorage.setItem("humo-sagrado-cart", JSON.stringify(cart));
  }, [cart]);

  // VOLVER AL INICIO
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, []);

  // CARGAR PRODUCTOS
  useEffect(() => {
    let active = true;

    const loadProducts = async () => {
      try {
        setLoading(true);

        const response = await fetch(`${API_URL}/products`, {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("No se pudieron cargar los productos.");
        }

        const data: ApiProduct[] = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("La respuesta del servidor no es válida.");
        }

        const formattedProducts: Product[] = data.map((product) => {
          const savedImage = product.image?.trim();

          const localImage = getLocalProductImage(
            product.name,
            product.category
          );

          const productImage = savedImage
            ? getImageUrl(savedImage)
            : localImage;

          return {
            id: product.id,
            name: product.name,
            category: product.category,
            description: product.description,
            price: Number(product.price),
            image: productImage,
            emoji: getEmoji(product.category),
            available: product.available === true,
            stock: Math.max(0, Number(product.stock ?? 0)),
          };
        });

        if (active) {
          setProducts(formattedProducts);
        }
      } catch (error) {
        if (active) {
          await showError(
            error instanceof Error
              ? error.message
              : "No pudimos conectar con el servidor."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadProducts();

    return () => {
      active = false;
    };
  }, []);

  // DESPLAZAR AL CARRITO
  useEffect(() => {
    if (showCart) {
      document.getElementById("carrito")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [showCart]);

  // CATEGORÍAS
  const categories = [
    "Todos",
    "Sahumos",
    "Accesorios",
    "Defumación",
  ];

  // FILTRAR PRODUCTOS
  const filteredProducts = products.filter((product) => {
    const matchesAvailability = product.available === true;

    const matchesCategory =
      category === "Todos" || product.category === category;

    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesAvailability && matchesCategory && matchesSearch;
  });

  // AGREGAR AL CARRITO
  const addToCart = async (product: Product) => {
    if (!product.available || product.stock <= 0) {
      await showError("Este producto no tiene unidades disponibles.");
      return;
    }

    setCart((previous) => [...previous, product]);

    await showSuccess(
      `${product.name} se agregó correctamente a tu carrito.`
    );
  };

  // QUITAR DEL CARRITO
  const removeFromCart = async (index: number) => {
    const product = cart[index];

    const result = await Swal.fire({
      title: "¿Quitar producto?",
      text: `¿Querés quitar ${product.name} de tu carrito?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, quitar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#64748b",
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    setCart((previous) => previous.filter((_, i) => i !== index));

    await showSuccess("El producto se quitó del carrito.");
  };

  // TOTAL
  const total = cart.reduce(
    (sum, product) => sum + product.price,
    0
  );

  const formatPrice = (price: number) =>
    price.toLocaleString("es-AR", {
      style: "currency",
      currency: "ARS",
      maximumFractionDigits: 0,
    });

  // DATOS DEL CLIENTE
  const handleCustomerChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setCustomer((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // VACIAR CARRITO
  const clearCart = () => {
    setCart([]);
    localStorage.removeItem("humo-sagrado-cart");
    setShowCheckout(false);
    setShowCart(true);
  };

  // REGISTRAR PEDIDO Y ABRIR WHATSAPP
  const submitOrder = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (cart.length === 0) {
      await showError("Agregá al menos un producto antes de continuar.");
      return;
    }

    // Verificar que los productos sigan teniendo stock.
    const currentProducts = await fetch(`${API_URL}/products`, {
      cache: "no-store",
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("No se pudo verificar el stock actual.");
        }

        return (await response.json()) as ApiProduct[];
      })
      .catch(async (error) => {
        await showError(
          error instanceof Error
            ? error.message
            : "No se pudo verificar el stock actual."
        );

        return null;
      });

    if (!currentProducts) return;

    const requestedQuantities = cart.reduce(
      (acc, product) => {
        acc[product.id] = (acc[product.id] || 0) + 1;
        return acc;
      },
      {} as Record<number, number>
    );

    for (const [productId, quantity] of Object.entries(
      requestedQuantities
    )) {
      const currentProduct = currentProducts.find(
        (product) => product.id === Number(productId)
      );

      const currentStock = Number(currentProduct?.stock ?? 0);

      if (
        !currentProduct ||
        currentProduct.available !== true ||
        currentStock < quantity
      ) {
        const productName =
          currentProduct?.name ||
          cart.find((product) => product.id === Number(productId))?.name ||
          "El producto";

        await showError(
          `${productName} ya no tiene suficientes unidades disponibles. Actualizá tu carrito antes de continuar.`
        );

        return;
      }
    }

    const whatsappWindow = window.open("about:blank", "_blank");

    setSendingOrder(true);

    const groupedItems = Object.values(
      cart.reduce(
        (acc, product) => {
          if (!acc[product.id]) {
            acc[product.id] = {
              productId: product.id,
              quantity: 0,
            };
          }

          acc[product.id].quantity += 1;

          return acc;
        },
        {} as Record<number, { productId: number; quantity: number }>
      )
    );

    try {
      const response = await fetch(`${API_URL}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...customer,
          items: groupedItems,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "No pudimos registrar tu solicitud."
        );
      }

      const order = data as OrderResponse;

      const whatsappItems = Object.values(
        cart.reduce(
          (acc, product) => {
            if (!acc[product.id]) {
              acc[product.id] = {
                name: product.name,
                quantity: 0,
                price: product.price,
              };
            }

            acc[product.id].quantity += 1;

            return acc;
          },
          {} as Record<
            number,
            { name: string; quantity: number; price: number }
          >
        )
      );

      const productsMessage = whatsappItems
        .map(
          (item) =>
            `• ${item.name} x ${item.quantity} - ${formatPrice(
              item.price * item.quantity
            )}`
        )
        .join("\n");

      const whatsappMessage = `
🌿 *SOLICITUD DE PEDIDO - HUMO SAGRADO*

📦 Solicitud N.º: #${order.id}

👤 *DATOS DEL CLIENTE*
Nombre: ${customer.customerName}
Email: ${customer.email}
Teléfono: ${customer.phone}
Dirección: ${customer.address}

🛍️ *PRODUCTOS SOLICITADOS*
${productsMessage}

💰 *TOTAL ESTIMADO: ${formatPrice(Number(order.total))}*

¡Hola! Quisiera consultar la disponibilidad de estos productos y coordinar la entrega y el pago.

Entiendo que esta solicitud no confirma una compra.

¡Muchas gracias! 🌿
      `.trim();

      const whatsappUrl =
        `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
          whatsappMessage
        )}`;

      setShowCheckout(false);
      setShowCart(true);

      if (whatsappWindow) {
        whatsappWindow.location.href = whatsappUrl;

        // VACIAR EL CARRITO
        clearCart();

        await Swal.fire({
          icon: "success",
          title: "¡Solicitud registrada!",
          html: `
            <p>¡Gracias por elegir Humo Sagrado!</p>
            <p><strong>Solicitud N.º: #${order.id}</strong></p>
            <p><strong>Total estimado: ${formatPrice(Number(order.total))}</strong></p>
            <p>Ahora podés enviar tu solicitud por WhatsApp para coordinar disponibilidad, entrega y pago.</p>
            <p><strong>La compra todavía no está confirmada.</strong></p>
          `,
          confirmButtonText: "¡Genial!",
          confirmButtonColor: "#8b5cf6",
        });
      } else {
        await Swal.fire({
          icon: "success",
          title: "¡Solicitud registrada!",
          html: `
            <p>¡Gracias por elegir Humo Sagrado!</p>
            <p><strong>Solicitud N.º: #${order.id}</strong></p>
            <p><strong>Total estimado: ${formatPrice(Number(order.total))}</strong></p>
            <p>Ahora te llevaremos a WhatsApp para que puedas enviar tu solicitud y coordinar los detalles.</p>
            <p><strong>La compra todavía no está confirmada.</strong></p>
          `,
          confirmButtonText: "Continuar a WhatsApp",
          confirmButtonColor: "#8b5cf6",
        });

        // VACIAR EL CARRITO Y CONTINUAR A WHATSAPP
        clearCart();
        window.location.href = whatsappUrl;
      }
    } catch (error) {
      if (whatsappWindow && !whatsappWindow.closed) {
        whatsappWindow.close();
      }

      await showError(
        error instanceof Error
          ? error.message
          : "Ocurrió un error al registrar la solicitud."
      );
    } finally {
      setSendingOrder(false);
    }
  };

  return (
    <main className="humo-store">
      <header className="humo-navbar">
        <button onClick={onBack} className="humo-back">
          ← Portfolio
        </button>

        <a href="#catalogo" className="humo-logo">
          HUMO <span>SAGRADO.</span>
        </a>

        <button
          type="button"
          className="humo-cart-button"
          onClick={() => {
            setShowCart(true);
            setShowCheckout(false);
          }}
        >
          🛒 Carrito ({cart.length})
        </button>
      </header>

      {/* PORTADA */}
      <section className="humo-hero">
        <span>AROMAS · NATURALEZA · ARTESANÍA</span>

        <h1>
          El ritual comienza
          <br />
          <em>con un aroma.</em>
        </h1>

        <p>
          Productos artesanales para acompañar tus momentos y transformar tus espacios.
        </p>

        <a href="#catalogo" className="humo-cta">
          Explorar productos ↓
        </a>
      </section>

      {/* CATÁLOGO */}
      <section id="catalogo" className="humo-catalog">
        <div className="humo-heading">
          <span>NUESTRA COLECCIÓN</span>
          <h2>Descubrí nuestros productos</h2>
          <p>Encontrá aromas y objetos para acompañar tus rituales.</p>
        </div>

        <input
          className="humo-search"
          type="text"
          placeholder="Buscar productos..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="humo-filters">
          {categories.map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              className={category === item ? "active" : ""}
            >
              {item}
            </button>
          ))}
        </div>

        {loading && (
          <p className="humo-loading">Cargando productos...</p>
        )}

        {!loading && (
          <>
            <div className="humo-products">
              {filteredProducts.map((product) => {
                const localFallback = getLocalProductImage(
                  product.name,
                  product.category
                );

                const outOfStock = product.stock <= 0;

                return (
                  <article className="humo-product" key={product.id}>
                    <div className="humo-product-image">
                      {product.image && (
                        <img
                          src={product.image}
                          alt={product.name}
                          loading="lazy"
                          onError={(e) => {
                            const img = e.currentTarget;
                            const fallback = img.nextElementSibling as HTMLElement | null;

                            if (
                              localFallback &&
                              img.dataset.fallback !== "used"
                            ) {
                              img.dataset.fallback = "used";
                              img.src = localFallback;
                              return;
                            }

                            img.style.display = "none";

                            if (fallback) {
                              fallback.style.display = "grid";
                            }
                          }}
                        />
                      )}

                      <span
                        className="humo-product-image-fallback"
                        style={{
                          display: product.image ? "none" : "grid",
                        }}
                      >
                        {product.emoji}
                      </span>
                    </div>

                    <div className="humo-product-info">
                      <small>{product.category}</small>
                      <h3>{product.name}</h3>
                      <p>{product.description}</p>

                      <p className="humo-stock">
                        {outOfStock
                          ? "Sin stock"
                          : `Stock disponible: ${product.stock} ${
                              product.stock === 1 ? "unidad" : "unidades"
                            }`}
                      </p>

                      <div className="humo-product-footer">
                        <strong>{formatPrice(product.price)}</strong>

                        <button
                          type="button"
                          onClick={() => addToCart(product)}
                          disabled={outOfStock}
                        >
                          {outOfStock ? "Sin stock" : "+ Agregar"}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {filteredProducts.length === 0 && (
              <p className="humo-empty">
                {products.filter((product) => product.available).length === 0
                  ? "Actualmente no hay productos disponibles."
                  : "No encontramos productos."}
              </p>
            )}
          </>
        )}
      </section>

      {/* CARRITO */}
      {showCart && (
        <section id="carrito" className="humo-cart-section">
          <div className="humo-cart-section-heading">
            <div>
              <span>HUMO SAGRADO</span>
              <h2>Tu carrito</h2>
            </div>

            <button
              type="button"
              className="humo-form-back"
              onClick={() => {
                setShowCart(false);
                setShowCheckout(false);

                document.getElementById("catalogo")?.scrollIntoView({
                  behavior: "smooth",
                });
              }}
            >
              Seguir comprando
            </button>
          </div>

          <div className="humo-cart-content">
            {cart.length === 0 ? (
              <p className="humo-empty-cart">Tu carrito está vacío.</p>
            ) : (
              cart.map((product, index) => (
                <div
                  className="humo-cart-item"
                  key={`${product.id}-${index}`}
                >
                  <div>
                    <strong>{product.name}</strong>
                    <p>{formatPrice(product.price)}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(index)}
                  >
                    Quitar
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="humo-cart-total">
            <span>Total estimado</span>
            <strong>{formatPrice(total)}</strong>
          </div>

          {!showCheckout && (
            <button
              type="button"
              className="humo-checkout"
              disabled={cart.length === 0}
              onClick={() => setShowCheckout(true)}
            >
              Continuar con el pedido
            </button>
          )}

          {showCheckout && cart.length > 0 && (
            <form className="humo-checkout-form" onSubmit={submitOrder}>
              <div className="humo-form-heading">
                <span>UN PASO MÁS</span>
                <h3>Datos para tu pedido</h3>
                <p>
                  Completá tus datos para enviarnos tu solicitud. Nos comunicaremos
                  con vos para confirmar disponibilidad, coordinar la entrega y
                  acordar el pago.
                </p>
              </div>

              <div className="humo-form-group">
                <label htmlFor="customerName">Nombre completo</label>
                <input
                  id="customerName"
                  name="customerName"
                  type="text"
                  placeholder="Tu nombre y apellido"
                  value={customer.customerName}
                  onChange={handleCustomerChange}
                  required
                  maxLength={100}
                />
              </div>

              <div className="humo-form-group">
                <label htmlFor="email">Correo electrónico</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="tu@email.com"
                  value={customer.email}
                  onChange={handleCustomerChange}
                  required
                  maxLength={150}
                />
              </div>

              <div className="humo-form-group">
                <label htmlFor="phone">Teléfono</label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="Tu número de teléfono"
                  value={customer.phone}
                  onChange={handleCustomerChange}
                  required
                  maxLength={30}
                />
              </div>

              <div className="humo-form-group">
                <label htmlFor="address">Dirección de entrega</label>
                <input
                  id="address"
                  name="address"
                  type="text"
                  placeholder="Calle, número y localidad"
                  value={customer.address}
                  onChange={handleCustomerChange}
                  required
                />
              </div>

              <div className="humo-checkout-actions">
                <button
                  type="submit"
                  className="humo-checkout"
                  disabled={sendingOrder}
                >
                  {sendingOrder
                    ? "Preparando solicitud..."
                    : "Enviar pedido por WhatsApp"}
                </button>

                <button
                  type="button"
                  className="humo-form-back"
                  onClick={() => setShowCheckout(false)}
                  disabled={sendingOrder}
                >
                  Volver al carrito
                </button>
              </div>

              <p className="humo-success-note">
                <span>ℹ️</span> Tu solicitud no representa una compra confirmada.
                Nos contactaremos por WhatsApp para coordinar los detalles.
              </p>
            </form>
          )}
        </section>
      )}

      {/* PIE DE PÁGINA */}
      <footer className="humo-footer">
        <h2>HUMO SAGRADO.</h2>
        <p>Hecho artesanalmente, con dedicación.</p>
        <small>© 2026 Humo Sagrado</small>

        <a href="/humo-sagrado/admin" className="humo-admin-link">
          Administrar
        </a>
      </footer>
    </main>
  );
}

export default HumoSagrado;
