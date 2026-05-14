import { useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

function Projects() {
  const { user } = useAuth();

  const [projects, setProjects] = useState([]);

  const [form, setForm] = useState({
    name: "",
    description: "",
  });

  const [loading, setLoading] = useState(false);

  // ================= FETCH PROJECTS =================
  const fetchProjects = async () => {
    try {
      const res = await api.get("/projects");
      setProjects(res.data || []);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // ================= CREATE PROJECT =================
  const createProject = async () => {
    if (!form.name) return;

    try {
      setLoading(true);

      await api.post("/projects", form);

      setForm({ name: "", description: "" });
      fetchProjects();
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>

      {/* HEADER */}
      <div style={styles.header}>
        <h2>📁 Projects</h2>
        <p>Welcome, {user?.name}</p>
      </div>

      {/* CREATE PROJECT */}
      <div style={styles.card}>
        <h3>Create Project</h3>

        <input
          placeholder="Project Name"
          value={form.name}
          onChange={(e) =>
            setForm({ ...form, name: e.target.value })
          }
          style={styles.input}
        />

        <input
          placeholder="Description"
          value={form.description}
          onChange={(e) =>
            setForm({ ...form, description: e.target.value })
          }
          style={styles.input}
        />

        <button onClick={createProject} style={styles.btn}>
          {loading ? "Creating..." : "Create Project"}
        </button>
      </div>

      {/* PROJECT LIST */}
      <div style={{ marginTop: "20px" }}>
        {projects.map((p) => (
          <div key={p._id} style={styles.projectCard}>
            <h3>{p.name}</h3>
            <p>{p.description}</p>

            <span style={styles.badge}>
              Members: {p.members?.length || 0}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ================= STYLES ================= */

const styles = {
  container: {
    padding: "30px",
    background: "#f4f6fb",
    minHeight: "100vh",
    fontFamily: "Arial",
  },

  header: {
    background: "linear-gradient(135deg,#6a11cb,#2575fc)",
    color: "white",
    padding: "20px",
    borderRadius: "12px",
    marginBottom: "20px",
  },

  card: {
    background: "white",
    padding: "15px",
    borderRadius: "12px",
    boxShadow: "0 4px 10px rgba(0,0,0,0.08)",
  },

  input: {
    width: "100%",
    padding: "10px",
    marginBottom: "10px",
    borderRadius: "8px",
    border: "1px solid #ddd",
  },

  btn: {
    padding: "10px 15px",
    background: "linear-gradient(135deg,#ff416c,#ff4b2b)",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
  },

  projectCard: {
    background: "white",
    padding: "15px",
    marginTop: "10px",
    borderRadius: "12px",
    boxShadow: "0 4px 10px rgba(0,0,0,0.08)",
    borderLeft: "5px solid #2575fc",
  },

  badge: {
    display: "inline-block",
    marginTop: "10px",
    padding: "5px 10px",
    background: "#e3f2fd",
    borderRadius: "6px",
    fontSize: "12px",
  },
};

export default Projects;