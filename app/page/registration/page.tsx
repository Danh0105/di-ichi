"use client";

import { useEffect, useState } from "react";
import {
  Building2,
  CalendarDays,
  CheckCircle2,
  Mail,
  Phone,
  School,
  Send,
  User,
} from "lucide-react";

const grades = [
  "Lớp 1",
  "Lớp 2",
  "Lớp 3",
  "Lớp 4",
  "Lớp 5",
  "Lớp 6",
  "Lớp 7",
  "Lớp 8",
  "Lớp 9",
  "Khác",
];

const programs = [
  "Kỹ năng sống: TH - THCS",
  "STEM: TH - THCS",
  "Công dân số",
  "AI: TH - THCS",
  "Tiếng Anh: TH - THCS",
  "Tin học ICDL",
];

// Phiếu đăng ký gửi về CRM Di-Ichi: tạo ứng viên của "Hệ thống" (không tính cho Sale nào).
const CRM_API = "https://be.di-ichi.edu.vn";

type Branch = { id: string; name: string };

function apiMessage(body: unknown, fallback: string) {
  const message = (body as { message?: unknown } | null)?.message;
  if (Array.isArray(message)) return message.join(" ");
  return typeof message === "string" && message ? message : fallback;
}

export default function RegistrationFormPage() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${CRM_API}/public/registrations/options`)
      .then((response) => response.json())
      .then((body) => setBranches(body?.data?.branches ?? []))
      .catch(() => setError("Không tải được danh sách cơ sở. Vui lòng tải lại trang."));
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending) return;
    const form = e.currentTarget;
    const formData = new FormData(form);
    const text = (name: string) => String(formData.get(name) ?? "").trim();
    const payload: Record<string, unknown> = {
      branchId: text("branchId"),
      studentName: text("studentName"),
      parentName: text("parentName"),
      phone: text("phone").replace(/[\s.]/g, ""),
      programs: formData.getAll("programs").map(String),
      website: text("website"),
    };
    for (const [field, name] of [
      ["birthDate", "birthday"],
      ["grade", "grade"],
      ["school", "school"],
      ["email", "email"],
    ]) {
      const value = text(name);
      if (value) payload[field] = value;
    }

    setSending(true);
    setError("");
    try {
      const response = await fetch(`${CRM_API}/public/registrations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await response.json().catch(() => null);
      if (!response.ok || !body?.success) {
        setError(apiMessage(body, "Không gửi được phiếu đăng ký, vui lòng thử lại."));
        return;
      }
      form.reset();
      setDone(true);
    } catch {
      setError("Không gửi được phiếu đăng ký, vui lòng kiểm tra kết nối và thử lại.");
    } finally {
      setSending(false);
    }
  };

  return (
    <main className="bg-slate-50 py-20">
      <section className="mx-auto max-w-5xl px-6">
        <div className="overflow-hidden rounded-[36px] bg-white shadow-2xl border border-slate-100">
          <div className="bg-[#07142B] px-8 py-10 text-center text-white">
            <p className="text-yellow-400 font-black uppercase tracking-[4px]">
              DI-ICHI Education
            </p>

            <h1 className="mt-4 text-4xl lg:text-5xl font-black">
              Phiếu đăng ký học
            </h1>

            <p className="mt-4 text-white/70">
              Quý phụ huynh vui lòng điền đầy đủ thông tin bên dưới
            </p>
          </div>

          {done ? (
            <div role="status" className="p-8 lg:p-14 text-center">
              <CheckCircle2 className="mx-auto text-yellow-400" size={56} />
              <h2 className="mt-5 text-3xl font-black text-slate-900">
                Đăng ký thành công!
              </h2>
              <p className="mt-3 text-slate-600">
                ICHI sẽ liên hệ phụ huynh sớm nhất.
              </p>
              <button
                type="button"
                onClick={() => setDone(false)}
                className="mt-8 h-14 rounded-2xl bg-yellow-400 px-8 font-black text-slate-900 hover:bg-yellow-300 transition"
              >
                Đăng ký thêm học viên
              </button>
            </div>
          ) : (
          <form onSubmit={handleSubmit} className="p-8 lg:p-10 space-y-10">
            {/* Ô ẩn chống bot: người thật không thấy và để trống. */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="hidden"
            />
            {/* THÔNG TIN HỌC VIÊN */}
            <div>
              <h2 className="text-2xl font-black text-slate-900 mb-6">
                1. Thông tin học viên
              </h2>

              <div className="grid md:grid-cols-2 gap-5">
                <div className="md:col-span-2">
                  <label className="mb-3 block font-bold text-slate-800">
                    Cơ sở đăng ký học
                  </label>
                  <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 focus-within:border-yellow-400 focus-within:ring-4 focus-within:ring-yellow-100 transition">
                    <div className="text-yellow-500">
                      <Building2 size={20} />
                    </div>
                    <select
                      name="branchId"
                      required
                      defaultValue=""
                      className="h-14 w-full bg-transparent text-slate-900 outline-none"
                    >
                      <option value="" disabled>
                        {branches.length ? "Chọn cơ sở" : "Đang tải cơ sở..."}
                      </option>
                      {branches.map((branch) => (
                        <option key={branch.id} value={branch.id}>
                          {branch.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <Field
                  icon={<User size={20} />}
                  label="Họ tên học viên đăng ký học"
                  name="studentName"
                  placeholder="Nhập họ tên học viên"
                />

                <Field
                  icon={<CalendarDays size={20} />}
                  label="Ngày, tháng, năm sinh"
                  name="birthday"
                  type="date"
                />

                <div className="md:col-span-2">
                  <label className="mb-3 block font-bold text-slate-800">
                    Lớp học hiện tại
                  </label>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                    {grades.map((grade) => (
                      <label
                        key={grade}
                        className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 cursor-pointer hover:border-yellow-400 transition"
                      >
                        <input
                          type="radio"
                          name="grade"
                          value={grade}
                          required
                          className="accent-yellow-400"
                        />
                        <span className="font-semibold text-slate-800">
                          {grade}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                <Field
                  icon={<School size={20} />}
                  label="Trường đang học"
                  name="school"
                  placeholder="Nhập tên trường"
                  className="md:col-span-2"
                />
              </div>
            </div>

            {/* THÔNG TIN PHỤ HUYNH */}
            <div>
              <h2 className="text-2xl font-black text-slate-900 mb-6">
                2. Thông tin phụ huynh
              </h2>

              <div className="grid md:grid-cols-2 gap-5">
                <Field
                  icon={<User size={20} />}
                  label="Họ và tên phụ huynh"
                  name="parentName"
                  placeholder="Nhập họ tên phụ huynh"
                />

                <Field
                  icon={<Phone size={20} />}
                  label="Số điện thoại liên lạc"
                  name="phone"
                  placeholder="Nhập số điện thoại"
                />

                <Field
                  icon={<Mail size={20} />}
                  label="Email"
                  name="email"
                  type="email"
                  placeholder="Nhập email"
                  className="md:col-span-2"
                />
              </div>
            </div>

            {/* CHƯƠNG TRÌNH ĐĂNG KÝ */}
            <div>
              <h2 className="text-2xl font-black text-slate-900 mb-6">
                3. Đăng ký chương trình
              </h2>

              <div className="grid md:grid-cols-2 gap-4">
                {programs.map((program) => (
                  <label
                    key={program}
                    className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 cursor-pointer hover:border-yellow-400 hover:bg-yellow-50 transition"
                  >
                    <input
                      type="checkbox"
                      name="programs"
                      value={program}
                      className="h-5 w-5 accent-yellow-400"
                    />

                    <span className="font-bold text-slate-900">{program}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* XÁC NHẬN */}
            <div className="rounded-[28px] bg-slate-50 border border-slate-200 p-6">
              <h2 className="text-2xl font-black text-slate-900 mb-5">
                4. Xác nhận đăng ký
              </h2>

              <div className="space-y-4">
                <label className="flex gap-3 text-slate-700 leading-7">
                  <input
                    type="checkbox"
                    required
                    className="mt-1 h-5 w-5 accent-yellow-400"
                  />
                  <span>
                    Tôi xác nhận các thông tin trên là hoàn toàn chính xác.
                  </span>
                </label>

                <label className="flex gap-3 text-slate-700 leading-7">
                  <input
                    type="checkbox"
                    required
                    className="mt-1 h-5 w-5 accent-yellow-400"
                  />
                  <span>
                    Tôi đồng ý nhận thông tin khóa học và lịch khai giảng.
                  </span>
                </label>
              </div>
            </div>

            <div className="rounded-[28px] bg-[#07142B] p-6 text-white">
              <div className="flex gap-4">
                <CheckCircle2 className="shrink-0 text-yellow-400" size={28} />
                <p className="leading-8 text-white/85">
                  ICHI chân thành cảm ơn quý khách hàng. Rất hân hạnh được đồng
                  hành cùng các em học sinh và quý phụ huynh.
                </p>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 font-semibold text-red-700"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={sending}
              className="flex h-16 w-full items-center justify-center gap-3 rounded-2xl bg-yellow-400 text-slate-900 font-black text-lg hover:bg-yellow-300 transition disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Send size={22} />
              {sending ? "Đang gửi..." : "Gửi phiếu đăng ký"}
            </button>
          </form>
          )}
        </div>
      </section>
    </main>
  );
}

function Field({
  label,
  name,
  placeholder,
  type = "text",
  icon,
  className = "",
}: {
  label: string;
  name: string;
  placeholder?: string;
  type?: string;
  icon: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="mb-3 block font-bold text-slate-800">{label}</label>

      <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 focus-within:border-yellow-400 focus-within:ring-4 focus-within:ring-yellow-100 transition">
        <div className="text-yellow-500">{icon}</div>

        <input
          name={name}
          type={type}
          required={name !== "email"}
          pattern={name === "phone" ? "(\\+84|0)[0-9 .]{9,13}" : undefined}
          title={name === "phone" ? "Số điện thoại bắt đầu bằng 0 hoặc +84" : undefined}
          placeholder={placeholder}
          className="h-14 w-full bg-transparent text-slate-900 placeholder:text-slate-400 outline-none"
        />
      </div>
    </div>
  );
}
