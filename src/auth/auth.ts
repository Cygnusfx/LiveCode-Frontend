import { apiClient, ApiError } from "../lib/apiClient";
import { supabase } from "../lib/supabaseClient";

interface RegisterResponse {
  id: string;
  email: string;
  username: string;
  avatarUrl?: string | null;
  isTaken: boolean;
}

export const registerUser = async (
  email: string,
  password: string,
  username: string,
) => {
  try {
    const res = await apiClient.get<RegisterResponse>(
      `/api/auth/check-username/${username}`,
    );
    if (res.isTaken) {
      return {
        success: false,
        data: null,
        error: "Username is already taken.",
      };
    }
    const { data: supabaseData, error: supabaseError } =
      await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username: username,
          },
        },
      });
    if (supabaseError || !supabaseData.user) {
      return {
        success: false,
        data: null,
        error: supabaseError?.message || "Authentication registration failed.",
      };
    }
    const apiResponse = await apiClient.post<RegisterResponse>(
      "/api/auth/register",
      {
        id: supabaseData.user?.id,
        email: supabaseData.user?.email,
        username: username || "",
        password,
      },
    );

    return {
      success: true,
      data: {
        id: supabaseData?.user?.id,
        email: supabaseData?.user?.email,
        username: apiResponse.username,
        avatarUrl: apiResponse.avatarUrl || null,
      },
      error: null,
    };
  } catch (error: any) {
    if (error instanceof ApiError) {
      return { success: false, data: null, error: error.message };
    }

    return {
      success: false,
      data: null,
      error:
        error.message ||
        "An unexpected error occurred during database registration.",
    };
  }
};

export const loginUser = async (email: string, password: string) => {
  try {
    const { data: supabaseData, error: supabaseError } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      });
    if (supabaseError || !supabaseData.user) {
      return {
        success: false,
        data: null,
        error: supabaseError?.message || "Authentication login failed.",
      };
    }
    const apiResponse = await apiClient.post<RegisterResponse>(
      "/api/auth/login",
      {
        email: email,
        password,
      },
    );
    return {
      success: true,
      data: {
        id: supabaseData?.user?.id,
        email: supabaseData?.user?.email,
        username: apiResponse.username,
        avatarUrl: apiResponse.avatarUrl || null,
      },
      error: null,
    };
  } catch (error: any) {
    if (error instanceof ApiError) {
      return { success: false, data: null, error: error.message };
    }

    return {
      success: false,
      data: null,
      error:
        error.message || "An unexpected error occurred during database login.",
    };
  }
};
