/* Phần dùng chung và phần hiển thị của từng trang. */
const $ = s => document.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const money = n => Number(n).toLocaleString("vi-VN") + " đ";
const day = s => s.split("-").reverse().join("/");

// Hình minh họa đặt tên theo mã dịch vụ.
const picture = s => `<img src="images/dich-vu/${encodeURIComponent(s.slug)}.webp" alt="" width="482" height="336">`;
const link = s => `dich-vu.html?id=${encodeURIComponent(s.slug)}`;
const cards = list => list.map(s => `<a class="service" href="${link(s)}">${picture(s)}
  <h3>${esc(s.name)}</h3><p>${esc(s.summary)}</p><span class="more">Xem chi tiết</span></a>`).join("");
const fail = (box, e) => {
  console.error(e);
  box.innerHTML = `<p class="note error" role="alert">Chưa tải được dữ liệu. Bạn kiểm tra kết nối mạng rồi tải lại trang.</p>`;
};

if (!DB.online) document.body.insertAdjacentHTML("afterbegin",
  `<p class="preview">Chế độ xem thử: chưa kết nối Supabase, dữ liệu chỉ lưu trên trình duyệt này.</p>`);

async function homePage() {
  const box = $("#services");
  try { box.innerHTML = cards(await DB.services()); } catch (e) { fail(box, e); }
}

async function detailPage() {
  const box = $("#detail");
  try {
    const all = await DB.services();
    const id = new URLSearchParams(location.search).get("id");
    const s = all.find(x => x.slug === id);
    if (!s) {
      box.innerHTML = `<section class="band"><div class="wrap"><h1>${id ? "Không tìm thấy dịch vụ này" : "Dịch vụ của HYLUX"}</h1>
        <p class="lead">Chọn một dịch vụ để xem hạng mục, quy trình và chi phí.</p><div class="services">${cards(all)}</div></div></section>`;
      return;
    }
    document.title = `${s.name} | HYLUX`;
    box.innerHTML = `
      <section class="band yellow"><div class="wrap split">
        <div><a class="back" href="dich-vu.html">Tất cả dịch vụ</a><h1>${esc(s.name)}</h1><p class="lead">${esc(s.summary)}</p>
          <a class="btn dark" href="dang-ky.html?dich-vu=${encodeURIComponent(s.slug)}">Đăng ký tư vấn</a></div>
        <div class="plate">${picture(s)}</div></div></section>
      <section class="band"><div class="wrap split top">
        <div><h2>Dành cho ai</h2><p>${esc(s.description)}</p>
          <dl class="facts"><div><dt>Chi phí dự kiến từ</dt><dd>${money(s.price_from)}</dd></div>
          <div><dt>Thời gian dự kiến</dt><dd>${esc(s.duration)}</dd></div></dl>
          <p class="small">Mức tham khảo, báo giá cụ thể sau khi khảo sát.</p></div>
        <div><h2>Bạn nhận được</h2><ul class="ticks">${s.features.map(f => `<li>${esc(f)}</li>`).join("")}</ul></div></div></section>
      <section class="band pale"><div class="wrap"><h2>Các bước thực hiện</h2>
        <ol class="steps">${s.steps.map(x => `<li>${esc(x)}</li>`).join("")}</ol></div></section>
      <section class="band"><div class="wrap"><h2>Dịch vụ khác</h2>
        <div class="services">${cards(all.filter(x => x !== s).slice(0, 3))}</div></div></section>`;
  } catch (e) { fail(box, e); }
}

