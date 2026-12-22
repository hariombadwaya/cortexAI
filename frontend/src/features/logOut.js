import api from "../../utils/axios";

const logOut = async () => {
  const { data } = await api.post("/api/auth/logout");

  if (!data?.success) {
    throw new Error(data?.message || "Logout failed");
  }

  return data;
};

export default logOut;