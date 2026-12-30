import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { resetPasswordUrl } from "@/config/urls";
import { toast } from "sonner";
import axios from "@/axiosConfig";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

export default function ResetPasswordPage() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token");

    const [resetting, setResetting] = useState(false);
    const [formData, setFormData] = useState({
        newPassword: "",
        confirmPassword: "",
    });

    function handleChange(e) {
        const { name, value } = e.target;
        setFormData((prevState) => ({
            ...prevState,
            [name]: value,
        }));
    }

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!token) {
            toast.error("Invalid or missing reset token");
            return;
        }

        if (formData.newPassword.length < 8) {
            toast.error("Password must be at least 8 characters");
            return;
        }

        if (formData.newPassword !== formData.confirmPassword) {
            toast.error("Passwords do not match");
            return;
        }

        try {
            setResetting(true);
            const response = await axios.post(resetPasswordUrl, {
                token,
                newPassword: formData.newPassword,
            });
            if (response.data.success) {
                toast.success(`${response.data?.message || "Password has been reset successfully"}. Please login with your new password.`);
                navigate("/login");
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to reset password");
        } finally {
            setResetting(false);
        }
    };

    return (
        <div className="h-screen flex justify-center items-center">
            <form className="flex flex-col justify-center items-center gap-6" onSubmit={handleSubmit}>
                <h3 className="font-semibold text-sm text-gray-600 text-center">Reset your password</h3>
                {!token ? (
                    <>
                        <p className="text-sm text-gray-600 text-center w-[20rem]">
                            Invalid or missing reset token.
                        </p>
                        <Link to="/forgot-password" className="text-sm font-semibold text-gray-800 hover:underline">
                            Request a new reset link
                        </Link>
                    </>
                ) : (
                    <>
                        <input
                            className="bg-slate-100 w-[20rem] px-4 py-2 rounded-md outline-0"
                            name="newPassword"
                            type="password"
                            placeholder="New Password"
                            onChange={handleChange}
                            value={formData.newPassword}
                            minLength={8}
                            required
                        />
                        <input
                            className="bg-slate-100 w-[20rem] px-4 py-2 rounded-md outline-0"
                            name="confirmPassword"
                            type="password"
                            placeholder="Confirm Password"
                            onChange={handleChange}
                            value={formData.confirmPassword}
                            minLength={8}
                            required
                        />
                        <Button type="submit" disabled={resetting}>
                            {resetting ? (
                                <span className="flex gap-2 items-center">
                                    Resetting <Loader2 className="animate-spin text-gray-600" size={24} />
                                </span>
                            ) : (
                                "Reset Password"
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
