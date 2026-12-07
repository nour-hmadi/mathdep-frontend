import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api";
import PageHeader from "../components/PageHeader/PageHeader";
import Loader from "../components/Loader/Loader";
import MathText from "../components/MathText/MathText";
import "../styles/Profile.css";

const formatDate = (date) =>
  date ? new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";
const monthYear = (date) => (date ? new Date(date).toLocaleDateString("en-GB", { month: "long", year: "numeric" }) : "");

// Anyone's profile: photo, name, role and "about"; teachers also their title and website.
// The Activities tab lists the person's posts and replies, in two sections.
// The server decides who may see them (a student's: only teachers, admins and the student)
// and whether this is your own profile, which you can edit.
function Profile() {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [missing, setMissing] = useState(false);
  const [tab, setTab] = useState("about");
  const [activity, setActivity] = useState(null);
  const [form, setForm] = useState(null);            // null unless you're editing your profile
  const [photo, setPhoto] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {                                  // a new profile: start again from the About tab
    setProfile(null);
    setMissing(false);
    setActivity(null);
    setTab("about");
    setForm(null);
    setNotice("");
    api.get(`/api/profiles/${id}`)
      .then((res) => setProfile(res.data))
      .catch(() => setMissing(true));
  }, [id]);

  useEffect(() => {                                  // the posts and replies load the first time the tab opens
    if (tab === "activities" && profile?.canSeeActivity && !activity) {
      api.get(`/api/profiles/${id}/activity`)
        .then((res) => setActivity(res.data))
        .catch(() => setActivity({ posts: [], comments: [] }));
    }
  }, [tab, id, profile, activity]);

  const openEdit = () => {
    setTab("about");
    setForm({ about: profile.about, title: profile.title, website: profile.website });
    setPhoto(null);
    setError("");
    setNotice("");
  };
  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const save = (event) => {
    event.preventDefault();
    const data = new FormData();
    data.append("about", form.about);
    if (profile.role === "Teacher") {
      data.append("title", form.title);
      data.append("website", form.website);
    }
    if (photo) data.append("image", photo);
    setSaving(true);
    setError("");
    api.put("/api/profiles/me", data)
      .then((res) => {
        if (res.data.image) sessionStorage.setItem("userImage", res.data.image);
        setForm(null);
        setNotice("Your profile was saved.");
        return api.get(`/api/profiles/${id}`).then((again) => setProfile(again.data));
      })
      .catch((err) => setError(err.response?.data?.message || "It could not be saved. Try again."))
      .finally(() => setSaving(false));
  };

  if (missing) {
    return (
      <>
        <PageHeader title="Profile not found" />
        <div className="page"><p className="empty">This profile doesn't exist, or it isn't public.</p></div>
      </>
    );
  }
  if (!profile) return <div className="page"><Loader /></div>;

  const teacher = profile.role === "Teacher";
  const firstName = profile.name.split(" ")[0];
  const crumbs = teacher ? [{ name: "Teaching staff", path: "/academics/teachingstaff" }] : [{ name: "Community", path: "/mathcommunity" }];

  return (
    <>
      <PageHeader title={profile.name} crumbs={crumbs} lead={teacher ? profile.title || "Teacher" : profile.role} />
      <div className="page profile">
        {notice && <p className="note note--success" role="status">{notice}</p>}

        <section className="panel profile-card">
          {profile.image ? <img className="profile-card__photo" src={profile.image} alt="" /> : <span className="profile-card__photo" />}
          <div className="profile-card__body">
            <span className="tag">{profile.role}</span>
            {profile.title && <p className="profile-card__title">{profile.title}</p>}
            <p className="profile-card__joined">Member since {monthYear(profile.joined)}</p>
            <div className="profile-card__buttons">
              {profile.website && (
                <a className="profile-button" href={profile.website} target="_blank" rel="noopener noreferrer">
                  Visit {firstName}'s website ↗
                </a>
              )}
              {profile.canEdit && !form && (
                <button type="button" className="profile-button profile-button--light" onClick={openEdit}>Edit my profile</button>
              )}
            </div>
          </div>
        </section>

        <div className="profile-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === "about"} onClick={() => setTab("about")}>About</button>
          <button type="button" role="tab" aria-selected={tab === "activities"} onClick={() => setTab("activities")}>Activities</button>
        </div>

        {tab === "about" && (form ? (
          <form className="panel profile-form" onSubmit={save}>
            <label>About you{teacher ? " as a teacher" : ""} <small>(1,000 characters at most)</small>
              <textarea name="about" rows="5" maxLength={1000} value={form.about} onChange={change} autoFocus />
            </label>
            {teacher && (
              <div className="profile-form__row">
                <label>Title<input name="title" maxLength={120} value={form.title} onChange={change} placeholder="e.g. Professor of Analysis" /></label>
                <label>Website<input name="website" type="url" value={form.website} onChange={change} placeholder="https://…" /></label>
              </div>
            )}
            <label>Photo <small>(leave empty to keep the current one)</small>
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setPhoto(event.target.files[0] || null)} />
            </label>
            {error && <p className="profile-form__error" role="alert">{error}</p>}
            <div className="profile-form__buttons">
              <button type="button" className="profile-button profile-button--light" onClick={() => setForm(null)}>Cancel</button>
              <button type="submit" className="profile-button" disabled={saving}>{saving ? "Saving…" : "Save"}</button>
            </div>
          </form>
        ) : (
          <section className="panel">
            <p className="profile-about">
              {profile.about || (profile.canEdit ? "Add a few words about yourself with Edit my profile." : "No description yet.")}
            </p>
          </section>
        ))}

        {tab === "activities" && (!profile.canSeeActivity ? (
          <p className="note">Only teachers can see a student's activity.</p>
        ) : !activity ? <Loader /> : (
          <div className="activity">
            <section>
              <h2>Posts <span className="activity__count">{activity.posts.length}</span></h2>
              {activity.posts.length ? activity.posts.map((post) => (
                <article key={post._id} className="panel activity-item">
                  <div className="activity-item__meta">
                    {formatDate(post.createdAt)}
                    {!post.status && <span className="activity-item__pending">Waiting for approval</span>}
                  </div>
                  <h3>{post.status ? <Link to={`/mathcommunity#post-${post._id}`}>{post.title}</Link> : post.title}</h3>
                  <p><MathText text={post.description} /></p>
                </article>
              )) : <p className="activity__empty">No posts yet.</p>}
            </section>
            <section>
              <h2>Replies <span className="activity__count">{activity.comments.length}</span></h2>
              {activity.comments.length ? activity.comments.map((comment) => (
                <article key={comment._id} className="panel activity-item">
                  <div className="activity-item__meta">
                    {formatDate(comment.createdAt)} · on{" "}
                    {comment.post ? <Link to={`/mathcommunity#post-${comment.post._id}`}>{comment.post.title}</Link> : "a deleted post"}
                  </div>
                  <p><MathText text={comment.description} /></p>
                </article>
              )) : <p className="activity__empty">No replies yet.</p>}
            </section>
          </div>
        ))}
      </div>
    </>
  );
}

export default Profile;
