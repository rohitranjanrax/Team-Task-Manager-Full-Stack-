import { useEffect, useState } from "react";
import api from "../api/axios";

function Tasks() {
  const [tasks, setTasks] = useState([]);

  const [form, setForm] = useState({
    title: "",
    description: "",
  });

  const [loading, setLoading] = useState(false);

  // ================= FETCH TASKS =================
  const fetchTasks = async () => {
    try {
      const res = await api.get("/tasks/project/all"); 
      setTasks(res.data || []);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // ================= CREATE TASK =================
  const createTask = async () => {
    if (!form.title) return;

    try {
      setLoading(true);

      await api.post("/tasks", {
        title: form.title,
        description: form.description,
      });

      setForm({ title: "", description: "" });
      fetchTasks();
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  // ================= UPDATE STATUS =================
  const updateStatus = async (id, status) => {
    try {
      await api.put(`/tasks/${id}`, { status });
      fetchTasks();
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div style={container}>
      <h1>📌 Tasks</h1>

      {/* CREATE TASK BOX */}
      <div style={card}>
        <input
          placeholder="Task Title"
          value={form.title}
          onChange={(e) =>
            setForm({ ...form, title: e.target.value })
          }
          style={input}
        />

        <input
          placeholder="Description"
          value={form.description}
          onChange={(e) =>
            setForm({ ...form, description: e.target.value })
          }
          style={input}
        />

        <button onClick={createTask} style={btn}>
          {loading ? "Creating..." : "Create Task"}
        </button>
      </div>

      {/* TASK LIST */}
      <div style={{ marginTop: "20px" }}>
        {tasks.map((task) => (
          <div key={task._id} style={taskCard}>
            <h3>{task.title}</h3>
            <p>{task.description}</p>

            <p>
              Status:{" "}
              <b style={{ color: getColor(task.status) }}>
                {task.status}
              </b>
            </p>

            <select
              value={task.status}
              onChange={(e) =>
                updateStatus(task._id, e.target.value)
              }
              style={select}
            >
              <option>Pending</option>
              <option>In Progress</option>
              <option>Completed</option>
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ================= STYLES ================= */

const container = {
  padding: "30px",
  background: "#f4f6fb",
  minHeight: "100vh",
  fontFamily: "Arial",
};

const card = {
  background: "white",
  padding: "15px",
  borderRadius: "12px",
  boxShadow: "0 4px 10px rgba(0,0,0,0.08)",
};

const input = {
  padding: "10px",
  marginRight: "10px",
  marginBottom: "10px",
  borderRadius: "8px",
  border: "1px solid #ddd",
};

const btn = {
  padding: "10px 15px",
  background: "black",
  color: "white",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer",
};

const taskCard = {
  background: "white",
  padding: "15px",
  borderRadius: "12px",
  marginTop: "10px",
  boxShadow: "0 4px 10px rgba(0,0,0,0.06)",
  borderLeft: "5px solid #2575fc",
};

const select = {
  padding: "8px",
  borderRadius: "8px",
};

function getColor(status) {
  if (status === "Completed") return "green";
  if (status === "In Progress") return "orange";
  return "red";
}

export default Tasks;