import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";

// Sama dengan aturan mimes:jpg,jpeg,png dan max:2048 pada StoreBookRequest Laravel
const ACCEPTED_TYPES = ["image/jpeg", "image/png"];
const MAX_FILE_SIZE = 2 * 1024 * 1024;

export default function BookFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    judul: "",
    penulis: "",
    penerbit: "",
    tahun_terbit: "",
    stok: "",
  });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [currentCover, setCurrentCover] = useState("");
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!isEdit) return;

    async function loadBook() {
      try {
        const data = await apiRequest(`/books/${id}`);
        setForm({
          judul: data.judul,
          penulis: data.penulis,
          penerbit: data.penerbit,
          tahun_terbit: String(data.tahun_terbit),
          stok: String(data.stok),
        });
        setCurrentCover(data.cover_url || "");
      } catch (err) {
        setNotFound(true);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadBook();
  }, [id, isEdit]);

  // Membebaskan URL pratinjau saat file berganti atau halaman ditutup
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function handleChange(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  function handleFileChange(event) {
    const selected = event.target.files[0] || null;

    if (selected && !ACCEPTED_TYPES.includes(selected.type)) {
      setError("Format sampul harus jpg, jpeg, atau png.");
      event.target.value = "";
      setFile(null);
      setPreview("");
      return;
    }

    if (selected && selected.size > MAX_FILE_SIZE) {
      setError("Ukuran file maksimal 2 MB.");
      event.target.value = "";
      setFile(null);
      setPreview("");
      return;
    }

    setError("");
    setFile(selected);
    setPreview(selected ? URL.createObjectURL(selected) : "");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    // Data dikirim sebagai multipart/form-data agar dapat membawa file
    const formData = new FormData();
    formData.append("judul", form.judul);
    formData.append("penulis", form.penulis);
    formData.append("penerbit", form.penerbit);
    formData.append("tahun_terbit", form.tahun_terbit);
    formData.append("stok", form.stok);
    if (file) formData.append("cover", file);

    if (isEdit) {
      // Method spoofing: PHP hanya membaca file pada request POST
      formData.append("_method", "PATCH");
    }

    try {
      const data = await apiRequest(isEdit ? `/books/${id}` : "/books", {
        method: "POST",
        body: formData,
      });
      navigate(`/books/${data.id ?? id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="py-16 text-center">
        <div className="inline-block w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-gray-500 dark:text-gray-400">Memuat form...</p>
      </div>
    );
  }

  return (
    <section className="max-w-2xl mx-auto my-6 p-6 sm:p-8 bg-white border border-gray-200 rounded-xl shadow-xs dark:bg-gray-800 dark:border-gray-700">
      <div className="mb-6">
        <Link
          to={isEdit ? `/books/${id}` : "/"}
          className="inline-flex items-center text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400"
        >
          ← Batal & Kembali
        </Link>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
          {isEdit ? "Edit Buku" : "Tambah Buku Baru"}
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {isEdit
            ? "Perbarui data dan sampul buku."
            : "Tambahkan buku baru ke koleksi SiPustaka."}
        </p>
      </div>

      {error && (
        <div className="p-4 mb-6 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-900 dark:text-red-400 border border-red-200">
          <span className="font-medium">Error:</span> {error}
        </div>
      )}

      {notFound ? (
        <div className="mt-4 text-center">
          <Link
            to="/"
            className="inline-flex items-center text-white bg-primary-700 hover:bg-primary-800 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-primary-600 dark:hover:bg-primary-700"
          >
            Kembali ke Daftar Buku
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="judul"
              className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
            >
              Judul Buku
            </label>
            <input
              id="judul"
              name="judul"
              value={form.judul}
              onChange={handleChange}
              maxLength={200}
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
              placeholder="Misal: Laskar Pelangi"
              required
            />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="penulis"
                className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
              >
                Penulis
              </label>
              <input
                id="penulis"
                name="penulis"
                value={form.penulis}
                onChange={handleChange}
                maxLength={150}
                className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                placeholder="Andrea Hirata"
                required
              />
            </div>
            <div>
              <label
                htmlFor="penerbit"
                className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
              >
                Penerbit
              </label>
              <input
                id="penerbit"
                name="penerbit"
                value={form.penerbit}
                onChange={handleChange}
                maxLength={150}
                className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                placeholder="Bentang Pustaka"
                required
              />
            </div>
            <div>
              <label
                htmlFor="tahun_terbit"
                className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
              >
                Tahun Terbit
              </label>
              <input
                id="tahun_terbit"
                name="tahun_terbit"
                type="number"
                value={form.tahun_terbit}
                onChange={handleChange}
                className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                placeholder="2005"
                required
              />
            </div>
            <div>
              <label
                htmlFor="stok"
                className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
              >
                Stok
              </label>
              <input
                id="stok"
                name="stok"
                type="number"
                value={form.stok}
                onChange={handleChange}
                className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                placeholder="5"
                required
              />
            </div>
          </div>
          <div>
            <label
              htmlFor="cover"
              className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
            >
              Sampul (opsional, jpg/jpeg/png, maks. 2 MB)
            </label>
            <input
              id="cover"
              name="cover"
              type="file"
              accept=".jpg,.jpeg,.png"
              onChange={handleFileChange}
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
            />
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Format jpg, jpeg, atau png dengan ukuran maksimal 2 MB.
            </p>
            {(preview || currentCover) && (
              <div className="mt-3">
                <img
                  src={preview || currentCover}
                  alt="Pratinjau sampul"
                  className="w-28 h-40 object-cover rounded-lg border border-gray-200 dark:border-gray-600"
                />
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  {preview
                    ? "Pratinjau sampul baru"
                    : "Sampul saat ini (pilih file lain untuk menggantinya)"}
                </p>
              </div>
            )}
          </div>
          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-3 text-center dark:bg-primary-600 dark:hover:bg-primary-700 transition-colors disabled:opacity-50 cursor-pointer"
            >
              {submitting
                ? "Menyimpan..."
                : isEdit
                  ? "Simpan Perubahan"
                  : "Simpan Buku"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
