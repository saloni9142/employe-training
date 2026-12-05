import { useEffect, useState } from "react";
import {
  User,
  Mail,
  Phone,
  Building2,
  Briefcase,
  CalendarDays,
  MapPin,
  Edit,
  Save,
  X,
  Camera,
} from "lucide-react";
import { getMyProfile, updateMyProfile } from "../../services/authService";
import { useAuth } from "../../context/AuthContext";

const EmployeeProfile = () => {
  const { updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState("");

  const [profile, setProfile] = useState({
    id: "",
    name: "",
    email: "",
    phone: "",
    department: "",
    designation: "",
    joiningDate: "",
    location: "",
    bio: "",
  });

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await getMyProfile();
        const u = data.user;
        setProfile({
          id: u.id || "",
          name: u.name || "",
          email: u.email || "",
          phone: u.phone || "",
          department: u.department || "-",
          designation: u.designation || "-",
          joiningDate: u.createdAt
            ? new Date(u.createdAt).toISOString().split("T")[0]
            : "-",
          location: u.location || "",
          bio: u.bio || "",
        });
      } catch (err) {
        console.error("Failed to fetch profile:", err);
      }
    };

    loadProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
    setMessage("");
  };

  const handleSave = async (e) => {
    e.preventDefault();

    try {
      const data = await updateMyProfile({
        name: profile.name,
        email: profile.email,
        phone: profile.phone,
        location: profile.location,
        bio: profile.bio,
      });

      updateUser(data.user);
      setIsEditing(false);
      setMessage("Profile updated successfully!");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update profile");
    }
  };

  const details = [
    {
      label: "Employee ID",
      value: profile.id ? profile.id.slice(-6).toUpperCase() : "-",
      icon: User,
    },
    {
      label: "Department",
      value: profile.department || "-",
      icon: Building2,
    },
    {
      label: "Designation",
      value: profile.designation || "-",
      icon: Briefcase,
    },
    {
      label: "Joining Date",
      value: profile.joiningDate || "-",
      icon: CalendarDays,
    },
    {
      label: "Location",
      value: profile.location || "-",
      icon: MapPin,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">My Profile</h1>
        <p className="text-gray-500 mt-1">
          View and manage your personal and professional information.
        </p>
      </div>

      {message && (
        <div className="bg-green-50 text-green-700 p-3 rounded-lg text-sm">
          {message}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        <div className="bg-white rounded-xl border shadow-sm p-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="relative w-24 h-24 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center">
              <User size={45} />

              <div className="absolute bottom-0 right-0 bg-blue-600 text-white p-1.5 rounded-full">
                <Camera size={14} />
              </div>
            </div>

            <div className="flex-1">
              <h2 className="text-xl font-bold text-gray-800">
                {profile.name}
              </h2>

              <p className="text-gray-500 mt-1">{profile.designation}</p>

              <span className="inline-block mt-3 px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-medium">
                Active Employee
              </span>
            </div>

            {!isEditing ? (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700"
              >
                <Edit size={17} />
                Edit Profile
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700"
                >
                  <Save size={17} />
                  Save
                </button>

                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="flex items-center gap-2 bg-gray-100 text-gray-700 px-4 py-2.5 rounded-lg hover:bg-gray-200"
                >
                  <X size={17} />
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-5">
            Personal Information
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name
              </label>

              <div className="relative">
                <User
                  size={17}
                  className="absolute left-3 top-3 text-gray-400"
                />

                <input
                  name="name"
                  value={profile.name}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className="w-full border rounded-lg pl-10 pr-4 py-2.5 disabled:bg-gray-50 disabled:text-gray-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={17}
                  className="absolute left-3 top-3 text-gray-400"
                />

                <input
                  type="email"
                  name="email"
                  value={profile.email}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className="w-full border rounded-lg pl-10 pr-4 py-2.5 disabled:bg-gray-50 disabled:text-gray-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number
              </label>

              <div className="relative">
                <Phone
                  size={17}
                  className="absolute left-3 top-3 text-gray-400"
                />

                <input
                  name="phone"
                  value={profile.phone}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className="w-full border rounded-lg pl-10 pr-4 py-2.5 disabled:bg-gray-50 disabled:text-gray-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location
              </label>

              <div className="relative">
                <MapPin
                  size={17}
                  className="absolute left-3 top-3 text-gray-400"
                />

                <input
                  name="location"
                  value={profile.location}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className="w-full border rounded-lg pl-10 pr-4 py-2.5 disabled:bg-gray-50 disabled:text-gray-600"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-5">
            Professional Information
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {details.map((item) => {
              const Icon = item.icon;

              return (
                <div key={item.label}>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {item.label}
                  </label>

                  <div className="flex items-center gap-3 border rounded-lg px-4 py-3 bg-gray-50">
                    <Icon size={18} className="text-gray-400" />

                    <span className="text-sm text-gray-700">{item.value}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-xl border shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">About Me</h2>

          <textarea
            name="bio"
            value={profile.bio}
            onChange={handleChange}
            disabled={!isEditing}
            rows="4"
            placeholder="Write something about yourself..."
            className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-600"
          />
        </div>
      </form>
    </div>
  );
};

export default EmployeeProfile;
