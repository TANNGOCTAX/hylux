/* Lớp truy cập dữ liệu.
   - Đã điền js/config.js: đọc và ghi trên Supabase.
   - Chưa điền: chế độ xem thử, dữ liệu chỉ nằm trong trình duyệt này. */
const DB = (() => {
  const { supabaseUrl, supabaseKey } = window.HYLUX_CONFIG || {};
  const online = Boolean(supabaseUrl && supabaseKey);
  const FIELDS = ["service_slug", "full_name", "phone", "company", "preferred_date", "message"];
  const STORE = "hylux-xem-thu";
  let clientPromise;

  function client() {
    clientPromise ??= new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js";
      s.onload = () => resolve(window.supabase.createClient(supabaseUrl, supabaseKey));
      s.onerror = () => reject(new Error("Không tải được thư viện Supabase"));
      document.head.append(s);
    });
    return clientPromise;
  }
  const unwrap = ({ data, error }) => { if (error) throw error; return data; };
  const pick = row => Object.fromEntries(FIELDS.map(k => [k, row[k] ?? ""]));

  // Mỗi khách được cấp một phiên ẩn danh, nên không cần đăng ký tài khoản.
  async function ensureUser(sb) {
    const { session } = unwrap(await sb.auth.getSession());
    if (!session) unwrap(await sb.auth.signInAnonymously());
  }

  const remote = {
    async services() {
      return unwrap(await (await client()).from("services").select("*").order("sort_order"));
    },
    async list() {
      const sb = await client();
      const { session } = unwrap(await sb.auth.getSession());
      if (!session) return [];
      return unwrap(await sb.from("consultations").select("*").order("created_at", { ascending: false }));
    },
    async insert(row) {
      const sb = await client();
      await ensureUser(sb);
      return unwrap(await sb.from("consultations").insert(pick(row)).select().single());
    },
    async update(id, row) {
      return unwrap(await (await client()).from("consultations").update(pick(row)).eq("id", id).select().single());
    },
    async remove(id) {
      return unwrap(await (await client()).from("consultations").delete().eq("id", id).select().single());
    }
  };

  const read = () => JSON.parse(localStorage.getItem(STORE) || "[]");
  const save = rows => localStorage.setItem(STORE, JSON.stringify(rows));
  const local = {
    async services() {
      const r = await fetch("data/services.json");
      if (!r.ok) throw new Error("Không đọc được dữ liệu dịch vụ");
      return r.json();
    },
    async list() { return read(); },
    async insert(row) {
      const item = { ...pick(row), id: String(Date.now()), created_at: new Date().toISOString() };
      save([item, ...read()]);
      return item;
    },
    async update(id, row) { save(read().map(r => r.id === id ? { ...r, ...pick(row) } : r)); },
    async remove(id) { save(read().filter(r => r.id !== id)); }
  };

  return { online, ...(online ? remote : local) };
})();
