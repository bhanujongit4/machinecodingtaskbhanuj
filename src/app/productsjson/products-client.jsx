"use client";

import { useEffect, useMemo, useState } from "react";

const ALLOWED_CATEGORIES = [
  "men's clothing",
  "women's clothing",
  "jewelery",
  "electronics",
];

function useDebouncedValue(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

export default function ProductsClient() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchInput, setSearchInput] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [priceSort, setPriceSort] = useState("none");
  const [minRating, setMinRating] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const debouncedSearch = useDebouncedValue(searchInput, 300);

  useEffect(() => {
    let isMounted = true;

    async function loadProducts() {
      setLoading(true);
      setError("");

      try {
        const res = await fetch("https://fakestoreapi.com/products", {
          cache: "no-store",
        });

        if (!res.ok) {
          throw new Error("Failed to fetch products");
        }

        const data = await res.json();

        if (isMounted) {
          setProducts(data);
        }
      } catch {
        if (isMounted) {
          setError("We could not load products right now. Please try again.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    const normalizedSearch = debouncedSearch.trim().toLowerCase();

    let result = products.filter((product) => {
      const matchesSearch =
        normalizedSearch.length === 0 ||
        product.title.toLowerCase().includes(normalizedSearch);
      const matchesCategory =
        selectedCategory === "all" || product.category === selectedCategory;
      const matchesRating = (product.rating?.rate || 0) >= minRating;

      return matchesSearch && matchesCategory && matchesRating;
    });

    if (priceSort === "low-high") {
      result = [...result].sort((a, b) => a.price - b.price);
    }

    if (priceSort === "high-low") {
      result = [...result].sort((a, b) => b.price - a.price);
    }

    return result;
  }, [products, debouncedSearch, selectedCategory, priceSort, minRating]);

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", padding: "24px", background: "#f5f5f5" }}>
        <h1 style={{ fontSize: "30px", marginBottom: "16px" }}>Protected Products Page</h1>
        <p>Loading products...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ minHeight: "100vh", padding: "24px", background: "#f5f5f5" }}>
        <h1 style={{ fontSize: "30px", marginBottom: "16px" }}>Protected Products Page</h1>
        <p style={{ color: "#c62828", fontWeight: 600 }}>{error}</p>
      </div>
    );
  }

  return (
    <div
      style={{
        padding: "20px",
        background: "#f5f5f5",
        minHeight: "100vh",
      }}
    >
      <h1
        style={{
          textAlign: "center",
          marginBottom: "22px",
          fontSize: "32px",
          color: "#111",
        }}
      >
        Protected Products Page
      </h1>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "12px",
          marginBottom: "18px",
        }}
      >
        <input
          type="text"
          placeholder="Search by title..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          style={{
            width: "100%",
            padding: "10px 12px",
            borderRadius: "8px",
            border: "1px solid #d0d0d0",
            background: "#fff",
            color: "#111",
          }}
        />

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          style={{
            width: "100%",
            padding: "10px 12px",
            borderRadius: "8px",
            border: "1px solid #d0d0d0",
            background: "#fff",
            color: "#111",
          }}
        >
          <option value="all">All categories</option>
          {ALLOWED_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        <select
          value={priceSort}
          onChange={(e) => setPriceSort(e.target.value)}
          style={{
            width: "100%",
            padding: "10px 12px",
            borderRadius: "8px",
            border: "1px solid #d0d0d0",
            background: "#fff",
            color: "#111",
          }}
        >
          <option value="none">Sort: none</option>
          <option value="low-high">Price: low to high</option>
          <option value="high-low">Price: high to low</option>
        </select>

        <select
          value={String(minRating)}
          onChange={(e) => setMinRating(Number(e.target.value))}
          style={{
            width: "100%",
            padding: "10px 12px",
            borderRadius: "8px",
            border: "1px solid #d0d0d0",
            background: "#fff",
            color: "#111",
          }}
        >
          <option value="0">Min rating: any</option>
          <option value="1">Min rating: 1+</option>
          <option value="2">Min rating: 2+</option>
          <option value="3">Min rating: 3+</option>
          <option value="4">Min rating: 4+</option>
        </select>
      </div>

      {filteredProducts.length === 0 ? (
        <div
          style={{
            background: "#fff",
            borderRadius: "12px",
            padding: "24px",
            boxShadow: "0 4px 10px rgba(0,0,0,0.08)",
            color: "#333",
          }}
        >
          No results found. Try changing search/filter options.
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "20px",
          }}
        >
          {filteredProducts.map((product) => (
            <button
              key={product.id}
              type="button"
              onClick={() => setSelectedProduct(product)}
              style={{
                background: "#fff",
                borderRadius: "12px",
                padding: "16px",
                boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
                display: "flex",
                flexDirection: "column",
                transition: "0.3s",
                cursor: "pointer",
                border: "1px solid #ececec",
                textAlign: "left",
              }}
            >
              <img
                src={product.image}
                alt={product.title}
                style={{
                  width: "100%",
                  height: "220px",
                  objectFit: "contain",
                  marginBottom: "15px",
                }}
              />

              <h2
                style={{
                  fontSize: "18px",
                  marginBottom: "10px",
                  minHeight: "50px",
                  color: "#111",
                }}
              >
                {product.title}
              </h2>

              <p
                style={{
                  fontSize: "14px",
                  color: "#555",
                  flexGrow: 1,
                  marginBottom: "15px",
                }}
              >
                {product.description.slice(0, 100)}...
              </p>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "10px",
                }}
              >
                <span
                  style={{
                    fontSize: "22px",
                    fontWeight: "bold",
                    color: "#111",
                  }}
                >
                  ${product.price}
                </span>

                <span
                  style={{
                    background: "#111",
                    color: "#fff",
                    padding: "4px 10px",
                    borderRadius: "20px",
                    fontSize: "13px",
                  }}
                >
                  Rating {product.rating.rate}
                </span>
              </div>

              <p
                style={{
                  fontSize: "13px",
                  color: "#777",
                  marginBottom: "15px",
                }}
              >
                {product.category}
              </p>

              <span
                style={{
                  padding: "10px",
                  borderRadius: "8px",
                  background: "#111",
                  color: "#fff",
                  fontWeight: "bold",
                  textAlign: "center",
                }}
              >
                View details
              </span>
            </button>
          ))}
        </div>
      )}

      {selectedProduct && (
        <div
          onClick={() => setSelectedProduct(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "16px",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#fff",
              maxWidth: "680px",
              width: "100%",
              borderRadius: "12px",
              padding: "20px",
              boxShadow: "0 8px 20px rgba(0,0,0,0.2)",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "10px",
                marginBottom: "12px",
              }}
            >
              <h2 style={{ margin: 0, fontSize: "22px", color: "#111" }}>
                {selectedProduct.title}
              </h2>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                style={{
                  border: "none",
                  background: "#f0f0f0",
                  borderRadius: "8px",
                  padding: "8px 10px",
                  cursor: "pointer",
                }}
              >
                Close
              </button>
            </div>

            <img
              src={selectedProduct.image}
              alt={selectedProduct.title}
              style={{
                width: "100%",
                maxHeight: "320px",
                objectFit: "contain",
                marginBottom: "12px",
              }}
            />

            <p style={{ marginBottom: "8px", color: "#444" }}>
              <strong>Category:</strong> {selectedProduct.category}
            </p>
            <p style={{ marginBottom: "8px", color: "#444" }}>
              <strong>Price:</strong> ${selectedProduct.price}
            </p>
            <p style={{ marginBottom: "8px", color: "#444" }}>
              <strong>Rating:</strong> {selectedProduct.rating.rate} (
              {selectedProduct.rating.count} reviews)
            </p>
            <p style={{ color: "#444", lineHeight: 1.6 }}>
              {selectedProduct.description}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
