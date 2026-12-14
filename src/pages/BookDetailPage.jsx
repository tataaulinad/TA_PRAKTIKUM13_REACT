import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

function formatDate(dateString) {
  if (!dateString) return "Baru saja";
  const date = new Date(dateString);
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function today() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export default function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  // Form peminjaman
  const [loan, setLoan] = useState({
    tanggal_pinjam: today(),
    tanggal_kembali: "",
  });
  const [borrowing, setBorrowing] = useState(false);
  const [loanError, setLoanError] = useState("");
  const [loanSuccess, setLoanSuccess] = useState(false);

  useEffect(() => {
    async function loadBook() {
      try {
        const data = await apiRequest(`/books/${id}`);
        setBook(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadBook();
  }, [id]);

  async function handleDelete() {
    const confirmed = window.confirm(
      "Hapus buku ini beserta sampulnya? Tindakan ini tidak dapat dibatalkan.",
    );
    if (!confirmed) return;

    setError("");
    setDeleting(true);

    try {
      await apiRequest(`/books/${id}`, { method: "DELETE" });
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  }

  async function handleBorrow(event) {
    event.preventDefault();
    setLoanError("");
    setLoanSuccess(false);
    setBorrowing(true);

    try {
      await apiRequest("/loans", {
        method: "POST",
        body: JSON.stringify({
          book_id: Number(id),
          tanggal_pinjam: loan.tanggal_pinjam,
          ...(loan.tanggal_kembali
            ? { tanggal_kembali: loan.tanggal_kembali }
            : {}),
        }),
      });
      setLoanSuccess(true);
    } catch (err) {
      setLoanError(err.message);
    } finally {
      setBorrowing(false);
    }
  }

  if (loading) {
    return (
      <div className="py-16 text-center">
        <div className="inline-block w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-gray-500 dark:text-gray-400">Memuat buku...</p>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="max-w-2xl mx-auto my-12 p-8 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm text-center">
        <div className="p-4 mb-4 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-900 dark:text-red-400">
          {error || "Buku tidak ditemukan"}
        </div>
        <Link
          to="/"
          className="inline-flex items-center text-primary-600 dark:text-primary-400 hover:underline font-medium"
        >
          ← Kembali ke daftar buku
        </Link>
      </div>
    );
  }

  return (
    <main className="pt-4 pb-16 lg:pt-8 lg:pb-24 bg-white dark:bg-gray-900 rounded-2xl shadow-xs border border-gray-100 dark:border-gray-800 antialiased">
      <div className="flex justify-between px-4 mx-auto max-w-screen-xl">
        <article className="mx-auto w-full max-w-3xl">
          <div className="mb-6">
            <Link
              to="/"
              className="inline-flex items-center text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400"
            >
              ← Kembali ke Semua Buku
            </Link>
          </div>

          <header className="mb-6 lg:mb-8">
            <h1 className="mb-2 text-3xl font-extrabold leading-tight text-gray-900 lg:text-4xl dark:text-white">
              {book.judul}
            </h1>
            <p className="text-lg text-gray-500 dark:text-gray-400">
              {book.penulis}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 mb-4">
              <time dateTime={book.created_at}>
                Ditambahkan {formatDate(book.created_at)}
              </time>
            </p>

            {error && (
              <div className="p-4 mb-6 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-800 dark:text-red-400 border border-red-200">
                {error}
              </div>
            )}

            {token && (
              <div className="flex items-center gap-3 pt-3 pb-5 border-b border-gray-100 dark:border-gray-800">
                <Link
                  to={`/books/${id}/edit`}
                  className="inline-flex items-center text-gray-900 bg-white border border-gray-300 hover:bg-gray-100 focus:ring-4 focus:ring-gray-100 font-medium rounded-lg text-sm px-4 py-2 dark:bg-gray-800 dark:text-white dark:border-gray-600 dark:hover:bg-gray-700 transition-colors"
                >
                  Edit Buku
                </Link>
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  className="inline-flex items-center text-white bg-red-600 hover:bg-red-700 focus:ring-4 focus:ring-red-300 font-medium rounded-lg text-sm px-4 py-2 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {deleting ? "Menghapus..." : "Delete Buku"}
                </button>
              </div>
            )}
          </header>

          <div className="flex flex-col sm:flex-row gap-6 mb-10">
            {book.cover_url ? (
              <img
                src={book.cover_url}
                alt={`Sampul ${book.judul}`}
                className="w-48 rounded-lg border border-gray-200 dark:border-gray-700 self-start"
              />
            ) : (
              <div className="w-48 h-64 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-400 text-sm flex items-center justify-center self-start">
                Tanpa sampul
              </div>
            )}
            <dl className="text-gray-800 dark:text-gray-200 space-y-3">
              <div>
                <dt className="text-sm text-gray-500 dark:text-gray-400">
                  Penerbit
                </dt>
                <dd className="text-lg">{book.penerbit}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-500 dark:text-gray-400">
                  Tahun Terbit
                </dt>
                <dd className="text-lg">{book.tahun_terbit}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-500 dark:text-gray-400">
                  Stok
                </dt>
                <dd className="text-lg">{book.stok} eksemplar</dd>
              </div>
            </dl>
          </div>

          <section className="p-5 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <h2 className="mb-3 text-base font-semibold text-gray-900 dark:text-white">
              Pinjam Buku Ini
            </h2>
            {!token ? (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                <Link
                  to="/login"
                  state={{ from: `/books/${id}` }}
                  className="text-primary-600 hover:underline font-medium"
                >
                  Login
                </Link>{" "}
                terlebih dahulu untuk meminjam buku.
              </p>
            ) : (
              <>
                {loanSuccess && (
                  <div className="p-4 mb-4 text-sm text-emerald-800 rounded-lg bg-emerald-50 dark:bg-gray-900 dark:text-emerald-400 border border-emerald-200">
                    Buku berhasil dipinjam.{" "}
                    <Link to="/loans" className="underline font-medium">
                      Lihat daftar peminjaman
                    </Link>
                  </div>
                )}
                {loanError && (
                  <div className="p-4 mb-4 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-900 dark:text-red-400 border border-red-200">
                    <span className="font-medium">Error:</span> {loanError}
                  </div>
                )}
                {book.stok < 1 && (
                  <p className="mb-3 text-sm text-red-600">
                    Stok buku habis, tidak dapat dipinjam.
                  </p>
                )}
                <form
                  onSubmit={handleBorrow}
                  className="grid gap-4 sm:grid-cols-3 items-end"
                >
                  <div>
                    <label
                      htmlFor="tanggal_pinjam"
                      className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                    >
                      Tanggal Pinjam
                    </label>
                    <input
                      type="date"
                      id="tanggal_pinjam"
                      value={loan.tanggal_pinjam}
                      onChange={(e) =>
                        setLoan({ ...loan, tanggal_pinjam: e.target.value })
                      }
                      className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      required
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="tanggal_kembali"
                      className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                    >
                      Rencana Kembali (opsional)
                    </label>
                    <input
                      type="date"
                      id="tanggal_kembali"
                      value={loan.tanggal_kembali}
                      onChange={(e) =>
                        setLoan({ ...loan, tanggal_kembali: e.target.value })
                      }
                      className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={borrowing || book.stok < 1}
                    className="w-full text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-primary-600 dark:hover:bg-primary-700 transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {borrowing ? "Memproses..." : "Pinjam Buku"}
                  </button>
                </form>
              </>
            )}
          </section>
        </article>
      </div>
    </main>
  );
}
