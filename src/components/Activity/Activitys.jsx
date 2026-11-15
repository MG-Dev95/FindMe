import React, { useEffect, useState } from "react";
import "./Activity.css";
import api from "../../api";
import Activity from "./Activity";
import { AppBar, Tab, Tabs, Toolbar } from "@mui/material";
import { NavLink } from "react-router-dom";
import Freunde from "../../images/Freunde.jpg";

const Activitys = () => {
  const [value, setValue] = useState(1);
  const [activitys, setActivitys] = useState([]);
  const [userId, setUserId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([api.get("/activitys"), api.get("/activitys/me")])
      .then(([activities, user]) => {
        if (!active) return;
        setActivitys(activities.data.activitys);
        setUserId(user.data.userId);
      })
      .catch(() => { if (active) setError("Aktivitaeten konnten nicht geladen werden."); });
    return () => { active = false; };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.reload();
  };

  return (
    <div style={{ backgroundImage: `url(${Freunde})`, backgroundPosition: "center", backgroundSize: "cover" }}>
      <nav className="navbar">
        <a style={{ textDecoration: "none" }} href="/"><h1>FindMe</h1></a>
        <button className="white_btn" onClick={handleLogout}>Abmelden</button>
      </nav>
      <AppBar sx={{ backgroundColor: "#3bb19b" }} position="sticky">
        <Toolbar>
          <Tabs sx={{ ml: "auto" }} textColor="inherit" indicatorColor="primary"
            value={value} onChange={(e, val) => setValue(val)}>
            <Tab component={NavLink} to="/add" label="Aktivitaet erstellen" />
            <Tab component={NavLink} to="/activitys" label="Aktivitaeten" />
            <Tab component={NavLink} to="/about" label="Ueber uns" />
          </Tabs>
        </Toolbar>
      </AppBar>
      {error && <p role="alert">{error}</p>}
      <ul>
        {activitys.map(activity => (
          <li key={activity._id}>
            <Activity activity={activity} currentUserId={userId}
              onDeleted={id => setActivitys(prev => prev.filter(item => item._id !== id))} />
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Activitys;
