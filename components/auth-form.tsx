'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Eye, EyeOff, Lock, Mail, User } from 'lucide-react'

export function AuthForm({ mode }: { mode: 'login' | 'signup' }) {
  const router = useRouter()
  const isSignup = mode === 'signup'
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    // Demo only: no real backend connected yet.
    setTimeout(() => {
      router.push('/profile')
    }, 700)
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 sm:p-8">
      <div className="mb-6 text-center">
        <Link href="/" className="inline-flex items-center gap-2">
          <span className="flex size-10 items-center justify-center rounded-lg bg-primary text-lg font-bold text-primary-foreground">
            V
          </span>
          <span className="text-2xl font-extrabold text-foreground">Velnoxa</span>
        </Link>
        <h1 className="mt-5 text-2xl font-bold text-foreground">
          {isSignup ? 'Create your account' : 'Welcome back'}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {isSignup ? 'Join Velnoxa and start shopping' : 'Login to continue shopping'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {isSignup && (
          <Field label="Full name" icon={<User className="size-4" />}>
            <input
              required
              type="text"
              placeholder="Jane Doe"
              className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
          </Field>
        )}
        <Field label="Email" icon={<Mail className="size-4" />}>
          <input
            required
            type="email"
            placeholder="you@example.com"
            className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
        </Field>
        <Field label="Password" icon={<Lock className="size-4" />}>
          <input
            required
            type={showPw ? 'text' : 'password'}
            placeholder="••••••••"
            className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
          <button
            type="button"
            onClick={() => setShowPw((s) => !s)}
            className="text-muted-foreground hover:text-foreground"
            aria-label={showPw ? 'Hide password' : 'Show password'}
          >
            {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </Field>

        {!isSignup && (
          <div className="flex justify-end">
            <button type="button" className="text-sm font-medium text-primary hover:underline">
              Forgot password?
            </button>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
        >
          {loading ? 'Please wait…' : isSignup ? 'Create Account' : 'Login'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        {isSignup ? 'Already have an account? ' : "Don't have an account? "}
        <Link
          href={isSignup ? '/login' : '/signup'}
          className="font-semibold text-primary hover:underline"
        >
          {isSignup ? 'Login' : 'Sign up'}
        </Link>
      </p>

      <p className="mt-4 rounded-lg bg-muted p-3 text-center text-xs text-muted-foreground">
        Demo mode: connect Neon to enable real accounts and persistent login.
      </p>
    </div>
  )
}

function Field({
  label,
  icon,
  children,
}: {
  label: string
  icon: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-foreground">{label}</span>
      <span className="flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2.5 focus-within:border-primary">
        <span className="text-muted-foreground">{icon}</span>
        {children}
      </span>
    </label>
  )
}
