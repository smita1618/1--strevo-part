// import { Link, useLocation } from "react-router";
// import useAuthUser from "../hooks/useAuthUser";
// import { BellIcon, LogOutIcon, ShipWheelIcon } from "lucide-react";
// import ThemeSelector from "./ThemeSelector";
// import useLogout from "../hooks/useLogout";

// const Navbar = () => {
//   const { authUser } = useAuthUser();
//   const location = useLocation();
//   const isChatPage = location.pathname?.startsWith("/chat");

//   // const queryClient = useQueryClient();
//   // const { mutate: logoutMutation } = useMutation({
//   //   mutationFn: logout,
//   //   onSuccess: () => queryClient.invalidateQueries({ queryKey: ["authUser"] }),
//   // });

//   const { logoutMutation } = useLogout();

//   return (
//     <nav className="bg-base-200 border-b border-base-300 sticky top-0 z-30 h-16 flex items-center">
//       <div className="container mx-auto px-4 sm:px-6 lg:px-8">
//         <div className="flex items-center justify-end w-full">
//           {/* LOGO - ONLY IN THE CHAT PAGE */}
//           {isChatPage && (
//             <div className="pl-5">
//               <Link to="/" className="flex items-center gap-2.5">
//                 <ShipWheelIcon className="size-9 text-primary" />
//                 <span className="text-3xl font-bold font-mono bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary  tracking-wider">
//                   Streamify
//                 </span>
//               </Link>
//             </div>
//           )}

//           <div className="flex items-center gap-3 sm:gap-4 ml-auto">
//             <Link to={"/notifications"}>
//               <button className="btn btn-ghost btn-circle">
//                 <BellIcon className="h-6 w-6 text-base-content opacity-70" />
//               </button>
//             </Link>
//           </div>

//           {/* TODO */}
//           <ThemeSelector />

//           <div className="avatar">
//             <div className="w-9 rounded-full">
//               <img src={authUser?.profilePic} alt="User Avatar" rel="noreferrer" />
//             </div>
//           </div>

//           {/* Logout button */}
//           <button className="btn btn-ghost btn-circle" onClick={logoutMutation}>
//             <LogOutIcon className="h-6 w-6 text-base-content opacity-70" />
//           </button>
//         </div>
//       </div>
//     </nav>
//   );
// };
// export default Navbar;



import { Link, useLocation } from "react-router";
import useAuthUser from "../hooks/useAuthUser";
import { BellIcon, LogOutIcon, ShipWheelIcon, ChevronDownIcon, Edit3Icon, KeyIcon, MailIcon, Eye, EyeOff } from "lucide-react";
import ThemeSelector from "./ThemeSelector";
import useLogout from "../hooks/useLogout";
import { toast } from "react-hot-toast";
import { changePassword } from "../lib/api";
import { getProfilePicUrl } from "../utils/profilePic";
import { useState, useRef, useEffect } from "react";

