import { reviews } from '../content.js';

export default function Reviews() {
  return (
    <section className="section" id="reviews" aria-labelledby="reviews-title">
      <div className="container">
        <h2 id="reviews-title" className="section-head__title reviews__title">
          {reviews.title}
        </h2>
        <ul className="quotes">
          {reviews.items.map((item) => (
            <li key={item.role}>
              <figure className="quote">
                <blockquote>
                  <p>{item.quote}</p>
                </blockquote>
                <figcaption>
                  <b>{item.role}</b>
                  <span>{item.org}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
        <p className="fine-print reviews__note">{reviews.note}</p>
      </div>
    </section>
  );
}
