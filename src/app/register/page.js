import AuthPanel from "@/components/auth/AuthPanel";

export const metadata = {
  title: "Create account | NabannaMart",
  description: "Create a Buyer or Farmer Group account on NabannaMart.",
};

export default function RegisterPage() {
  return <AuthPanel mode="register" />;
}
