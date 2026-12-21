import AuthPanel from "@/components/auth/AuthPanel";

export const metadata = {
  title: "Sign in | NabannaMart",
  description: "Sign in to your NabannaMart account.",
};

export default function LoginPage() {
  return <AuthPanel mode="login" />;
}
