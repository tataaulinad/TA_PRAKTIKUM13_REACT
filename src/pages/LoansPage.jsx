import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

function formatDate(dateString) {
  if (!dateString) return "-";
  const date = /^\d{4}-\d{2}-\d{2}$/.test(dateString)
    ? new Date(`${dateString}T00:00:00`)
    : new Date(dateString);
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

export default function LoansPage() {
  const { user } = useAuth();
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    async function loadLoans() {
      try {
        // GET /loans memerlukan token Sanctum
        const data = await apiRequest("/loans");
        setLoans(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadLoans();
  }, [reloadKey]);

  async function handleReturn(loan) {
    setError("");
    setSuccess("");
    setBusyId(loan.id);

    try {
      await apiRequest(`/loans/${loan.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          status: "Dikembalikan",
          tanggal_kembali: today(),
        }),
      });
      setSuccess(`Buku "${loan.book?.judul}" ditandai sebagai Dikembalikan.`);
      setReloadKey((k) => k + 1);
    } catch (err) {
      // Mis. 403 dari Laravel jika peminjaman bukan milik sendiri
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(loan) {
    const confirmed = window.confirm(
      `Hapus data peminjaman "${loan.book?.judul}"?`,
    );
    if (!confirmed) return;

    setError("");
    setSuccess("");
    setBusyId(loan.id);

    try {
      await apiRequest(`/loans/${loan.id}`, { method: "DELETE" });
      setSuccess("Data peminjaman berhasil dihapus.");
      setReloadKey((k) => k + 1);
    } catch (err) {
      // Mis. 403 dari Laravel jika peminjaman bukan milik sendiri
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  if (loading) {
    return (
      <div className="py-16 text-center">
        <div className="inline-block w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-gray-500 dark:text-gray-400">
          Memuat peminjaman...
        </p>
      </div>
    );
  }

  // GET /loans mengembalikan semua peminjaman; tampilan "Milik Saya" disaring per user
  const visible = showAll
    ? loans
    : loans.filter((l) => Number(l.user_id) === Number(user?.id));

  return (
    <section className="bg-white dark:bg-gray-900 rounded-2xl shadow-xs border border-gray-100 dark:border-gray-800 overflow-hidden">
      <div className="py-8 px-4 mx-auto max-w-screen-xl lg:py-12 lg:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
          <div>
            <h2 className="mb-2 text-3xl tracking-tight font-extrabold text-gray-900 dark:text-white">
              {showAll ? "Semua Peminjaman" : "Peminjaman Saya"}
            </h2>
            <p className="font-light text-gray-500 dark:text-gray-400">
              {showAll
                ? "Seluruh peminjaman anggota. Mengubah atau menghapus milik orang lain ditolak backend (403)."
                : "Daftar buku yang Anda pinjam."}
            </p>
          </div>
          <div className="inline-flex rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 p-1 text-sm font-medium self-start">
            <button
              onClick={() => setShowAll(false)}
              className={`px-3 py-1.5 rounded-md cursor-pointer ${
                !showAll
                  ? "bg-primary-700 text-white"
                  : "text-gray-700 dark:text-gray-300"
              }`}
            >
              Milik Saya
            </button>
            <button
              onClick={() => setShowAll(true)}
              className={`px-3 py-1.5 rounded-md cursor-pointer ${
                showAll
                  ? "bg-primary-700 text-white"
                  : "text-gray-700 dark:text-gray-300"
              }`}
            >
              Semua Anggota
            </button>
          </div>
        </div>

        {error && (
          <div
            className="p-4 mb-6 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-800 dark:text-red-400 border border-red-200 dark:border-red-900"
            role="alert"
          >
            <span className="font-medium">Error:</span> {error}
          </div>
        )}

        {success && (
          <div className="p-4 mb-6 text-sm text-emerald-800 rounded-lg bg-emerald-50 dark:bg-gray-900 dark:text-emerald-400 border border-emerald-200">
            {success}
          </div>
        )}

        {visible.length === 0 ? (
          <div className="text-center py-16 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
              Belum ada peminjaman
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Pilih buku di{" "}
              <Link to="/" className="text-primary-600 hover:underline">
                daftar buku
              </Link>{" "}
              lalu tekan Pinjam Buku.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
            <table className="w-full text-sm text-left text-gray-700 dark:text-gray-300">
              <thead className="text-xs uppercase text-gray-500 bg-gray-50 dark:bg-gray-800 dark:text-gray-400">
                <tr>
                  <th className="px-4 py-3">Buku</th>
                  {showAll && <th className="px-4 py-3">Peminjam</th>}
                  <th className="px-4 py-3">Tgl Pinjam</th>
                  <th className="px-4 py-3">Tgl Kembali</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((loan) => (
                  <tr
                    key={loan.id}
                    className="border-t border-gray-100 dark:border-gray-700"
                  >
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                      <Link
                        to={`/books/${loan.book_id}`}
                        className="hover:text-primary-600 hover:underline"
                      >
                        {loan.book?.judul || `Buku #${loan.book_id}`}
                      </Link>
                    </td>
                    {showAll && (
                      <td className="px-4 py-3">
                        {loan.user?.name || `Pengguna #${loan.user_id}`}
                        {Number(loan.user_id) === Number(user?.id) && (
                          <span className="ml-1 text-xs text-primary-600">
                            (Anda)
                          </span>
                        )}
                      </td>
                    )}
                    <td className="px-4 py-3">
                      {formatDate(loan.tanggal_pinjam)}
                    </td>
                    <td className="px-4 py-3">
                      {formatDate(loan.tanggal_kembali)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-sm text-xs font-medium ${
                          loan.status === "Dikembalikan"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {loan.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      {loan.status !== "Dikembalikan" && (
                        <button
                          onClick={() => handleReturn(loan)}
                          disabled={busyId === loan.id}
                          className="mr-2 px-3 py-1.5 text-xs font-medium text-primary-700 bg-primary-50 hover:bg-primary-100 rounded-lg disabled:opacity-50 cursor-pointer"
                        >
                          Tandai Dikembalikan
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(loan)}
                        disabled={busyId === loan.id}
                        className="px-3 py-1.5 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg disabled:opacity-50 cursor-pointer"
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
