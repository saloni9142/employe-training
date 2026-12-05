import API from "./api";

export const loginUser = async (email, password) => {
  const response = await API.post("/auth/login", { email, password });
  return response.data;
};

export const registerUser = async (userData) => {
  const response = await API.post("/auth/register", userData);
  return response.data;
};

export const resetPassword = async (email, newPassword) => {
  const response = await API.post("/auth/forgot-password", {
    email,
    newPassword,
  });
  return response.data;
};

export const getMyProfile = async () => {
  const response = await API.get("/auth/me");
  return response.data;
};

export const updateMyProfile = async (profileData) => {
  const response = await API.put("/auth/profile", profileData);
  return response.data;
};