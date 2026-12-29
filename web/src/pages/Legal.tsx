import { legal } from '../content';
import { useHeading } from '../router';

// Missing facts stand out, so nobody can overlook them before going live
const marked = (text: string) =>
  text.split(/(\[PLACEHOLDER:[^\]]*\])/).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));

export function Legal({ path }: { path: keyof typeof legal }) {
  const { title, lead, parts } = legal[path];
  const heading = useHeading(title);
  return (
    <div className="day">
      <article className="wrap text">
        <h1 {...heading}>{title}</h1>
        <p className="lead">{lead}</p>
        <p className="message">مسودة: لازم محامي يراجعها قبل ما ينفتح الموقع للناس.</p>
        {parts.map(([name, ...texts]) => (
          <section key={name}>
            <h2>{name}</h2>
            {texts.map((text) => (
              <p key={text}>{marked(text)}</p>
            ))}
          </section>
        ))}
      </article>
    </div>
  );
}
