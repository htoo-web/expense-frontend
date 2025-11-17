"use client";
import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div className="mx-auto max-w-md p-6">
      <SignUp redirectUrl="/" />
    </div>
  );
}