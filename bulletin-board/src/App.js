import React, { useEffect, useMemo, useState } from "react";
import { Home, Search, Sparkles } from "lucide-react";
import "./App.css";
import posts from "./posts/posts.json";

const formatDate = (value) => {
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const splitParagraphs = (text) => text.split("\n\n");

export default function App() {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(posts[0]?.id || null);

  const filteredPosts = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return posts;

    return posts.filter((post) => {
      return [post.title, post.summary, post.body, post.category]
        .join(" ")
        .toLowerCase()
        .includes(normalized);
    });
  }, [query]);

  const selectedPost = posts.find((post) => post.id === selectedId) || posts[0];
  const latestPosts = filteredPosts.filter((post) => post.id !== selectedPost.id).slice(0, 6);
  const categories = Array.from(new Set(posts.map((post) => post.category)));

  const [activeSection, setActiveSection] = useState(null);

  useEffect(() => {
    const sectionIds = ["latest", "trending"];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (visible.length > 0) {
          visible.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          setActiveSection(visible[0].target.id);
        }
      },
      { root: null, rootMargin: "-15% 0px -60% 0px", threshold: 0.3 }
    );

    sectionIds.forEach((id) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, []);

  const handleSectionClick = (section) => {
    const element = document.getElementById(section);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="app-shell">
      <header className="header">
        <div className="header-inner">
          <div className="brand">
            <Home className="brand-icon" />
            <div>
              <p className="brand-name">EV Bulletin</p>
              <p className="brand-tag">Daily electric vehicle news</p>
            </div>
          </div>

          <nav className="header-nav">
            <button type="button" className="header-nav-button" onClick={() => handleSectionClick("latest")}>Latest</button>
            <button type="button" className="header-nav-button" onClick={() => handleSectionClick("trending")}>Trending</button>
          </nav>

          <div className="search-field">
            <Search className="search-icon" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search EV posts..."
              aria-label="Search EV posts"
            />
          </div>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">EV News, Reviews & Updates</p>
            <h1>Keep pace with electric vehicles and charging news every day.</h1>
            <p className="hero-text">
              Discover fresh stories about EV launches, battery tech, charging tips,
              incentives, and ownership advice in one simple blog.
            </p>
            <div className="hero-actions">
              <a href="#latest" className="button button-primary">
                Browse latest posts
              </a>
              <a href="#trending" className="button button-secondary">
                Explore topics
              </a>
            </div>
          </div>

          <div className="hero-card">
            <div className="hero-card-badge">
              <Sparkles className="hero-card-badge-icon" /> Trending story
            </div>
            <h2>{selectedPost.title}</h2>
            <p>{selectedPost.summary}</p>
            <div className="hero-card-meta">
              <span>{formatDate(selectedPost.date)}</span>
              <span>{selectedPost.category}</span>
            </div>
            <button className="button button-tertiary" onClick={() => window.location.hash = "#selected"}>
              Read full story
            </button>
          </div>
        </section>

        <div className="content-grid">
          <section className="main-content">
            <article id="selected" className="post-card">
              <img src={selectedPost.image} alt={selectedPost.title} className="post-image" />
              <div className="post-details">
                <div className="post-meta">
                  <span>{formatDate(selectedPost.date)}</span>
                  <span>{selectedPost.category}</span>
                </div>
                <h2>{selectedPost.title}</h2>
                <p className="post-summary">{selectedPost.summary}</p>
                {splitParagraphs(selectedPost.body).map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </article>

            <div id="latest" className={`section-block ${activeSection === "latest" ? "active-section" : ""}`}>
              <div className="section-header">
                <div>
                  <p className="section-label">Latest posts</p>
                  <h3>Recent EV updates</h3>
                </div>
                <span className="section-count">{filteredPosts.length} stories</span>
              </div>

              <div className="post-grid">
                {latestPosts.map((post) => (
                  <article
                    key={post.id}
                    className="card post-preview"
                    onClick={() => setSelectedId(post.id)}
                  >
                    <img src={post.image} alt={post.title} className="card-image" />
                    <div className="card-body">
                      <span className="card-category">{post.category}</span>
                      <h4>{post.title}</h4>
                      <p>{post.summary}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <aside className="sidebar">
            <div id="trending" className={`sidebar-card trending-card ${activeSection === "trending" ? "active-section" : ""}`}>
              <h4>Trending topics</h4>
              <ul className="trending-list">
                {posts.slice(0, 5).map((post, index) => (
                  <li key={post.id} onClick={() => setSelectedId(post.id)}>
                    <span className="trending-rank">{index + 1}</span>
                    <div>
                      <p>{post.title}</p>
                      <small>{formatDate(post.date)}</small>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="sidebar-card">
              <h4>Categories</h4>
              <div className="category-list">
                {categories.map((category) => (
                  <button
                    key={category}
                    type="button"
                    className="category-pill"
                    onClick={() => setQuery(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <div>
            <p className="footer-title">EV Bulletin</p>
            <p>Fresh electric vehicle news, reviews, and insights.</p>
          </div>
          <div className="footer-links">
            <a href="#latest">Latest</a>
            <a href="#trending">Trending</a>
          </div>
        </div>
        <div className="footer-contact">
          <p className="footer-contact-title">Contact</p>
          <div className="footer-contact-links">
            <a href="mailto:hello@evbulletin.com">hello@evbulletin.com</a>
            <a href="https://www.linkedin.com/in/yourprofile" target="_blank" rel="noreferrer">LinkedIn</a>
            <a href="https://www.instagram.com/yourhandle" target="_blank" rel="noreferrer">Instagram</a>
            <a href="https://www.facebook.com/yourpage" target="_blank" rel="noreferrer">Facebook</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
