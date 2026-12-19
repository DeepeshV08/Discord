import api from "../config/api.js";

const data = (response) => response.data?.data ?? response.data;

export const updateProfile = async (payload) =>
  data(await api.patch("/user/me", payload));

export const updateProfilePicture = async (formData) =>
  data(await api.patch("/user/me/profile-picture", formData));

export const changePassword = async (payload) =>
  data(await api.patch("/user/me/password", payload));
