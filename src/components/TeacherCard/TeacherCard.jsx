import React from "react";
import { Link } from "react-router-dom";
import "./TeacherCard.css";

// One teacher: photo, name, title and (when given) a short description, from the public /api/user/teachers list.
// The whole card opens the teacher's profile.
export const TeacherCard = ({ id, name, title, description, image }) => (
  <Link to={`/people/${id}`} className="panel teacher">
    {image && <img src={image} alt="" className="teacher__photo" loading="lazy" />}
    <h3 className="teacher__name">{name}</h3>
    {title && <p className="teacher__title">{title}</p>}
    {description && <p className="teacher__about">{description}</p>}
    <span className="teacher__more">View profile →</span>
  </Link>
);