async function requestPage() {
  const form = $("#form"), list = $("#list"), status = $("#status"), submit = $("#submit"), cancel = $("#cancel");
  let services = [], rows = [], editing = null;
  const say = (text, bad) => { status.textContent = text; status.className = "note" + (bad ? " error" : ""); status.hidden = !text; };
  const d = new Date();
  const today = [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
  form.preferred_date.min = today;

  function stopEdit() {
    editing = null; form.reset(); form.preferred_date.min = today;
    $("#form-title").textContent = "Gửi yêu cầu mới"; submit.textContent = "Gửi yêu cầu"; cancel.hidden = true;
  }
  function draw() {
    list.innerHTML = rows.length ? rows.map(r => `<li data-id="${esc(r.id)}">
      <h3>${esc(services.find(s => s.slug === r.service_slug)?.name || r.service_slug)}</h3>
      <p>${esc(r.full_name)}${r.company ? ", " + esc(r.company) : ""}<br>${esc(r.phone)}<br>Ngày hẹn: ${esc(day(r.preferred_date))}</p>
      ${r.message ? `<p class="msg">${esc(r.message)}</p>` : ""}
      <div class="row"><button type="button" class="btn line" data-act="edit">Sửa</button><button type="button" class="btn line" data-act="ask">Hủy yêu cầu</button></div></li>`).join("")
      : `<li class="empty">Bạn chưa có yêu cầu nào. Yêu cầu đã gửi sẽ hiện ở đây để bạn sửa hoặc hủy.</li>`;
  }
  async function refresh() { rows = await DB.list(); draw(); }

  try {
    services = await DB.services();
    form.service_slug.insertAdjacentHTML("beforeend", services.map(s => `<option value="${esc(s.slug)}">${esc(s.name)}</option>`).join(""));
    const wanted = new URLSearchParams(location.search).get("dich-vu");
    if (services.some(s => s.slug === wanted)) form.service_slug.value = wanted;
    await refresh();
  } catch (e) { fail(list, e); }

  form.addEventListener("submit", async ev => {
    ev.preventDefault();
    const row = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]));
    if (row.full_name.length < 2) { say("Bạn nhập họ tên từ 2 ký tự trở lên.", true); form.full_name.focus(); return; }
    submit.disabled = true;
    try {
      const wasEditing = editing;
      if (wasEditing) await DB.update(wasEditing, row); else await DB.insert(row);
      stopEdit(); await refresh();
      say(wasEditing ? "Đã lưu thay đổi." : "Đã gửi yêu cầu. Bạn có thể sửa hoặc hủy trong danh sách.");
    } catch (e) { console.error(e); say("Chưa lưu được yêu cầu. Bạn thử lại sau ít phút.", true); }
    submit.disabled = false;
  });
  cancel.addEventListener("click", () => { stopEdit(); say(""); });

  list.addEventListener("click", async ev => {
    const act = ev.target.dataset.act;
    if (!act) return;
    const li = ev.target.closest("li"), row = rows.find(r => String(r.id) === li.dataset.id);
    if (act === "edit") {
      editing = row.id;
      for (const k of ["service_slug", "full_name", "phone", "company", "preferred_date", "message"]) form[k].value = row[k] || "";
      if (row.preferred_date < today) form.preferred_date.min = row.preferred_date;
      $("#form-title").textContent = "Sửa yêu cầu"; submit.textContent = "Lưu thay đổi"; cancel.hidden = false; say("");
      form.scrollIntoView({ block: "center" }); form.full_name.focus({ preventScroll: true });
    } else if (act === "ask") {
      ev.target.parentElement.innerHTML = `<span>Hủy yêu cầu này?</span><button type="button" class="btn dark" data-act="delete">Hủy yêu cầu</button><button type="button" class="btn line" data-act="keep">Giữ lại</button>`;
      li.querySelector('[data-act="keep"]').focus();
    } else if (act === "keep") draw();
    else if (act === "delete") {
      ev.target.disabled = true;
      try {
        await DB.remove(row.id);
        if (editing === row.id) stopEdit();
        await refresh(); say("Đã hủy yêu cầu.");
      } catch (e) { console.error(e); draw(); say("Chưa hủy được yêu cầu. Bạn thử lại sau ít phút.", true); }
    }
  });
}

({ home: homePage, detail: detailPage, request: requestPage })[document.body.dataset.page]?.();
