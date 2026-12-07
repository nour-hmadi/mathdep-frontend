import API_URL from "../../config";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import PageHeader from "../PageHeader/PageHeader";
import Loader from "../Loader/Loader";
import MathText from "../MathText/MathText";
import "./ResearchId.css";

const formatDate = (date) =>
  date ? new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";
const crumbs = [{ name: "Research", path: "/researchs" }];

// Math on its own line ($$…$$) is already a block, so the line breaks around it would only add empty space
const tidy = (text) => text.replace(/\n*(\$\$[\s\S]+?\$\$)\n*/g, "$1");

// The full article, as written in the dashboard: an empty line starts a new paragraph,
// a line starting with "## " is a heading, and math goes between $ signs.
// (Forms send line breaks as "\r\n", so those become "\n" first.)
function Article({ text }) {
  return text.replace(/\r\n?/g, "\n").split(/\n\s*\n/).map((block, index) => {
    const [first, ...rest] = block.trim().split("\n");
    if (!first.startsWith("## ")) return <p key={index}><MathText text={tidy(block.trim())} /></p>;
    return (
      <React.Fragment key={index}>
        <h2>{first.slice(3)}</h2>
        {rest.length > 0 && <p><MathText text={tidy(rest.join("\n"))} /></p>}
      </React.Fragment>
    );
  });
}

// One research post: picture, summary, authors, the full article and the PDF, from /api/research/:id.
function ResearchId() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    axios.get(`${API_URL}/api/research/${id}`)
      .then((response) => setPost(response.data.data))
      .catch(() => setMissing(true));
  }, [id]);

  if (missing) return <PageHeader title="Research post not found" crumbs={crumbs} />;
  if (!post) return <><PageHeader title="Research" crumbs={crumbs} /><Loader /></>;
  return (
    <>
      <PageHeader title={post.title} crumbs={crumbs} lead={`Published ${formatDate(post.createdAt)}`} />
      <article className="page research-post">
        <img src={post.image?.url} alt="" className="research-post__image" />
        <p className="research-post__summary"><MathText text={post.description} /></p>
        {post.authors && <p className="research-post__authors">By {post.authors}</p>}
        {post.body && <div className="research-post__body"><Article text={post.body} /></div>}
        {post.pdf?.url && (
          <a className="site-button" href={post.pdf.url} target="_blank" rel="noreferrer">Read the full paper (PDF)</a>
        )}
      </article>
    </>
  );
}

export default ResearchId;
