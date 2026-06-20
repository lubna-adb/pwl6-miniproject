import { db } from "./db";
import fs from "fs";

function render(content: string) {
  const layout = fs.readFileSync("./views/layout.html", "utf8");
  return layout.replace("{{content}}", content);
}

function html(content: string) {
  return new Response(render(content), {
    headers: { "Content-Type": "text/html" },
  });
}

function buildJurusanOptions(jurusanList: any[], selectedId?: string | number) {
  return jurusanList
    .map((j) => {
      const isSelected =
        selectedId !== undefined && String(selectedId) === String(j.id)
          ? "selected"
          : "";
      return `<option value="${j.id}" ${isSelected}>${j.nama_jurusan}</option>`;
    })
    .join("");
}

Bun.serve({
  port: 8080,
  async fetch(req) {
    const url = new URL(req.url);

    // ============ MAHASISWA ============

    // LIST MAHASISWA (join ke jurusan biar nama jurusan ikut tampil)
    if (url.pathname == "/" && req.method == "GET") {
      const [rows]: any = await db.query(`
        SELECT mahasiswa.id, mahasiswa.nama, mahasiswa.angkatan,
               jurusan.nama_jurusan
        FROM mahasiswa
        LEFT JOIN jurusan ON mahasiswa.jurusan_id = jurusan.id
        ORDER BY mahasiswa.id
      `);

      let table = "";
      rows.forEach((m: any) => {
        table += `
          <tr>
            <td class="p-2">${m.id}</td>
            <td class="p-2">${m.nama}</td>
            <td class="p-2">${m.nama_jurusan ?? "-"}</td>
            <td class="p-2">${m.angkatan}</td>
            <td class="p-2">
              <a class="text-blue-500" href="/edit/${m.id}">Edit</a>
              <a class="text-red-500 ml-2" href="/hapus/${m.id}">Hapus</a>
            </td>
          </tr>
        `;
      });

      let view = fs.readFileSync("./views/mahasiswa.html", "utf8");
      view = view.replace("{{rows}}", table);

      return html(view);
    }

    // FORM TAMBAH MAHASISWA
    if (url.pathname == "/tambah" && req.method == "GET") {
      const [jurusanList]: any = await db.query(
        "SELECT * FROM jurusan ORDER BY nama_jurusan"
      );

      let view = fs.readFileSync("./views/form.html", "utf8");
      view = view
        .replace("{{action}}", "/simpan")
        .replace("{{nama}}", "")
        .replace("{{jurusan_options}}", buildJurusanOptions(jurusanList))
        .replace("{{angkatan}}", "");

      return html(view);
    }

    // SIMPAN MAHASISWA BARU
    if (url.pathname == "/simpan" && req.method == "POST") {
      const body = await req.formData();
      await db.query(
        "INSERT INTO mahasiswa (nama, jurusan_id, angkatan) VALUES (?, ?, ?)",
        [body.get("nama"), body.get("jurusan_id"), body.get("angkatan")]
      );
      return Response.redirect("/", 302);
    }

    // FORM EDIT MAHASISWA
    if (url.pathname.startsWith("/edit/") && req.method == "GET") {
      const id = url.pathname.split("/")[2];
      const [rows]: any = await db.query(
        "SELECT * FROM mahasiswa WHERE id=?",
        [id]
      );
      const m = rows[0];

      if (!m) return new Response("Mahasiswa tidak ditemukan", { status: 404 });

      const [jurusanList]: any = await db.query(
        "SELECT * FROM jurusan ORDER BY nama_jurusan"
      );

      let view = fs.readFileSync("./views/form.html", "utf8");
      view = view
        .replace("{{action}}", `/update/${id}`)
        .replace("{{nama}}", m.nama)
        .replace(
          "{{jurusan_options}}",
          buildJurusanOptions(jurusanList, m.jurusan_id)
        )
        .replace("{{angkatan}}", String(m.angkatan ?? ""));

      return html(view);
    }

    // UPDATE MAHASISWA
    if (url.pathname.startsWith("/update/") && req.method == "POST") {
      const id = url.pathname.split("/")[2];
      const body = await req.formData();

      await db.query(
        "UPDATE mahasiswa SET nama=?, jurusan_id=?, angkatan=? WHERE id=?",
        [body.get("nama"), body.get("jurusan_id"), body.get("angkatan"), id]
      );
      return Response.redirect("/", 302);
    }

    // HAPUS MAHASISWA
    if (url.pathname.startsWith("/hapus/") && req.method == "GET") {
      const id = url.pathname.split("/")[2];
      await db.query("DELETE FROM mahasiswa WHERE id=?", [id]);
      return Response.redirect("/", 302);
    }

    // ============ JURUSAN ============

    // LIST JURUSAN
    if (url.pathname == "/jurusan" && req.method == "GET") {
      const [rows]: any = await db.query("SELECT * FROM jurusan ORDER BY id");
      let table = "";

      rows.forEach((j: any) => {
        table += `
          <tr>
            <td class="p-2">${j.id}</td>
            <td class="p-2">${j.nama_jurusan}</td>
            <td class="p-2">
              <a class="text-blue-500" href="/jurusan/edit/${j.id}">Edit</a>
              <a class="text-red-500 ml-2" href="/jurusan/hapus/${j.id}">Hapus</a>
            </td>
          </tr>
        `;
      });

      let view = fs.readFileSync("./views/jurusan.html", "utf8");
      view = view.replace("{{rows}}", table);

      return html(view);
    }

    // FORM TAMBAH JURUSAN
    if (url.pathname == "/jurusan/tambah" && req.method == "GET") {
      let view = fs.readFileSync("./views/form-jurusan.html", "utf8");
      view = view
        .replace("{{action}}", "/jurusan/simpan")
        .replace("{{nama_jurusan}}", "");

      return html(view);
    }

    // SIMPAN JURUSAN BARU
    if (url.pathname == "/jurusan/simpan" && req.method == "POST") {
      const body = await req.formData();
      await db.query("INSERT INTO jurusan (nama_jurusan) VALUES (?)", [
        body.get("nama_jurusan"),
      ]);
      return Response.redirect("/jurusan", 302);
    }

    // FORM EDIT JURUSAN
    if (url.pathname.startsWith("/jurusan/edit/") && req.method == "GET") {
      const id = url.pathname.split("/")[3];
      const [rows]: any = await db.query(
        "SELECT * FROM jurusan WHERE id=?",
        [id]
      );
      const j = rows[0];

      if (!j) return new Response("Jurusan tidak ditemukan", { status: 404 });

      let view = fs.readFileSync("./views/form-jurusan.html", "utf8");
      view = view
        .replace("{{action}}", `/jurusan/update/${id}`)
        .replace("{{nama_jurusan}}", j.nama_jurusan);

      return html(view);
    }

    // UPDATE JURUSAN
    if (url.pathname.startsWith("/jurusan/update/") && req.method == "POST") {
      const id = url.pathname.split("/")[3];
      const body = await req.formData();
      await db.query("UPDATE jurusan SET nama_jurusan=? WHERE id=?", [
        body.get("nama_jurusan"),
        id,
      ]);
      return Response.redirect("/jurusan", 302);
    }

    // HAPUS JURUSAN (dicegah kalau masih dipakai mahasiswa, biar foreign key konsisten)
    if (url.pathname.startsWith("/jurusan/hapus/") && req.method == "GET") {
      const id = url.pathname.split("/")[3];

      const [used]: any = await db.query(
        "SELECT COUNT(*) as total FROM mahasiswa WHERE jurusan_id=?",
        [id]
      );

      if (used[0].total > 0) {
        return html(`
          <h2 class="text-xl font-bold mb-4 text-red-600">Tidak bisa dihapus</h2>
          <p class="mb-4">Jurusan ini masih dipakai oleh ${used[0].total} mahasiswa.</p>
          <a href="/jurusan" class="text-blue-500">Kembali ke daftar jurusan</a>
        `);
      }

      await db.query("DELETE FROM jurusan WHERE id=?", [id]);
      return Response.redirect("/jurusan", 302);
    }

    return new Response("Not Found", { status: 404 });
  },
});

console.log("Server jalan di http://localhost:8080");
