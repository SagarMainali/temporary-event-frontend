import { useEffect, useState } from "react";
import { changePasswordUrl, getProfileUrl, updateProfileUrl } from "@/config/urls";
import { toast } from "sonner";
import axios from "@/axiosConfig";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

export default function Profile() {
    const [loadingProfile, setLoadingProfile] = useState(true);
    const [savingProfile, setSavingProfile] = useState(false);
    const [updatingPassword, setUpdatingPassword] = useState(false);

    const [profileData, setProfileData] = useState({
        username: "",
        email: "",
        address: "",
        phone: "",
        country: "",
    });

    const [passwordData, setPasswordData] = useState({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
    });

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await axios.get(getProfileUrl);
                if (response.data.success && response.data.data) {
                    const { username = "", email = "", address = "", phone = "", country = "" } = response.data.data;
                    setProfileData({ username, email, address, phone, country });
                }
            } catch (error) {
                toast.error(error.response?.data?.message || "Failed to load profile");
            } finally {
                setLoadingProfile(false);
            }
        };

        fetchProfile();
    }, []);

    function handleProfileChange(e) {
        const { name, value } = e.target;
        setProfileData((prev) => ({
            ...prev,
            [name]: value,
        }));
    }

    function handlePasswordChange(e) {
        const { name, value } = e.target;
        setPasswordData((prev) => ({
            ...prev,
            [name]: value,
        }));
    }

    const handleProfileSubmit = async (e) => {
        e.preventDefault();

        if (!profileData.username.trim()) {
            toast.error("Username cannot be empty");
            return;
        }

        try {
            setSavingProfile(true);
            const response = await axios.patch(updateProfileUrl, {
                username: profileData.username,
                address: profileData.address,
                phone: profileData.phone,
                country: profileData.country,
            });
            if (response.data.success) {
                toast.success(response.data.message || "Profile updated successfully");
                if (response.data.data) {
                    const { username = "", email = "", address = "", phone = "", country = "" } = response.data.data;
                    setProfileData({ username, email, address, phone, country });
                }
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to update profile");
        } finally {
            setSavingProfile(false);
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();

        if (!passwordData.oldPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
            toast.error("Please fill in all password fields");
            return;
        }

        if (passwordData.newPassword.length < 8) {
            toast.error("Password must be at least 8 characters");
            return;
        }

        if (passwordData.oldPassword === passwordData.newPassword) {
            toast.error("New password must be different from old password");
            return;
        }

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            toast.error("Passwords do not match");
            return;
        }

        try {
            setUpdatingPassword(true);
            const response = await axios.post(changePasswordUrl, {
                oldPassword: passwordData.oldPassword,
                newPassword: passwordData.newPassword,
            });
            if (response.data.success) {
                toast.success(response.data.message || "Successfully updated password");
                setPasswordData({
                    oldPassword: "",
                    newPassword: "",
                    confirmPassword: "",
                });
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to update password");
        } finally {
            setUpdatingPassword(false);
        }
    };

    if (loadingProfile) {
        return (
            <div className="min-h-[60vh] flex justify-center items-center">
                <Loader2 className="animate-spin text-gray-600" size={24} />
            </div>
        );
    }

    return (
        <div className="py-10 flex flex-col items-center gap-12">
            <form className="flex flex-col justify-center items-center gap-6" onSubmit={handleProfileSubmit}>
                <h3 className="font-semibold text-sm text-gray-600 text-center">Profile Information</h3>
                <input
                    className="bg-slate-100 w-[20rem] px-4 py-2 rounded-md outline-0 text-gray-500 cursor-not-allowed"
                    name="email"
                    type="email"
                    placeholder="Email"
                    value={profileData.email}
                    disabled
                />
                <input
                    className="bg-slate-100 w-[20rem] px-4 py-2 rounded-md outline-0"
                    name="username"
                    type="text"
                    placeholder="Username"
                    onChange={handleProfileChange}
                    value={profileData.username}
                    required
                />
                <input
                    className="bg-slate-100 w-[20rem] px-4 py-2 rounded-md outline-0"
                    name="phone"
                    type="text"
                    placeholder="Phone"
                    onChange={handleProfileChange}
                    value={profileData.phone}
                />
                <input
                    className="bg-slate-100 w-[20rem] px-4 py-2 rounded-md outline-0"
                    name="address"
                    type="text"
                    placeholder="Address"
                    onChange={handleProfileChange}
                    value={profileData.address}
                />
                <input
                    className="bg-slate-100 w-[20rem] px-4 py-2 rounded-md outline-0"
                    name="country"
                    type="text"
                    placeholder="Country"
                    onChange={handleProfileChange}
                    value={profileData.country}
                />
                <Button type="submit" disabled={savingProfile}>
                    {savingProfile ? (
                        <span className="flex gap-2 items-center">
                            Saving <Loader2 className="animate-spin text-gray-600" size={24} />
                        </span>
                    ) : (
                        "Save Profile"
                    )}
                </Button>
            </form>

            <div className="w-[20rem] border-t border-gray-200" />

            <form className="flex flex-col justify-center items-center gap-6" onSubmit={handlePasswordSubmit}>
                <h3 className="font-semibold text-sm text-gray-600 text-center">Change Password</h3>
                <input
                    className="bg-slate-100 w-[20rem] px-4 py-2 rounded-md outline-0"
                    name="oldPassword"
                    type="password"
                    placeholder="Current Password"
                    onChange={handlePasswordChange}
                    value={passwordData.oldPassword}
                    required
                />
                <input
                    className="bg-slate-100 w-[20rem] px-4 py-2 rounded-md outline-0"
                    name="newPassword"
                    type="password"
                    placeholder="New Password"
                    onChange={handlePasswordChange}
                    value={passwordData.newPassword}
                    minLength={8}
                    required
                />
                <input
                    className="bg-slate-100 w-[20rem] px-4 py-2 rounded-md outline-0"
                    name="confirmPassword"
                    type="password"
                    placeholder="Confirm New Password"
                    onChange={handlePasswordChange}
                    value={passwordData.confirmPassword}
                    minLength={8}
                    required
                />
                <Button type="submit" disabled={updatingPassword}>
                    {updatingPassword ? (
                        <span className="flex gap-2 items-center">
                            Updating <Loader2 className="animate-spin text-gray-600" size={24} />
                        </span>
                    ) : (
                        "Update Password"
                    )}
                </Button>
            </form>
        </div>
    );
}
