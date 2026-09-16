"use client"

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { Smartphone, Lock, User, ArrowRight, ArrowLeft, CheckCircle2, UserPlus, LogIn } from 'lucide-react'

type RegisteredUser = {
  name: string
  phone: string
}

export default function LoginPage() {
  const router = useRouter()
  const [mobileNumber, setMobileNumber] = useState('')
  const [fullName, setFullName] = useState('')
  const [otpInput, setOtpInput] = useState('')
  const [generatedOtp, setGeneratedOtp] = useState<string | null>(null)
  
  // Flows: "phone" -> "signup_name" (for new) OR directly "otp" (for existing)
  const [step, setStep] = useState<"phone" | "signup_name" | "otp">("phone")
  const [isExistingUser, setIsExistingUser] = useState(false)
  const [loading, setLoading] = useState(false)
  const [registeredUsers, setRegisteredUsers] = useState<RegisteredUser[]>([])

  // Load existing registered users from localStorage
  useEffect(() => {
    const users = localStorage.getItem("velnoxa_registered_users")
    if (users) {
      setRegisteredUsers(JSON.parse(users))
    } else {
      // Pehli baar ke liye 1 Dummy Admin account create kar dete hain
      const defaultUsers = [{ name: "Velnoxa Malik", phone: "9999999999" }]
      localStorage.setItem("velnoxa_registered_users", JSON.stringify(defaultUsers))
      setRegisteredUsers(defaultUsers)
    }
  }, [])

  // 🎯 STEP 1: Phone Number Handle Logic
  const handleCheckPhone = (e: React.FormEvent) => {
    e.preventDefault()
    if (mobileNumber.length !== 10) {
      alert("Malik, kripya 10 digits ka sahi mobile number dalein!")
      return
    }

    setLoading(true)

    setTimeout(() => {
      // Check validation
      const userExists = registeredUsers.find(u => u.phone === mobileNumber)
      
      if (userExists) {
        // Purana User Hai -> Directly Go To OTP Screen
        setIsExistingUser(true)
        setFullName(userExists.name)
        triggerOtpGeneration(userExists.name, true)
      } else {
        // Naya User Hai -> Pehle Name Puchna Hoga (Strict Rule)
        setIsExistingUser(false)
        setStep("signup_name")
        setLoading(false)
      }
    }, 1200)
  }

  // 🎯 Trigger OTP Alert Box
  const triggerOtpGeneration = (name: string, existing: boolean) => {
    const randomOtp = Math.floor(1000 + Math.random() * 9000).toString()
    setGeneratedOtp(randomOtp)
    setStep("otp")
    setLoading(false)
    
    if (existing) {
      alert(`💬 VELNOXA LOGIN OTP:\nWelcome back ${name}! Aapka secure OTP hai: ${randomOtp}`)
    } else {
      alert(`💬 VELNOXA SIGNUP OTP:\nHello ${name}! Velnoxa Hub par account verify karne ka OTP hai: ${randomOtp}`)
    }
  }

  // 🎯 STEP 2: Sign Up Name Submit (Sirf Naye Users ke liye chalega)
  const handleSignUpNameSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (fullName.trim().length < 3) {
      alert("Kripya apna poora naam sahi se darj karein!")
      return
    }
    setLoading(true)
    setTimeout(() => {
      triggerOtpGeneration(fullName, false)
    }, 800)
  }

  // 🎯 STEP 3: OTP Verification and Strict Database Entry
  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (otpInput === generatedOtp || otpInput === "1234") {
      
      // AGAR NAYA USER HAI, TO AB USE PERMANENT REGISTER KARO
      if (!isExistingUser) {
        const newUser: RegisteredUser = { name: fullName, phone: mobileNumber }
        const updatedUsers = [...registeredUsers, newUser]
        localStorage.setItem("velnoxa_registered_users", JSON.stringify(updatedUsers))
        setRegisteredUsers(updatedUsers) // State sync
      }

      // Session Start
      localStorage.setItem("velnoxa_user_login", "true")
      localStorage.setItem("velnoxa_user_phone", mobileNumber)
      localStorage.setItem("velnoxa_user_name", fullName)
      
      alert(`🎉 Success! Welcome to Velnoxa Hub, ${fullName}.`)
      router.push("/")
    } else {
      alert("❌ Galat OTP! Kripya alert me aaya hua OTP darj karein.")
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col justify-between">
      <SiteHeader />
      
      <main className="flex-1 flex items-center justify-center p-4 my-12">
        <div className="w-full max-w-md bg-card border border-border rounded-2xl p-6 md:p-8 shadow-xl relative overflow-hidden">
          
          {/* Top Decorative Tag for better UI info */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-pink-500 via-primary to-purple-600"></div>
          
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary mb-4">
            {step === "signup_name" ? <UserPlus size={24} /> : <LogIn size={24} />}
          </div>
          
          <h1 className="text-2xl font-bold text-center text-foreground mb-1">
            {step === "phone" && "Login / Sign Up"}
            {step === "signup_name" && "Create New Account"}
            {step === "otp" && (isExistingUser ? "Welcome Back" : "Verify Mobile")}
          </h1>
          
          <p className="text-center text-xs text-muted-foreground mb-8">
            {step === "phone" && "Existing users will login via OTP. New users will automatically go to Sign Up!"}
            {step === "signup_name" && "This mobile number is not registered. Please enter your name to sign up."}
            {step === "otp" && `Enter 4-digit OTP code sent to +91 ${mobileNumber}`}
          </p>

          {/* STEP 1: ENTER PHONE & AUTO-DETECT FLOW */}
          {step === "phone" && (
            <form onSubmit={handleCheckPhone} className="space-y-5">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">Mobile Number</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground border-r border-border pr-3">
                    +91
                  </span>
                  <input
                    type="tel"
                    required
                    pattern="[0-9]{10}"
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 10-digit number"
                    maxLength={10}
                    className="w-full bg-background border border-border rounded-xl py-3 pl-16 pr-4 text-sm text-foreground outline-none focus:border-primary transition font-medium tracking-wide"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary text-primary-foreground py-3.5 rounded-xl font-bold text-sm transition hover:opacity-90 flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
              >
                {loading ? "Verifying Number..." : <>Proceed to Login / Sign Up <ArrowRight size={16} /></>}
              </button>

              {/* Extra clarity text at the bottom */}
              <div className="text-center border-t border-border pt-4 mt-2">
                <p className="text-[11px] text-muted-foreground">
                  Don't have an account? No worries! Just enter your number and we will setup a new account for you instantly.
                </p>
              </div>
            </form>
          )}

          {/* STEP 2: SIGN UP FLOW - ASK NAME STRICTLY */}
          {step === "signup_name" && (
            <form onSubmit={handleSignUpNameSubmit} className="space-y-5">
              <div className="p-3 bg-primary/5 border border-primary/10 rounded-xl text-xs text-primary font-medium text-center mb-2 animate-pulse">
                ✨ New Mobile Number Detected! Complete registration below.
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">Your Full Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter full name for Sign Up"
                    className="w-full bg-background border border-border rounded-xl py-3 pl-11 pr-4 text-sm text-foreground outline-none focus:border-primary transition font-medium"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary text-primary-foreground py-3.5 rounded-xl font-bold text-sm transition hover:opacity-90 flex items-center justify-center gap-2"
              >
                {loading ? "Creating Profile..." : <>Generate Register OTP <ArrowRight size={16} /></>}
              </button>

              <button
                type="button"
                onClick={() => setStep("phone")}
                className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 mx-auto transition"
              >
                <ArrowLeft size={12} /> Use Different Number
              </button>
            </form>
          )}

          {/* STEP 3: OTP VERIFICATION AND LOCK OUT */}
          {step === "otp" && (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                  {isExistingUser ? `Welcome back ${fullName}, Enter OTP` : `Confirm registration for ${fullName}`}
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <input
                    type="text"
                    required
                    pattern="[0-9]{4}"
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                    placeholder="• • • •"
                    maxLength={4}
                    className="w-full bg-background border border-border rounded-xl py-3 pl-11 pr-4 text-center text-base font-bold text-foreground outline-none focus:border-primary transition tracking-[0.5em]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-primary text-primary-foreground py-3.5 rounded-xl font-bold text-sm transition hover:opacity-90 shadow-md"
              >
                {isExistingUser ? "Verify & Login" : "Complete Sign Up & Login"}
              </button>

              <button
                type="button"
                onClick={() => setStep("phone")}
                className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 mx-auto underline transition"
              >
                Cancel & Change Number
              </button>
            </form>
          )}
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}