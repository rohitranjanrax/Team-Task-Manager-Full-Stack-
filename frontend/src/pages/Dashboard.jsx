import { useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

function Dashboard() {
  const { user } = useAuth();

  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);

  const [projectName, setProjectName] = useState("");
  const [projectDesc, setProjectDesc] = useState("");

  const [selectedProject, setSelectedProject] = useState(null);

  const [taskTitle, setTaskTitle] = useState("");
  const [taskDesc, setTaskDesc] = useState("");

  // ================= PROJECTS =================
  const fetchProjects = async () => {
    try {
      const res = await api.get("/projects");
      setProjects(res.data || []);
    } catch (err) {
      console.log("Projects error:", err.response?.data || err.message);
    }
  };

  // ================= TASKS =================
  const fetchTasks = async (projectId) => {
    if (!projectId) return;

    try {
      const res = await api.get(`/tasks/project/${projectId}`);
      setTasks(res.data || []);
    } catch (err) {
      console.log("Tasks error:", err.response?.data || err.message);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // ================= CREATE PROJECT =================
  const createProject = async (e) => {
    e.preventDefault();

    try {
      const res = await api.post("/projects", {
        name: projectName,
        description: projectDesc,
      });

      setProjectName("");
      setProjectDesc("");

      fetchProjects();

      const newProjectId = res.data?._id;
      if (newProjectId) {
        setSelectedProject(newProjectId);
        fetchTasks(newProjectId);
      }
    } catch (err) {
      console.log(err.response?.data || err.message);
    }
  };

  // ================= CREATE TASK (FIXED) =================
  const createTask = async (e) => {
    e.preventDefault();

    if (!selectedProject) {
      alert("Please select a project first");
      return;
    }

    if (!taskTitle.trim()) {
      alert("Task title is required");
      return;
    }

    try {
      await api.post("/tasks", {
        title: taskTitle.trim(),
        description: taskDesc.trim(),
        project: selectedProject,
      });

      setTaskTitle("");
      setTaskDesc("");

      fetchTasks(selectedProject);
    } catch (err) {
      console.log(err.response?.data || err.message);
    }
  };

  return (
    <div style={container}>
      {/* HEADER */}
      <div style={header}>
        <h2>Team Task Manager 🚀</h2>
        <p>Welcome, {user?.name}</p>
      </div>

      {/* CREATE PROJECT */}
      <form onSubmit={createProject} style={formStyle}>
        <h3>➕ Create Project</h3>

        <input
          placeholder="Project Name"
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
          style={inputStyle}
        />

        <input
          placeholder="Description"
          value={projectDesc}
          onChange={(e) => setProjectDesc(e.target.value)}
          style={inputStyle}
        />

        <button style={btnStyle}>Create Project</button>
      </form>

      {/* STATS */}
      <div style={statsRow}>
        <div style={{ ...cardStyle, background: "#e3f2fd" }}>
          <h3>Projects</h3>
          <p>{projects.length}</p>
        </div>

        <div style={{ ...cardStyle, background: "#f3e5f5" }}>
          <h3>Tasks</h3>
          <p>{tasks.length}</p>
        </div>

        <div style={{ ...cardStyle, background: "#e8f5e9" }}>
          <h3>Completed</h3>
          <p>{tasks.filter(t => t.status === "Completed").length}</p>
        </div>

        <div style={{ ...cardStyle, background: "#ffebee" }}>
          <h3>Pending</h3>
          <p>{tasks.filter(t => t.status !== "Completed").length}</p>
        </div>
      </div>

      {/* PROJECT LIST */}
      <h3 style={{ marginTop: "25px" }}>📁 Projects</h3>

      {projects.map((project) => (
        <div
          key={project._id}
          style={{
            ...projectCard,
            border:
              selectedProject === project._id
                ? "2px solid #2575fc"
                : "none",
          }}
          onClick={() => {
            setSelectedProject(project._id);
            fetchTasks(project._id);
          }}
        >
          <h4>{project.name}</h4>
          <p>{project.description}</p>
        </div>
      ))}

      {/* TASK SECTION */}
      {selectedProject && (
        <>
          <form onSubmit={createTask} style={formStyle}>
            <h3>📝 Create Task</h3>

            <input
              placeholder="Task Title"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              style={inputStyle}
            />

            <input
              placeholder="Task Description"
              value={taskDesc}
              onChange={(e) => setTaskDesc(e.target.value)}
              style={inputStyle}
            />

            <button style={btnStyle}>Add Task</button>
          </form>

          <h3>📌 Tasks</h3>

          {tasks.length === 0 ? (
            <p>No tasks found</p>
          ) : (
            tasks.map((task) => (
              <div key={task._id} style={taskCard}>
                <h4>{task.title}</h4>
                <p>{task.description}</p>

                <p>
                  Status:{" "}
                  <b
                    style={{
                      color:
                        task.status === "Completed"
                          ? "green"
                          : task.status === "In Progress"
                          ? "orange"
                          : "red",
                    }}
                  >
                    {task.status}
                  </b>
                </p>

                <select
                  value={task.status}
                  onChange={async (e) => {
                    try {
                      await api.put(`/tasks/${task._id}`, {
                        status: e.target.value,
                      });

                      fetchTasks(selectedProject);
                    } catch (err) {
                      console.log(err.response?.data || err.message);
                    }
                  }}
                  style={selectStyle}
                >
                  <option>Pending</option>
                  <option>In Progress</option>
                  <option>Completed</option>
                </select>
              </div>
            ))
          )}
        </>
      )}
    </div>
  );
}

/* STYLES */
const container = {
  padding: "20px",
  background: "#f4f6fb",
  minHeight: "100vh",
};

const header = {
  background: "linear-gradient(135deg,#6a11cb,#2575fc)",
  color: "white",
  padding: "20px",
  borderRadius: "12px",
};

const formStyle = {
  background: "white",
  padding: "15px",
  borderRadius: "12px",
  marginBottom: "20px",
};

const inputStyle = {
  padding: "10px",
  margin: "5px",
  borderRadius: "8px",
};

const btnStyle = {
  padding: "10px",
  background: "#2575fc",
  color: "white",
  border: "none",
  borderRadius: "8px",
};

const statsRow = {
  display: "flex",
  gap: "10px",
  flexWrap: "wrap",
};

const cardStyle = {
  padding: "15px",
  borderRadius: "10px",
  width: "120px",
};

const projectCard = {
  padding: "15px",
  background: "white",
  borderRadius: "12px",
  marginBottom: "10px",
  cursor: "pointer",
};

const taskCard = {
  padding: "15px",
  background: "white",
  borderRadius: "12px",
  marginBottom: "10px",
};

const selectStyle = {
  padding: "8px",
  borderRadius: "8px",
};

export default Dashboard;