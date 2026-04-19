import api from "../api/axios";

export default function Dashboard() {
  const fetchData = async () => {
    try {
      const res = await api.get("/profile");
      console.log(res.data);
    } catch (err) {
      console.log(err);
      console.log("Unauthorized");
    }
  };

  return (
    <div>
      <h2>Dashboard</h2>
      <button onClick={fetchData}>Get Profile</button>
    </div>
  );
}
