import { useAuth } from "../../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="dashboard">
      <h2>🎉 Welcome back {user?.name}</h2>

      <p>
        Your story has been submitted successfully.
        It is under review (1–2 days).
      </p>
    </div>
  );
}