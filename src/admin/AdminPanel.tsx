
import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import Swal from "sweetalert2";
import "../styles/global.css";

const API_URL = "https://blue-antelope-598493.hostingersite.com";

type Product = {
    id: number;
    name: string;
    category: string;
    description: string;
    price: number;
    available: boolean;
    image?: string | null;
};

type AdminPanelProps = {
    token: string;
    onLogout: () => void;
};

const emptyProduct = {
    name: "",
    category: "",
    description: "",
    price: "",
    available: true,
    image: "",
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
        product.image ||
        getLocalProductImage(product.name, product.category) ||
        ""
    );
}

export default function AdminPanel({
    token,
    onLogout,
}: AdminPanelProps) {
    const [products, setProducts] = useState<Product[]>([]);
    const [form, setForm] = useState(emptyProduct);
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

    const loadProducts = async () => {
        setLoading(true);

        try {
            const response = await fetch(`${API_URL}/products`);

            if (!response.ok) {
                throw new Error("No se pudieron cargar los productos.");
            }

            const data: Product[] = await response.json();
            setProducts(data);
        } catch (err) {
            await showError(
                err instanceof Error
                    ? err.message
                    : "Error al cargar los productos."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadProducts();
    }, []);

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

    const resetForm = () => {
        setForm(emptyProduct);
        setEditingId(null);
        setSelectedImageName("");
    };

    const handleImageUpload = async (
        event: ChangeEvent<HTMLInputElement>
    ) => {
        const file = event.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            await showError("Seleccioná un archivo de imagen.");
            event.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            await showError("La imagen no puede superar los 5 MB.");
            event.target.value = "";
            return;
        }

        setSelectedImageName(file.name);
        setUploadingImage(true);

        try {
            const formData = new FormData();
            formData.append("image", file);

            const response = await fetch(
                `${API_URL}/products/upload-image`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                    body: formData,
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data?.message || "No se pudo subir la imagen."
                );
            }

            setForm((previous) => ({
                ...previous,
                image: data.image,
            }));

            await showSuccess("La imagen se cargó correctamente.");
        } catch (err) {
            setSelectedImageName("");

            await showError(
                err instanceof Error
                    ? err.message
                    : "Error al subir la imagen."
            );
        } finally {
            setUploadingImage(false);
            event.target.value = "";
        }
    };

    const handleEdit = (product: Product) => {
        setEditingId(product.id);

        setForm({
            name: product.name,
            category: product.category,
            description: product.description,
            price: String(product.price),
            available: product.available,
            image: getProductImage(product),
        });

        setSelectedImageName("");
    };

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        setSaving(true);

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
        };

        if (
            !productData.name ||
            !productData.category ||
            !productData.description ||
            !Number.isFinite(productData.price) ||
            productData.price <= 0
        ) {
            setSaving(false);
            await showError(
                "Completá todos los campos correctamente."
            );
            return;
        }

        try {
            const url = editingId
                ? `${API_URL}/products/${editingId}`
                : `${API_URL}/products`;

            const response = await fetch(url, {
                method: editingId ? "PUT" : "POST",
                headers: authHeaders,
                body: JSON.stringify(productData),
            });

            if (!response.ok) {
                const data = await response.json().catch(() => null);

                throw new Error(
                    data?.message || "No se pudo guardar el producto."
                );
            }

            const message = editingId
                ? "El producto se actualizó correctamente."
                : "El producto se creó correctamente.";

            resetForm();

            await showSuccess(message);
            await loadProducts();
        } catch (err) {
            await showError(
                err instanceof Error
                    ? err.message
                    : "Error al guardar el producto."
            );
        } finally {
            setSaving(false);
        }
    };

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

            if (!response.ok) {
                throw new Error("No se pudo eliminar el producto.");
            }

            if (editingId === id) {
                resetForm();
            }

            await showSuccess("El producto se eliminó correctamente.");
            await loadProducts();
        } catch (err) {
            await showError(
                err instanceof Error
                    ? err.message
                    : "Error al eliminar el producto."
            );
        }
    };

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

            if (!response.ok) {
                throw new Error(
                    "No se pudo cambiar la disponibilidad."
                );
            }

            await showSuccess(
                newAvailability
                    ? "El producto ahora está disponible."
                    : "El producto ya no está disponible."
            );

            await loadProducts();
        } catch (err) {
            await showError(
                err instanceof Error
                    ? err.message
                    : "Error al actualizar la disponibilidad."
            );
        }
    };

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

            <section className="admin-summary">
                <article>
                    <span>Productos registrados</span>
                    <strong>{products.length}</strong>
                </article>

                <article>
                    <span>Disponibles</span>
                    <strong>
                        {
                            products.filter(
                                (product) => product.available
                            ).length
                        }
                    </strong>
                </article>

                <article>
                    <span>No disponibles</span>
                    <strong>
                        {
                            products.filter(
                                (product) => !product.available
                            ).length
                        }
                    </strong>
                </article>
            </section>

            <section className="admin-content">

                {/* FORMULARIO DE CREACIÓN Y EDICIÓN */}

                {editingId !== null && (
                    <div
                        className="admin-modal-backdrop"
                        onClick={resetForm}
                    />
                )}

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

                    <div className="admin-image-upload">
                        <span className="admin-image-label">
                            Fotografía del producto
                        </span>

                        <input
                            id="product-image"
                            className="admin-file-input"
                            type="file"
                            accept="image/*"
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

                        {form.image && (
                            <div className="admin-image-preview">
                                <p>Vista previa</p>

                                <img
                                    src={
                                        form.image.startsWith("http")
                                            ? form.image
                                            : `${API_URL}${form.image}`
                                    }
                                    alt="Vista previa del producto"
                                />
                            </div>
                        )}
                    </div>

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
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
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

                                return (
                                    <article
                                        className="admin-product-card"
                                        key={product.id}
                                    >
                                        {image ? (
                                            <img
                                                src={image}
                                                alt={product.name}
                                                className="admin-product-image"
                                            />
                                        ) : (
                                            <div className="admin-product-placeholder">
                                                Sin imagen
                                            </div>
                                        )}

                                        <div className="admin-product-info">
                                            <h3>{product.name}</h3>

                                            <span>
                                                {product.category}
                                            </span>

                                            <strong>
                                                $
                                                {Number(
                                                    product.price
                                                ).toLocaleString("es-AR")}
                                            </strong>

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
                                                    onClick={() =>
                                                        handleEdit(product)
                                                    }
                                                >
                                                    Editar
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleAvailability(
                                                            product
                                                        )
                                                    }
                                                >
                                                    {product.available
                                                        ? "Desactivar"
                                                        : "Activar"}
                                                </button>

                                                <button
                                                    type="button"
                                                    className="admin-delete"
                                                    onClick={() =>
                                                        handleDelete(
                                                            product.id
                                                        )
                                                    }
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
