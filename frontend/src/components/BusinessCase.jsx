import { CheckCircleIcon, XCircleIcon } from '@phosphor-icons/react';
import { businessCase } from '../content.js';
import SectionHead from './SectionHead.jsx';

export default function BusinessCase() {
  return (
    <section className="section section--floor" id="business-case" aria-labelledby="business-case-title">
      <div className="container">
        <SectionHead id="business-case-title" title={businessCase.title} intro={businessCase.intro} />
        <table className="compare">
          <caption className="sr-only">Common friction today compared with an ERP-enabled operation</caption>
          <thead>
            <tr>
              <th scope="col">Today</th>
              <th scope="col">With the ERP</th>
            </tr>
          </thead>
          <tbody>
            {businessCase.rows.map((row) => (
              <tr key={row.today}>
                <td className="compare__today" data-label="Today">
                  <span className="compare__cell">
                    <XCircleIcon size={26} weight="duotone" aria-hidden="true" />
                    {row.today}
                  </span>
                </td>
                <td className="compare__after" data-label="With the ERP">
                  <span className="compare__cell">
                    <CheckCircleIcon size={26} weight="duotone" aria-hidden="true" />
                    <span>
                      <b>{row.after}</b>
                      <small>{row.detail}</small>
                    </span>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
