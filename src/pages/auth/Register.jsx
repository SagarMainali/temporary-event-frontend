import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUserUrl } from "@/config/urls";
import { toast } from "sonner";
import axios from "@/axiosConfig";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

export default function RegisterPage() {
    const navigate = useNavigate();

    const [registering, setRegistering] = useState(false);

    const [formData, setFormData] = useState({
        username: "",
        email: "",
        password: "",
    });

    function handleChange_Register(e) {
        const { name, value } = e.target;

        setFormData((prevState) => ({
            ...prevState,
            [name]: value,
        }));
    }

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.username.trim() || !formData.email.trim() || !formData.password) {
            toast.error("Please fill in all fields");
            return;
        }

        if (formData.password.length < 8) {
            toast.error("Password must be at least 8 characters");
            return;
        }

        try {
            setRegistering(true);
            const response = await axios.post(registerUserUrl, {
                ...formData,
            });
            if (response.data.success) {
                toast.success("Successfully registered! Please login.");
                navigate("/login");
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to register");
        } finally {
            setRegistering(false);
        }
    };

    return (
        <div className="h-screen flex justify-center items-center">
            <form className="flex flex-col justify-center items-center gap-6" onSubmit={handleSubmit}>
                <h3 className="font-semibold text-sm text-gray-600 text-center">Create your account</h3>
                <input
                    className="bg-slate-100 w-[20rem] px-4 py-2 rounded-md outline-0"
                    name="username"
                    type="text"
                    placeholder="Username"
                    onChange={handleChange_Register}
                    value={formData.username}
                    required
                />
                <input
                    className="bg-slate-100 w-[20rem] px-4 py-2 rounded-md outline-0"
                    name="email"
                    type="email"
                    placeholder="Email"
                    onChange={handleChange_Register}
                    value={formData.email}
                    required
                />
                <input
                    className="bg-slate-100 w-[20rem] px-4 py-2 rounded-md outline-0"
                    name="password"
                    type="password"
                    placeholder="Password"
                    onChange={handleChange_Register}
                    value={formData.password}
                    minLength={8}
                    required
                />
                <Button type="submit" disabled={registering}>
                    {registering ? (
                        <span className="flex gap-2 items-center">
                            Registering <Loader2 className="animate-spin text-gray-600" size={24} />
                        </span>
                    ) : (
                        "Register"
                    )}
                </Button>
                <p className="text-sm text-gray-600">
                    Already have an account?{" "}
                    <Link to="/login" className="font-semibold text-gray-800 hover:underline">
                        Login
                    </Link>
                </p>
            </form>
        </div>
    );
}
