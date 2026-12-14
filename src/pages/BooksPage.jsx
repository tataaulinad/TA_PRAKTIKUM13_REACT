import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export default function BooksPage() {
  const { token } = useAuth();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadBooks() {
      try {
        const data = await apiRequest("/books");
        setBooks(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadBooks();
  }, []);

  return (
    <section className="bg-white dark:bg-gray-900 rounded-2xl shadow-xs border border-gray-100 dark:border-gray-800 overflow-hidden">
      <div className="py-8 px-4 mx-auto max-w-screen-xl lg:py-16 lg:px-6">
        <div className="mx-auto max-w-screen-sm text-center lg:mb-16 mb-8">
          <h2 className="mb-4 text-3xl lg:text-4xl tracking-tight font-extrabold text-gray-900 dark:text-white">
            Koleksi Buku
          </h2>
          <p className="font-light text-gray-500 sm:text-xl dark:text-gray-400">
            Jelajahi koleksi buku perpustakaan yang dikelola secara langsung
            melalui REST API Laravel dan antarmuka modern ReactJS.
          </p>
          {token && (
            <div className="mt-6 flex justify-center">
              <Link
                to="/books/new"
                className="inline-flex items-center gap-2 text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-hidden dark:focus:ring-primary-800 transition-colors shadow-xs"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                Tambah Buku Baru
              </Link>
            </div>
          )}
        </div>

        {error && (
          <div
            className="p-4 mb-8 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-800 dark:text-red-400 border border-red-200 dark:border-red-900"
            role="alert"
          >
            <span className="font-medium">Error:</span> {error}
          </div>
        )}

        {loading ? (
          <div className="grid gap-8 lg:grid-cols-2">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="p-6 bg-white rounded-lg border border-gray-200 shadow-xs dark:bg-gray-800 dark:border-gray-700 animate-pulse"
              >
                <div className="h-7 w-3/4 bg-gray-200 dark:bg-gray-700 rounded-sm mb-4"></div>
                <div className="space-y-2 mb-6">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-sm"></div>
                  <div className="h-4 w-5/6 bg-gray-200 dark:bg-gray-700 rounded-sm"></div>
                </div>
                <div className="h-5 w-24 bg-gray-200 dark:bg-gray-700 rounded-sm"></div>
              </div>
            ))}
          </div>
        ) : books.length === 0 ? (
          <div className="text-center py-16 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
            <h3 className="mt-3 text-lg font-medium text-gray-900 dark:text-white">
              Belum ada buku
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Mulai tambahkan buku pertama sekarang.
            </p>
            {token && (
              <div className="mt-6">
                <Link
                  to="/books/new"
                  className="inline-flex items-center text-white bg-primary-700 hover:bg-primary-800 font-medium rounded-lg text-sm px-4 py-2"
                >
                  Tambah Buku
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-2">
            {books.map((book) => {
              const badgeText = book.cover_url ? "Ada Sampul" : "Buku";

              return (
                <article
                  key={book.id}
                  className="p-6 bg-white rounded-lg border border-gray-200 shadow-xs hover:shadow-md transition-shadow dark:bg-gray-800 dark:border-gray-700 flex gap-5"
                >
                  {book.cover_url ? (
                    <img
                      src={book.cover_url}
                      alt={`Sampul ${book.judul}`}
                      className="w-28 h-40 object-cover rounded-lg border border-gray-200 dark:border-gray-600 shrink-0"
                    />
                  ) : (
                    <div className="w-28 h-40 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-400 text-xs flex items-center justify-center shrink-0">
                      Tanpa sampul
                    </div>
                  )}
                  <div className="flex flex-col justify-between flex-1">
                    <div>
                      <div className="flex justify-between items-center mb-3 text-gray-500 dark:text-gray-400">
                        <span className="bg-primary-100 text-primary-800 text-xs font-medium inline-flex items-center px-2.5 py-0.5 rounded-sm dark:bg-primary-900/60 dark:text-primary-300">
                          {badgeText}
                        </span>
                        <span className="text-sm">{book.tahun_terbit}</span>
                      </div>
                      <h2 className="mb-2 text-2xl font-bold tracking-tight text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                        <Link to={`/books/${book.id}`}>{book.judul}</Link>
                      </h2>
                      <p className="mb-1 font-light text-gray-500 dark:text-gray-400">
                        {book.penulis}
                      </p>
                      <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
                        {book.penerbit}
                      </p>
                    </div>
                    <div className="flex justify-between items-center pt-4 border-t border-gray-100 dark:border-gray-700">
                      <span className="font-medium text-sm text-gray-900 dark:text-white">
                        Stok: {book.stok}
                      </span>
                      <Link
                        to={`/books/${book.id}`}
                        className="inline-flex items-center font-medium text-primary-600 dark:text-primary-500 hover:underline text-sm group"
                      >
                        Read more
                        <svg
                          className="ml-1.5 w-4 h-4 transition-transform group-hover:translate-x-1"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            fillRule="evenodd"
                            d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"
                            clipRule="evenodd"
                          ></path>
                        </svg>
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
