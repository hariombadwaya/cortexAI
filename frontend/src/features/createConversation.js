import api from "../../utils/axios";

export const createConversation = async () => {
  try {
    const { data } = await api.get("/api/chat/create-conversation");

    if (data?.success === false) {
      throw new Error(data.message || "Conversation creation failed");
    }

    return data?.conversation || data?.data || data;
  } catch (error) {
    console.error(
      "Create conversation error:",
      error.response?.data || error.message
    );

    return null;
  }
};