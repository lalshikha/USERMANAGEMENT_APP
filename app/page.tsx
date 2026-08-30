import { LoginForm } from "@/components/login-form";
export default function HomePage() {
  return (
    <main className="min-h-screen px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-[80vh] max-w-5xl items-center justify-center">
        <div className="grid w-full overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl lg:grid-cols-[1.1fr_0.9fr]">
          <section className="hidden bg-slate-900 p-10 text-slate-50 lg:flex lg:flex-col lg:justify-between">
            <div>
              <div className="inline-flex rounded-full border border-slate-700 px-3 py-1 text-sm text-slate-300">Vercel-ready Next.js app</div>
              <h1 className="mt-6 text-4xl font-semibold leading-tight">User Management App</h1>
              <p className="mt-4 max-w-xl text-base text-slate-300">Fixed login, Add User, Search User, edit selected user, and delete selected user(s), aligned to the attached requirements.</p>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-5 text-sm text-slate-300">
              <p className="font-medium text-slate-100">Default demo credentials</p>
              <p className="mt-2">Username: user</p>
              <p>Password: 1234</p>
            </div>
          </section>
          <section className="p-6 sm:p-8 lg:p-10">
            <div className="mx-auto max-w-md">
              <p className="text-sm font-medium text-teal-700">Welcome</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">Login</h2>
              <p className="mt-3 text-sm text-slate-600">Enter the required username and password to open the Add User and Search User page.</p>
              <div className="mt-8"><LoginForm /></div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
