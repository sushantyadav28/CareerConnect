import { createContext, useContext, useState, useEffect } from "react";

import API from "../api/axios";

const AuthContext = createContext();

const formatUser = (user) => ({
  ...user,
  id: user.id || user._id,
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [loading, setLoading] = useState(() => !!localStorage.getItem("token"));

  // Fetch latest user details when the app loads
  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await API.get("/auth/me");

        const updatedUser = formatUser(response.data.user);

        setUser(updatedUser);
        localStorage.setItem("user", JSON.stringify(updatedUser));
      } catch (error) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  const register = async (userData) => {
    const response = await API.post("/auth/register", userData);

    const updatedUser = formatUser(response.data.user);

    localStorage.setItem("token", response.data.token);
    localStorage.setItem("user", JSON.stringify(updatedUser));

    setUser(updatedUser);

    return response.data;
  };

  const login = async (credentials) => {
    const response = await API.post("/auth/login", credentials);

    const updatedUser = formatUser(response.data.user);

    localStorage.setItem("token", response.data.token);
    localStorage.setItem("user", JSON.stringify(updatedUser));

    setUser(updatedUser);

    return response.data;
  };

  // Update profile
  const updateProfile = async (profileData) => {
    const response = await API.put("/auth/profile", profileData);

    const updatedUser = {
      ...response.data.user,
      id: response.data.user._id,
    };

    setUser(updatedUser);
    localStorage.setItem("user", JSON.stringify(updatedUser));

    return response.data;
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        register,
        login,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
