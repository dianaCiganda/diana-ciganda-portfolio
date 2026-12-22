import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import Swal from "sweetalert2";
import "../styles/global.css";

const API_URL = "https://blue-antelope-598493.hostingersite.com";
// Las fotos subidas las sirve el backend
const IMAGE_BASE_URL = API_URL;

type Product = {
  id: number;
  name: string;
  category: string;
  description: string;
  price: number;
  available: boolean;
  image?: string | null;
  stock: number;
  stockMinimo?: number;
};

type AdminPanelProps = {
  token: string;
  onLogout: () => void;
};

type ProductForm = {
  name: string;
  category: string;
  description: string;
  price: string;
  available: boolean;
  image: string;
  stock: string;
};

const emptyProduct: ProductForm = {
  name: "",
  category: "",
  description: "",
  price: "",
  available: true,
  image: "",
  stock: "0",
};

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

function getProductImage(product: Product): string {
  return (
    product.image?.trim() ||
    getLocalProductImage(product.name, product.category)
  );
}

function getImageUrl(image: string): string {
  const cleanImage = image.trim().replace(/\\/g, "/");

  if (!cleanImage) return "";

  if (/^https?:\/\//i.test(cleanImage)) {
    return cleanImage;
  }

  if (cleanImage.startsWith("/images/")) {
    return cleanImage;
  }

  if (cleanImage.startsWith("images/")) {
    return `/${cleanImage}`;
  }

  if (cleanImage.startsWith("/uploads/")) {
    return `${IMAGE_BASE_URL}${cleanImage}`;
  }

  if (cleanImage.startsWith("uploads/")) {
    return `${IMAGE_BASE_URL}/${cleanImage}`;
  }

  return cleanImage;
}

