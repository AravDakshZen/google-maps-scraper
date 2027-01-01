"use client";
const posts = [
  {
    slug: "why-family-accounts",
    href: "/leads?noWebsiteOnly=true",
    date: "1 Jan, 2027",
    title: "India SMB Opportunity Report – 2,400+ Local Businesses Without a Website",
    description:
      "Traditional directories leave agency teams manually copying phone numbers from Google Maps. Across industrial hubs in Bengaluru, Pune, Mumbai, and Chennai, thousands of active manufacturers, workshops, clinics, and stores have strong customer reviews yet zero dedicated website.",
  },
  {
    slug: "family-accounts",
    href: "/dashboard",
    date: "1 Jan, 2027",
    title: "Introducing Nizhal CRM – From Maps Scrape to Paying Client",
    description:
      "We built a unified MongoDB lead engine, live website auditor, instant demo preview generator, Power Dialer, GST proposal builder, and client renewal tracker—all connected directly to our high-speed grid scraper.",
  },
];

export default function App() {
  return (
    <main className="section-frame">
      <div className="container">
        <section className="latest" aria-labelledby="latest-title">
          <h1 id="latest-title">The latest from Nizhal</h1>
          <ul className="posts">
            {posts.map((post) => (
              <li key={post.slug}>
                <article className="post">
                  <a href={post.href}>
                    <div className="post-content">
                      <div className="post-media">
                        <div className="image-container">
                          <img
                            src={`https://assets.21st.dev/42nd/studio/17ea4da7718178bf0430d298888b6928c63b2931f6ac4edddf53c83f6974bf35/media/${post.slug}.png`}
                            alt={post.title}
                            width="2160"
                            height="1140"
                          />
                        </div>
                        <p className="date">Published {post.date}</p>
                      </div>
                      <div className="post-copy">
                        <h2>{post.title}</h2>
                        <p className="description">{post.description}</p>
                      </div>
                    </div>
                  </a>
                </article>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
