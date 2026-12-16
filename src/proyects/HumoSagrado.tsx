import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import "./HumoSagrado.css";

const API_URL = "https://blue-antelope-598493.hostingersite.com";
const WHATSAPP_NUMBER = "5492983351727";

// TIPOS
type Product = {
  id: number;
  name: string;
  category: string;
  description: string;
  price: number;
  image?: string | null;
  emoji: string;
  available: boolean;
};

type ApiProduct = {
  id: number;
  name: string;
  category: string;
  description: string;
  price: number | string;
  image?: string | null;
  available: boolean;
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

// IMÁGENES LOCALES
function getLocalProductImage(
  name: string,
  category: string
): string {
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
  // ESTADOS
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [cart, setCart] = useState<Product[]>([]);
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
  const [orderError, setOrderError] = useState("");
  const [orderSuccess, setOrderSuccess] =
    useState<OrderResponse | null>(null);

  // VOLVER AL INICIO AL ABRIR LA TIENDA
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, []);

  // CARGAR PRODUCTOS DESDE EL BACKEND
  useEffect(() => {
    let active = true;

    const loadProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/products`, {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("No se pudieron cargar los productos.");
        }

        const data: ApiProduct[] = await response.json();

        const formattedProducts: Product[] = data.map((product) => {
          const image = product.image?.trim();

          let productImage = "";

          if (image?.startsWith("/uploads/")) {
            productImage = `${API_URL}${image}`;
          } else {
            productImage =
              image ||
              getLocalProductImage(
                product.name,
                product.category
              );
          }

          return {
            id: product.id,
            name: product.name,
            category: product.category,
            description: product.description,
            price: Number(product.price),
            image: productImage,
            emoji: getEmoji(product.category),

            // SOLO ES DISPONIBLE SI EL BACKEND ENVÍA TRUE
            available: product.available === true,
          };
        });

        if (active) {
          setProducts(formattedProducts);
        }
      } catch {
        if (active) {
          setError(
            "No pudimos conectar con el servidor. Comprobá que el backend esté funcionando."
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

  // DESPLAZAR HASTA EL CARRITO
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
  // NUNCA MOSTRAR PRODUCTOS DESACTIVADOS
  const filteredProducts = products.filter((product) => {
    const matchesAvailability = product.available === true;

    const matchesCategory =
      category === "Todos" || product.category === category;

    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase());

    return (
      matchesAvailability &&
      matchesCategory &&
      matchesSearch
    );
  });

  // AGREGAR AL CARRITO
  const addToCart = (product: Product) => {
    if (!product.available) return;

    setCart((previous) => [...previous, product]);
    setOrderSuccess(null);
    setOrderError("");
  };

  // QUITAR DEL CARRITO
  const removeFromCart = (index: number) => {
    setCart((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  // CALCULAR TOTAL
  const total = cart.reduce(
    (sum, product) => sum + product.price,
    0
  );

  // FORMATO DE PRECIOS
  const formatPrice = (price: number) =>
    price.toLocaleString("es-AR", {
      style: "currency",
      currency: "ARS",
      maximumFractionDigits: 0,
    });

  // ACTUALIZAR DATOS DEL CLIENTE
  const handleCustomerChange = (
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = e.target;

    setCustomer((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // REGISTRAR PEDIDO Y ABRIR WHATSAPP
  const submitOrder = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (cart.length === 0) {
      setOrderError("Tu carrito está vacío.");
      return;
    }

    const whatsappWindow = window.open("about:blank", "_blank");

    setSendingOrder(true);
    setOrderError("");

    const groupedItems = Object.values(
      cart.reduce((acc, product) => {
        if (!acc[product.id]) {
          acc[product.id] = {
            productId: product.id,
            quantity: 0,
          };
        }

        acc[product.id].quantity += 1;

        return acc;
      }, {} as Record<number, {
        productId: number;
        quantity: number;
      }>)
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
          data.message || "No pudimos registrar tu pedido."
        );
      }

      const order = data as OrderResponse;

      const whatsappItems = Object.values(
        cart.reduce((acc, product) => {
          if (!acc[product.id]) {
            acc[product.id] = {
              name: product.name,
              quantity: 0,
              price: product.price,
            };
          }

          acc[product.id].quantity += 1;

          return acc;
        }, {} as Record<number, {
          name: string;
          quantity: number;
          price: number;
        }>)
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
🌿 *NUEVO PEDIDO - HUMO SAGRADO*

📦 Pedido N.º: #${order.id}

👤 *DATOS DEL CLIENTE*
Nombre: ${customer.customerName}
Email: ${customer.email}
Teléfono: ${customer.phone}
Dirección: ${customer.address}

🛍️ *PRODUCTOS*
${productsMessage}

💰 *TOTAL: ${formatPrice(Number(order.total))}*

¡Hola! Quiero confirmar este pedido. 🌿
      `.trim();

      const whatsappUrl =
        `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
          whatsappMessage
        )}`;

      setOrderSuccess(order);
      setCart([]);

      setCustomer({
        customerName: "",
        email: "",
        phone: "",
        address: "",
      });

      setShowCheckout(false);
      setShowCart(false);

      if (whatsappWindow) {
        whatsappWindow.location.href = whatsappUrl;
      } else {
        window.location.href = whatsappUrl;
      }
    } catch (error) {
      if (whatsappWindow && !whatsappWindow.closed) {
        whatsappWindow.close();
      }

      setOrderError(
        error instanceof Error
          ? error.message
          : "Ocurrió un error al enviar el pedido."
      );
    } finally {
      setSendingOrder(false);
    }
  };

  return (
    <main className="humo-store">
      {/* BARRA DE NAVEGACIÓN */}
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
            setOrderError("");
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
          Productos artesanales para acompañar
          tus momentos y transformar tus espacios.
        </p>

        <a href="#catalogo" className="humo-cta">
          Explorar productos ↓
        </a>
      </section>

      {/* CONFIRMACIÓN DEL PEDIDO */}
      {orderSuccess && (
        <section className="humo-success" role="status">
          <div className="humo-success-icon">✓</div>

          <span className="humo-success-label">
            HUMO SAGRADO · CONFIRMACIÓN
          </span>

          <h2>¡Pedido registrado con éxito!</h2>

          <p>
            Gracias por elegir Humo Sagrado.
            Tu pedido fue registrado correctamente.
          </p>

          <div className="humo-success-details">
            <span>Pedido número</span>
            <strong>#{orderSuccess.id}</strong>

            <span>Total del pedido</span>
            <strong>
              {formatPrice(Number(orderSuccess.total))}
            </strong>
          </div>

          <p className="humo-success-note">
            Tu pedido quedó registrado y pendiente de confirmación de pago.
          </p>

          <button
            onClick={() => setOrderSuccess(null)}
            className="humo-success-button"
          >
            Seguir explorando
          </button>
        </section>
      )}

      {/* CATÁLOGO */}
      <section id="catalogo" className="humo-catalog">
        <div className="humo-heading">
          <span>NUESTRA COLECCIÓN</span>
          <h2>Descubrí nuestros productos</h2>
          <p>
            Encontrá aromas y objetos para acompañar tus rituales.
          </p>
        </div>

        <input
          className="humo-search"
          type="text"
          placeholder="Buscar productos..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {/* FILTROS */}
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

        {/* ESTADOS DE CARGA */}
        {loading && (
          <p className="humo-loading">
            Cargando productos...
          </p>
        )}

        {error && (
          <p className="humo-empty" role="alert">
            {error}
          </p>
        )}

        {/* PRODUCTOS DISPONIBLES */}
        {!loading && !error && (
          <>
            <div className="humo-products">
              {filteredProducts.map((product) => (
                <article
                  className="humo-product"
                  key={product.id}
                >
                  <div className="humo-product-image">
                    {product.image && (
                      <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";

                          const fallback = e.currentTarget
                            .nextElementSibling as HTMLElement | null;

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

                    <div className="humo-product-footer">
                      <strong>
                        {formatPrice(product.price)}
                      </strong>

                      <button
                        type="button"
                        onClick={() => addToCart(product)}
                      >
                        + Agregar
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* MENSAJE SI NO HAY RESULTADOS */}
            {filteredProducts.length === 0 && (
              <p className="humo-empty">
                {products.filter(
                  (product) => product.available === true
                ).length === 0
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
              <p className="humo-empty-cart">
                Tu carrito está vacío.
              </p>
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
            <span>Total</span>
            <strong>{formatPrice(total)}</strong>
          </div>

          {orderError && (
            <p className="humo-order-error" role="alert">
              {orderError}
            </p>
          )}

          {!showCheckout && (
            <button
              type="button"
              className="humo-checkout"
              disabled={cart.length === 0}
              onClick={() => {
                setShowCheckout(true);
                setOrderError("");
              }}
            >
              Finalizar compra
            </button>
          )}

          {/* FORMULARIO DE COMPRA */}
          {showCheckout && cart.length > 0 && (
            <form
              className="humo-checkout-form"
              onSubmit={submitOrder}
            >
              <div className="humo-form-heading">
                <span>UN PASO MÁS</span>
                <h3>Datos para tu pedido</h3>
                <p>
                  Completá tus datos para registrar la compra.
                </p>
              </div>

              <div className="humo-form-group">
                <label htmlFor="customerName">
                  Nombre completo
                </label>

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
                <label htmlFor="email">
                  Correo electrónico
                </label>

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
                <label htmlFor="phone">
                  Teléfono
                </label>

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
                <label htmlFor="address">
                  Dirección de entrega
                </label>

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

              {orderError && (
                <p className="humo-order-error" role="alert">
                  {orderError}
                </p>
              )}

              <button
                type="submit"
                className="humo-checkout"
                disabled={sendingOrder}
              >
                {sendingOrder
                  ? "Registrando pedido..."
                  : "Confirmar pedido"}
              </button>

              <button
                type="button"
                className="humo-form-back"
                onClick={() => setShowCheckout(false)}
                disabled={sendingOrder}
              >
                Volver al carrito
              </button>
            </form>
          )}
        </section>
      )}

      {/* PIE DE PÁGINA */}
      <footer className="humo-footer">
        <h2>HUMO SAGRADO.</h2>

        <p>Hecho artesanalmente, con dedicación.</p>

        <small>© 2026 Humo Sagrado</small>

        <a
          href="/humo-sagrado/admin"
          className="humo-admin-link"
        >
          Administrar
        </a>
      </footer>
    </main>
  );
}

export default HumoSagrado;
