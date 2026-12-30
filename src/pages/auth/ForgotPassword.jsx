import { useState } from "react";
import { Link } from "react-router-dom";
import { forgotPasswordUrl } from "@/config/urls";
import { toast } from "sonner";
import axios from "@/axiosConfig";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

export default function ForgotPasswordPage() {
    const [sending, setSending] = useState(false);
    const [email, setEmail] = useState("");
    const [sent, setSent] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!email.trim()) {
            toast.error("Please enter your email");
            return;
        }

        try {
            setSending(true);
            const response = await axios.post(forgotPasswordUrl, { email });
            if (response.data.success) {
                toast.success(
                    response.data.message || "If an account exists with that email, a reset link has been sent."
                );
                setSent(true);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to send reset link");
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="h-screen flex justify-center items-center">
            <form className="flex flex-col justify-center items-center gap-6" onSubmit={handleSubmit}>
                <h3 className="font-semibold text-sm text-gray-600 text-center">Forgot your password?</h3>
                {sent ? (
                    <p className="text-sm text-gray-600 text-center w-[20rem]">
                        If an account exists for <span className="font-semibold text-gray-800">{email}</span>, a password reset link has been sent. Please check your email.
                    </p>
                ) : (
                    <>
                        <input
                            className="bg-slate-100 w-[20rem] px-4 py-2 rounded-md outline-0"
                            name="email"
                            type="email"
                            placeholder="Email"
                            onChange={(e) => setEmail(e.target.value)}
                            value={email}
                            required
                        />
                        <Button type="submit" disabled={sending}>
                            {sending ? (
                                <span className="flex gap-2 items-center">
                                    Sending <Loader2 className="animate-spin text-gray-600" size={24} />
                                </span>
                            ) : (
                                "Send Reset Link"
                            )}
                        </Button>
                    </>
                )}
                <p className="text-sm text-gray-600">
                    Remember your password?{" "}
                    <Link to="/login" className="font-semibold text-gray-800 hover:underline">
                        Login
                    </Link>
                </p>
            </form>
        </div>
    );
}
