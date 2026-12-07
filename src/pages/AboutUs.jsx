import API_URL from "../config";
import React, { useEffect, useState } from "react";
import axios from "axios";
import PageHeader from "../components/PageHeader/PageHeader";
import "../styles/AboutUs.css";
import useSiteContent from "../content/useSiteContent";

// The collages use the Gallery photos (GET /api/gallery, added in the dashboard).
// Until they arrive, or if the server can't be reached, the campus photos in public/images/gallery are shown.
const CAMPUS = [1, 2, 3, 4, 5, 6, 7].map((n) => ({ url: `/images/gallery/campus-${n}.jpg` }));

// Each collage: columns of photos; the class moves a column up or down (see AboutUs.css)
const FIRST = [["row-one", 2], ["row-3", 3], ["row-two", 3], ["row-two", 2]];
const SECOND = [["row-two", 2], ["row-two", 3], ["row-3", 3], ["row-one", 2]];

// Fills the columns with photos in turn, starting at `start`; with fewer photos than places, they repeat
function Collage({ columns, photos, start }) {
  let next = start;
  return (
    <div className="photos-grid-container-home">
      {columns.map(([kind, count]) => (
        <div key={`${kind}-${next}`} className={`${kind} row`}>
          {Array.from({ length: count }, () => {
            const photo = photos[next % photos.length];
            next += 1;
            return <img key={next} src={photo.url} className="photos-grid-home" alt="" loading="lazy" />;
          })}
        </div>
      ))}
    </div>
  );
}

function AboutUs() {
  const { SETTINGS } = useSiteContent();
  const [photos, setPhotos] = useState(CAMPUS);

  useEffect(() => {
    axios.get(`${API_URL}/api/gallery/`)
      .then((response) => {
        const urls = (response.data.data || []).map((picture) => ({ url: picture.image?.url })).filter((photo) => photo.url);
        if (urls.length) setPhotos(urls);
      })
      .catch(() => {});   // the campus photos stay
  }, []);

  return (
    <div>
      <PageHeader title="About the department" lead="Who we are, what we teach, and the community around the classes." />
      <div className="home-grid">
        <div className="before-home-grid-container">
          <h1>
            About The<span> Department</span>
            <br /> of <span>Mathematics</span>
          </h1>
          <p>{SETTINGS.aboutDepartment}</p>
        </div>
        <Collage columns={FIRST} photos={photos} start={0} />
      </div>
      <div className="home-grid">
        <Collage columns={SECOND} photos={photos} start={10} />
        <div className="before-home-grid-container">
          <h1>
            About The<span> Community</span>
            <br /> of <span>Mathematics</span>
          </h1>
          <p>{SETTINGS.aboutCommunity}</p>
        </div>
      </div>
    </div>
  );
}

export default AboutUs;
