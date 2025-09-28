import React, { useEffect, useMemo, useState } from "react";
import { Button, CircularProgress } from "@mui/material";

import type { Book } from "./components/types";
import BookForm from "./components/BookForm";
import BookList from "./components/BookList";
import BookSearchSortFilter from "./components/BookSearchSortFilter";
import ConfirmDeleteModal from "./components/ConfirmDeleteModal";

const App: React.FC = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [openForm, setOpenForm] = useState(false);
  const [editing, setEditing] = useState<Partial<Book> | undefined>();
  const [loading, setLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sortBy, setSortBy] = useState<"title" | "year">("title");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const [deleteId, setDeleteId] = useState<string | null>(null);

  // 🔹 Fetch dữ liệu từ server
  const fetchBooks = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8080/books");
      const data: Book[] = await res.json();
      setBooks(data);
    } catch (error) {
      console.error("Failed to fetch books:", error);
    } finally {
      // Giữ hiệu ứng loading thêm 1.5 giây
      setTimeout(() => setLoading(false), 1500);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  // 🔹 Submit form (Thêm/Sửa sách)
  const handleSubmit = async (data: {
    id?: string | number;
    title: string;
    author: string;
    year: number;
    category: string;
  }) => {
    setLoading(true);
    try {
      if (data.id) {
        // update
        await fetch(`http://localhost:8080/books/${data.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
      } else {
        // create
        await fetch("http://localhost:8080/books", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
      }
      await fetchBooks();
    } catch (error) {
      console.error("Error saving book:", error);
    } finally {
      setTimeout(() => setLoading(false), 1500);
    }
    setOpenForm(false);
  };

  // 🔹 Xoá sách
  const handleDelete = async (id: string) => {
    setLoading(true);
    try {
      await fetch(`http://localhost:8080/books/${id}`, {
        method: "DELETE",
      });
      await fetchBooks();
    } catch (error) {
      console.error("Error deleting book:", error);
    } finally {
      setTimeout(() => setLoading(false), 1500);
    }
    setDeleteId(null);
  };

  // 🔹 Lọc + sắp xếp
  const categories = useMemo(
    () => Array.from(new Set(books.map((b) => b.category))).sort(),
    [books]
  );

  const filteredSorted = useMemo(() => {
    let out = books.slice();
    if (search.trim()) {
      const q = search.toLowerCase();
      out = out.filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q)
      );
    }
    if (category !== "all") out = out.filter((b) => b.category === category);

    out.sort((a, b) => {
      if (sortBy === "title") {
        const r = a.title.localeCompare(b.title);
        return sortDir === "asc" ? r : -r;
      } else {
        const r = a.year - b.year;
        return sortDir === "asc" ? r : -r;
      }
    });
    return out;
  }, [books, search, category, sortBy, sortDir]);

  return (
    <div className="max-w-4xl mx-auto p-6 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold mb-6">📚 Book Library Manager</h1>

      <Button
        variant="contained"
        onClick={() => {
          setEditing(undefined);
          setOpenForm(true);
        }}
      >
        Add Book
      </Button>

      <div className="mt-4">
        <BookSearchSortFilter
          search={search}
          category={category}
          sortBy={sortBy}
          sortDir={sortDir}
          categories={categories}
          onSearchChange={setSearch}
          onCategoryChange={setCategory}
          onSortChange={(by, dir) => {
            setSortBy(by);
            setSortDir(dir);
          }}
          onClear={() => {
            setSearch("");
            setCategory("all");
            setSortBy("title");
            setSortDir("asc");
          }}
        />
      </div>

      {/* Loading indicator */}
      {loading ? (
        <div className="flex justify-center items-center py-12">
          <CircularProgress />
          <span className="ml-3 text-gray-600">Loading books...</span>
        </div>
      ) : (
        <div className="mt-6">
          <BookList
            books={filteredSorted}
            onEdit={(b) => {
              setEditing(b);
              setOpenForm(true);
            }}
            onDelete={(id) => setDeleteId(id)}
          />
        </div>
      )}

      <BookForm
        open={openForm}
        initial={editing}
        onClose={() => setOpenForm(false)}
        onSubmit={handleSubmit}
      />

      <ConfirmDeleteModal
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteId && handleDelete(deleteId)}
      />
    </div>
  );
};

export default App;
