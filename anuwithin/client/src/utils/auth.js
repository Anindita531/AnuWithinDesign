export const getUser = () => {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
};

export const isLoggedIn = () => {
  return !!localStorage.getItem("token"); // ✅ শুধু এটা রাখ
};

export const isAdmin = () => {
  const user = getUser();
  return user?.role === "admin";
};