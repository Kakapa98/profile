import Link from 'next/link'

export const authField = 'mt-1.5 w-full rounded-xl border border-line bg-bg px-4 py-3 text-ink focus:border-accent'

export default function AuthCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen place-items-center px-4 py-12">
      <div className="card w-full max-w-md p-8">
        <h1 className="mb-6 font-display text-2xl font-bold">{title}</h1>
        {children}
        <Link href="/admin" className="mt-6 inline-block text-sm text-accent hover:underline">← Back to login</Link>
      </div>
    </main>
  )
}
