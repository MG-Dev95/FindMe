import { Button, Typography } from "@mui/material";
import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api";
import "./Activity.css";

const Activity = ({ activity: initialActivity, currentUserId, onDeleted }) => {
  const [activity, setActivity] = useState(initialActivity);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { _id, kategorie, ort, personen, beschreibung, available, creator } = activity;
  const ownerId = creator?._id || creator;
  const isOwner = Boolean(currentUserId && ownerId === currentUserId);
  const participants = activity.participants || [];
  const joined = participants.some(person => (person._id || person) === currentUserId);
  const full = participants.length >= personen;
  const update = async (method, path) => {
    setBusy(true);
    setError("");
    try {
      const { data } = await api({ method, url: path });
      if (data.activity) setActivity(data.activity);
      return true;
    } catch (err) {
      setError(err.response?.data?.message || "Aktion fehlgeschlagen. Bitte erneut versuchen.");
      return false;
    } finally { setBusy(false); }
  };
  const deleteHandler = async () => {
    if (!window.confirm("Aktivitaet wirklich loeschen?")) return;
    if (await update("delete", `/activitys/${_id}`)) onDeleted(_id);
  };
  const remove = async (userId) => {
    if (!window.confirm("Teilnehmer wirklich entfernen?")) return;
    await update("delete", `/activitys/${_id}/participants/${userId}`);
  };

  return (
    <div className="card" style={{ color: "white" }}>
      <article>In {ort}</article>
      <h3>Kategorie {kategorie}</h3>
      <h3>Beschreibung:</h3><p>{beschreibung}</p>
      <h3>Teilnehmer: {participants.length} / {personen}</h3>
      {creator?.firstName && <p>Veranstalter: {creator.firstName}</p>}
      {error && <p role="alert" style={{ color: "#ffb3b3" }}>{error}</p>}
      {isOwner ? (
        <>
          <Button color="error" disabled={busy} onClick={deleteHandler}>Loeschen</Button>
          <Button component={Link} to={`/activitys/${_id}`} disabled={busy}>Aktualisieren</Button>
          <Typography variant="subtitle1">Teilnehmer verwalten</Typography>
          {participants.map(person => (
            <div key={person._id || person} style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span>{person.firstName || "Teilnehmer"}</span>
              <Button color="error" size="small" disabled={busy}
                onClick={() => remove(person._id || person)}>Entfernen</Button>
            </div>
          ))}
        </>
      ) : (
        <Button disabled={busy || (!joined && (!available || full || !currentUserId))}
          onClick={() => update(joined ? "delete" : "post", `/activitys/${_id}/join`)}
          sx={{ background: "#3bb19b" }} variant="contained">
          {joined ? "Teilnahme zurueckziehen" : full ? "Ausgebucht" : !available ? "Geschlossen" : "Jetzt teilnehmen!"}
        </Button>
      )}
    </div>
  );
};

export default Activity;