async function readResponse(response: Response) {
  const text = await response.text();

  if (!text) return {};

  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

export default function AdminPanel({
  token,
  onLogout,
}: AdminPanelProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState<ProductForm>(emptyProduct);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [selectedImageName, setSelectedImageName] = useState("");

  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  const showError = async (message: string) => {
    await Swal.fire({
      icon: "error",
      title: "¡Ups!",
      text: message,
      confirmButtonText: "Aceptar",
      confirmButtonColor: "#8b5cf6",
    });
  };

  const showSuccess = async (message: string) => {
    await Swal.fire({
      icon: "success",
      title: "¡Perfecto!",
      text: message,
      confirmButtonText: "Aceptar",
      confirmButtonColor: "#8b5cf6",
    });
  };

  // CARGAR PRODUCTOS
  const loadProducts = async () => {
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/products`, {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(
          `No se pudieron cargar los productos. Error ${response.status}`
        );
      }

      const data = await response.json();

      if (!Array.isArray(data)) {
        throw new Error("La respuesta de productos no es válida.");
      }

      setProducts(data);
    } catch (error) {
      await showError(
        error instanceof Error
          ? error.message
          : "Error al cargar productos."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  // CAMBIAR CAMPOS
  const handleChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: name === "available" ? value === "true" : value,
    }));
  };

  // LIMPIAR FORMULARIO
  const resetForm = () => {
    setForm(emptyProduct);
    setEditingId(null);
    setSelectedImageName("");
  };

  // SUBIR FOTOGRAFÍA
  const handleImageUpload = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const input = event.target;
    const file = input.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      input.value = "";
      await showError("Seleccioná un archivo de imagen válido.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      input.value = "";
      await showError("La imagen no puede superar los 5 MB.");
      return;
    }

    const controller = new AbortController();

    const timeout = window.setTimeout(() => {
      controller.abort();
    }, 45000);

    setUploadingImage(true);
    setSelectedImageName(file.name);

    let errorMessage = "";
    let uploadSuccess = false;

    try {
      const formData = new FormData();
      formData.append("image", file);

      console.log("Iniciando subida:", file.name);
      console.log("Tamaño:", file.size);
      console.log("Tipo:", file.type);

      const response = await fetch(
        `${API_URL}/products/upload-image`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
          signal: controller.signal,
        }
      );

      console.log("Estado HTTP:", response.status);

      const data = await readResponse(response);

      console.log("Respuesta del servidor:", data);

      if (!response.ok) {
        const message = Array.isArray(data.message)
          ? data.message.join(", ")
          : data.message;

        throw new Error(
          message || `Error del servidor: ${response.status}`
        );
      }

      if (
        !data.image ||
        typeof data.image !== "string" ||
        !data.image.trim()
      ) {
        throw new Error(
          "El servidor no devolvió la dirección de la fotografía."
        );
      }

      setForm((previous) => ({
        ...previous,
        image: data.image.trim(),
      }));

      uploadSuccess = true;
    } catch (error) {
      console.error("Error al subir fotografía:", error);

      setSelectedImageName("");

      if (
        error instanceof Error &&
        error.name === "AbortError"
      ) {
        errorMessage =
          "La subida superó los 45 segundos. Revisá el servidor de Hostinger.";
      } else {
        errorMessage =
          error instanceof Error
            ? error.message
            : "No se pudo subir la fotografía.";
      }
    } finally {
      window.clearTimeout(timeout);
      setUploadingImage(false);
      input.value = "";
    }

    if (uploadSuccess) {
      await showSuccess("La fotografía se cargó correctamente.");
    } else {
      await showError(errorMessage);
    }
  };

  // EDITAR PRODUCTO
  const handleEdit = (product: Product) => {
    setEditingId(product.id);

    setForm({
      name: product.name,
      category: product.category,
      description: product.description,
      price: String(product.price),
      available: product.available,
      image: getProductImage(product),
      stock: String(product.stock ?? 0),
    });

    setSelectedImageName("");
  };

  // CREAR Y ACTUALIZAR PRODUCTOS
  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (uploadingImage) {
      await showError(
        "Esperá a que termine la subida de la fotografía."
      );
      return;
    }

    const isEditing = editingId !== null;

    const productData = {
      name: form.name.trim(),
      category: form.category.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      available: form.available,
      image:
        form.image.trim() ||
        getLocalProductImage(form.name, form.category) ||
        null,
      stock: Number(form.stock),

      // Se conserva por compatibilidad con el backend.
      // Ya no se utiliza para mostrar alertas.
      stockMinimo: 5,
    };

    if (
      !productData.name ||
      !productData.category ||
      !productData.description ||
      !Number.isFinite(productData.price) ||
      productData.price <= 0 ||
      !Number.isInteger(productData.stock) ||
      productData.stock < 0
    ) {
      await showError(
        "Completá todos los campos correctamente. El precio debe ser mayor a cero y el stock debe ser un número entero igual o mayor a cero."
      );
      return;
    }

    setSaving(true);

    try {
      const url = isEditing
        ? `${API_URL}/products/${editingId}`
        : `${API_URL}/products`;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: authHeaders,
        body: JSON.stringify(productData),
      });

      const data = await readResponse(response);

      if (!response.ok) {
        const message = Array.isArray(data.message)
          ? data.message.join(", ")
          : data.message;

        throw new Error(
          message || "No se pudo guardar el producto."
        );
      }

      resetForm();

      await showSuccess(
        isEditing
          ? "El producto se actualizó correctamente."
          : "El producto se creó correctamente."
      );

      await loadProducts();
    } catch (error) {
      await showError(
        error instanceof Error
          ? error.message
          : "Error al guardar el producto."
      );
    } finally {
      setSaving(false);
    }
  };

  // ELIMINAR PRODUCTO
  const handleDelete = async (id: number) => {
    const result = await Swal.fire({
      title: "¿Eliminar producto?",
      text: "Esta acción no se puede deshacer.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#64748b",
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    try {
      const response = await fetch(
        `${API_URL}/products/${id}`,
        {
          method: "DELETE",
          headers: authHeaders,
        }
      );

      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(
          data.message || "No se pudo eliminar el producto."
        );
      }

      if (editingId === id) {
        resetForm();
      }

      await showSuccess("El producto se eliminó correctamente.");

      await loadProducts();
    } catch (error) {
      await showError(
        error instanceof Error
          ? error.message
          : "Error al eliminar el producto."
      );
    }
  };

  // ACTIVAR Y DESACTIVAR PRODUCTO
  const handleAvailability = async (product: Product) => {
    const newAvailability = !product.available;

    const result = await Swal.fire({
      title: newAvailability
        ? "¿Activar producto?"
        : "¿Desactivar producto?",
      text: newAvailability
        ? "El producto volverá a estar disponible en la tienda."
        : "El producto dejará de estar disponible en la tienda.",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: newAvailability
        ? "Sí, activar"
        : "Sí, desactivar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#8b5cf6",
      cancelButtonColor: "#64748b",
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    try {
      const response = await fetch(
        `${API_URL}/products/${product.id}`,
        {
          method: "PUT",
          headers: authHeaders,
          body: JSON.stringify({
            available: newAvailability,
          }),
        }
      );

      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(
          data.message || "No se pudo cambiar la disponibilidad."
        );
      }

      await showSuccess(
        newAvailability
          ? "El producto ahora está disponible."
          : "El producto ya no está disponible."
      );

      await loadProducts();
    } catch (error) {
      await showError(
        error instanceof Error
          ? error.message
          : "Error al actualizar la disponibilidad."
      );
    }
  };

  // FILTRAR PRODUCTOS
  const filteredProducts = products.filter((product) =>
    `${product.name} ${product.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <main className="admin-panel">
      <header className="admin-header">
        <div>
          <span className="eyebrow">HUMO SAGRADO</span>
          <h1>Administración</h1>
          <p>Gestioná los productos de tu tienda.</p>
        </div>

        <div className="admin-header-actions">
          <button
            type="button"
            className="admin-refresh"
            onClick={loadProducts}
            disabled={loading}
          >
            Actualizar
          </button>

          <button
            type="button"
            className="admin-logout"
            onClick={onLogout}
          >
            <span aria-hidden="true">↪</span>
            Cerrar sesión
          </button>
        </div>
      </header>

      {/* RESUMEN */}
      <section className="admin-summary">
        <article>
          <span>Productos registrados</span>
          <strong>{products.length}</strong>
        </article>

        <article>
          <span>Disponibles</span>
          <strong>
            {products.filter((product) => product.available).length}
          </strong>
        </article>
      </section>

      <section className="admin-content">
        {editingId !== null && (
          <div
            className="admin-modal-backdrop"
            onClick={resetForm}
          />
        )}

        {/* FORMULARIO */}
        <form
          className={`admin-product-form ${
            editingId !== null ? "admin-edit-modal" : ""
          }`}
          onSubmit={handleSubmit}
          role={editingId !== null ? "dialog" : undefined}
          aria-modal={editingId !== null ? true : undefined}
          aria-labelledby="admin-form-title"
        >
          <div className="admin-form-heading">
            <div>
              <span className="eyebrow">
                {editingId !== null
                  ? "MODIFICACIÓN DE PRODUCTO"
                  : "HUMO SAGRADO"}
              </span>

              <h2 id="admin-form-title">
                {editingId !== null
                  ? "Editando producto"
                  : "Nuevo producto"}
              </h2>
            </div>

            {editingId !== null && (
              <button
                type="button"
                className="admin-modal-close"
                onClick={resetForm}
                aria-label="Cerrar ventana"
              >
                ×
              </button>
            )}
          </div>

          <label htmlFor="product-name">Nombre</label>

          <input
            id="product-name"
            name="name"
            value={form.name}
            onChange={handleChange}
            maxLength={100}
            required
          />

          <label htmlFor="product-description">
            Descripción
          </label>

          <textarea
            id="product-description"
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={4}
            required
          />

          <label htmlFor="product-price">Precio</label>

          <input
            id="product-price"
            name="price"
            type="number"
            min="0.01"
            step="0.01"
            value={form.price}
            onChange={handleChange}
            required
          />

          {/* STOCK ACTUAL */}
          <div className="admin-stock-fields">
            <div>
              <label htmlFor="product-stock">
                Stock actual (unidades)
              </label>

              <input
                id="product-stock"
                name="stock"
                type="number"
                min="0"
                step="1"
                value={form.stock}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <p className="admin-stock-help">
            Indicá la cantidad de unidades disponibles para la venta.
          </p>

          {/* FOTOGRAFÍAS */}
          <div className="admin-image-upload">
            <span className="admin-image-label">
              Fotografía del producto
            </span>

            <input
              id="product-image"
              className="admin-file-input"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageUpload}
              disabled={uploadingImage}
            />

            <label
              htmlFor="product-image"
              className="admin-file-button"
            >
              <span>📷</span>

              {uploadingImage
                ? "Subiendo fotografía..."
                : "Seleccionar fotografía"}
            </label>

            <span className="admin-file-name">
              {selectedImageName ||
                (form.image
                  ? "Imagen del producto cargada"
                  : "Ninguna fotografía seleccionada")}
            </span>

            {uploadingImage && (
              <p className="admin-stock-help">
                Esperá mientras se procesa la fotografía.
              </p>
            )}

            {form.image && (
              <div className="admin-image-preview">
                <p>Vista previa</p>

                <img
                  key={form.image}
                  src={getImageUrl(form.image)}
                  alt="Vista previa del producto"
                  onError={(event) => {
                    console.error(
                      "No se pudo mostrar la imagen:",
                      event.currentTarget.src
                    );

                    event.currentTarget.style.display = "none";
                  }}
                />
              </div>
            )}
          </div>

          {/* CATEGORÍA */}
          <label htmlFor="product-category">
            Categoría
          </label>

          <select
            id="product-category"
            name="category"
            value={form.category}
            onChange={handleChange}
            required
          >
            <option value="">
              Seleccioná una categoría
            </option>

            <option value="Sahumos">Sahumos</option>
            <option value="Accesorios">Accesorios</option>
            <option value="Defumación">Defumación</option>
          </select>

          <button
            type="submit"
            disabled={saving || uploadingImage}
          >
            {saving
              ? "Guardando..."
              : editingId !== null
                ? "Guardar cambios"
                : "Crear producto"}
          </button>

          {editingId !== null && (
            <button
              type="button"
              className="admin-cancel"
              onClick={resetForm}
              disabled={saving}
            >
              Cancelar edición
            </button>
          )}
        </form>

        {/* LISTADO DE PRODUCTOS */}
        <section className="admin-products">
          <div className="admin-products-heading">
            <h2>Productos</h2>

            <input
              type="search"
              placeholder="Buscar producto..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          {loading ? (
            <p>Cargando productos...</p>
          ) : filteredProducts.length === 0 ? (
            <p>No se encontraron productos.</p>
          ) : (
            <div className="admin-product-list">
              {filteredProducts.map((product) => {
                const image = getProductImage(product);
                const stock = Number(product.stock ?? 0);

                return (
                  <article
                    className="admin-product-card"
                    key={product.id}
                  >
                    {image ? (
                      <img
                        key={image}
                        src={getImageUrl(image)}
                        alt={product.name}
                        className="admin-product-image"
                        onError={(event) => {
                          const img = event.currentTarget;

                          const fallback = getLocalProductImage(
                            product.name,
                            product.category
                          );

                          if (
                            fallback &&
                            img.dataset.fallback !== "used"
                          ) {
                            img.dataset.fallback = "used";
                            img.src = fallback;
                          } else {
                            img.style.display = "none";
                          }
                        }}
                      />
                    ) : (
                      <div className="admin-product-placeholder">
                        Sin imagen
                      </div>
                    )}

                    <div className="admin-product-info">
                      <h3>{product.name}</h3>

                      <span>{product.category}</span>

                      <strong>
                        $
                        {Number(product.price).toLocaleString("es-AR")}
                      </strong>

                      <div className="admin-stock-info">
                        <span>
                          Stock:
                          <strong>{stock}</strong>
                          {stock === 1 ? " unidad" : " unidades"}
                        </span>
                      </div>

                      <span
                        className={
                          product.available
                            ? "admin-status available"
                            : "admin-status unavailable"
                        }
                      >
                        {product.available
                          ? "Disponible"
                          : "No disponible"}
                      </span>

                      <div className="admin-product-actions">
                        <button
                          type="button"
                          onClick={() => handleEdit(product)}
                        >
                          Editar
                        </button>

                        <button
                          type="button"
                          onClick={() => handleAvailability(product)}
                        >
                          {product.available
                            ? "Desactivar"
                            : "Activar"}
                        </button>

                        <button
                          type="button"
                          className="admin-delete"
                          onClick={() => handleDelete(product.id)}
                        >
                          Eliminar
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </section>
    </main>
  );
}