const Navbar = () => {
  const { authUser } = useAuthUser();
  const location = useLocation();
  const isChatPage = location.pathname?.startsWith("/chat");
  const { logoutMutation } = useLogout();
  const [profileOpen, setProfileOpen] = useState(false);
  const [passwordModal, setPasswordModal] = useState(false);
  const [showPasswords, setShowPasswords] = useState({ current: false, new: false, confirm: false });
  const profileRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handlePasswordChange = async () => {
    const currentPasswordInput = document.getElementById('current-password');
    const newPasswordInput = document.getElementById('new-password');
    const confirmPasswordInput = document.getElementById('confirm-password');

    const currentPassword = currentPasswordInput.value;
    const newPassword = newPasswordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Please fill all fields");
      return;
    }

    if (newPassword.length < 6) {
      toast.error("New password must be at least 6 characters");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    try {
      await changePassword({ currentPassword, newPassword });
      toast.success("Password changed successfully!");
      setPasswordModal(false);
      // 🆕 FIXED: No optional chaining
      if (currentPasswordInput) currentPasswordInput.value = '';
      if (newPasswordInput) newPasswordInput.value = '';
      if (confirmPasswordInput) confirmPasswordInput.value = '';
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to change password");
    }
  };

  const closePasswordModal = () => {
    setPasswordModal(false);
    const currentPasswordInput = document.getElementById('current-password');
    const newPasswordInput = document.getElementById('new-password');
    const confirmPasswordInput = document.getElementById('confirm-password');
    if (currentPasswordInput) currentPasswordInput.value = '';
    if (newPasswordInput) newPasswordInput.value = '';
    if (confirmPasswordInput) confirmPasswordInput.value = '';
  };

  return (
    <>
      <nav className="bg-base-200 border-b border-base-300 sticky top-0 z-30 h-16 flex items-center">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-end w-full">
            {isChatPage && (
              <div className="pl-5">
                <Link to="/" className="flex items-center gap-2.5">
                  <ShipWheelIcon className="size-9 text-primary" />
                  <span className="text-3xl font-bold font-mono bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary tracking-wider">
                    Streamify
                  </span>
                </Link>
              </div>
            )}

            <div className="flex items-center gap-3 sm:gap-4 ml-auto">
              <Link to="/notifications">
                <button className="btn btn-ghost btn-circle">
                  <BellIcon className="h-6 w-6 text-base-content opacity-70" />
                </button>
              </Link>
            </div>

            <ThemeSelector />

            <div className="relative" ref={profileRef}>
              <button 
                className="avatar btn btn-ghost btn-circle relative p-0" 
                onClick={() => setProfileOpen(!profileOpen)}
              >
                <div className="w-10 h-10 rounded-full ring ring-primary ring-offset-base-200 ring-offset-1 overflow-hidden">
                  <img 
                    src={getProfilePicUrl(authUser?.profilePic)} 
                    alt="User Avatar" 
                    className="w-full h-full object-cover"
                  />
                </div>
                <ChevronDownIcon className={`h-4 w-4 absolute -top-1 -right-1 bg-base-200 p-0.5 rounded-full transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-base-100 border border-base-300 rounded-xl shadow-2xl z-50 animate-in slide-in-from-top-2 duration-200">
                  <div className="p-4 border-b border-base-300">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full ring ring-primary overflow-hidden">
                        <img src={getProfilePicUrl(authUser?.profilePic)} alt="Profile" className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <p className="font-semibold text-sm truncate">{authUser?.fullName}</p>
                        <div className="flex items-center gap-1 text-xs opacity-70">
                          <MailIcon className="size-3" />
                          <span className="truncate">{authUser?.email}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="p-2 space-y-1">
                    <Link to="/profile" className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-base-200 text-sm transition-all" onClick={() => setProfileOpen(false)}>
                      <Edit3Icon className="size-4" /> Edit Profile Picture
                    </Link>
                    <button className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-base-200 text-sm transition-all text-left" onClick={() => {setProfileOpen(false); setPasswordModal(true);}}>
                      <KeyIcon className="size-4" /> Change Password
                    </button>
                    <button className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-error hover:text-error-content text-sm transition-all text-left" onClick={() => {logoutMutation(); setProfileOpen(false);}}>
                      <LogOutIcon className="size-4" /> Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* 🆕 PERFECT PASSWORD MODAL - FIXED */}
      {passwordModal && (
        <div className="modal modal-open">
          <div className="modal-box max-w-md">
            <div className="flex items-center gap-3 mb-6">
              <KeyIcon className="size-6 text-primary" />
              <h3 className="font-bold text-xl">Change Password</h3>
            </div>
            
            <div className="space-y-4">
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Current Password</span>
                </label>
                <div className="relative">
                  <input 
                    id="current-password"
                    type={showPasswords.current ? "text" : "password"} 
                    placeholder="Enter current password"
                    className="input input-bordered w-full pr-12" 
                  />
                  <button 
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                    onClick={() => setShowPasswords(prev => ({...prev, current: !prev.current}))}
                  >
                    {showPasswords.current ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                  </button>
                </div>
              </div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text">New Password</span>
                </label>
                <div className="relative">
                  <input 
                    id="new-password"
                    type={showPasswords.new ? "text" : "password"} 
                    placeholder="New password (min 6 chars)"
                    className="input input-bordered w-full pr-12" 
                  />
                  <button 
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                    onClick={() => setShowPasswords(prev => ({...prev, new: !prev.new}))}
                  >
                    {showPasswords.new ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                  </button>
                </div>
              </div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text">Confirm New Password</span>
                </label>
                <div className="relative">
                  <input 
                    id="confirm-password"
                    type={showPasswords.confirm ? "text" : "password"} 
                    placeholder="Confirm new password"
                    className="input input-bordered w-full pr-12" 
                  />
                  <button 
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                    onClick={() => setShowPasswords(prev => ({...prev, confirm: !prev.confirm}))}
                  >
                    {showPasswords.confirm ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="modal-action mt-8">
              <button className="btn btn-ghost" onClick={closePasswordModal}>Cancel</button>
              <button className="btn btn-primary" onClick={handlePasswordChange}>Update Password</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
