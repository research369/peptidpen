import { useState } from "react";
import { faqContent } from "../lib/seo";

export const faqs = faqContent.de;

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="faq-lab-section" id="faq">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <span className="staging-kicker">HÄUFIGE FRAGEN</span>
          <h2 className="staging-heading">PLUG&amp;PLAY.<br /><span>KLAR ERKLÄRT.</span></h2>
        </div>
        <div className="max-w-4xl mx-auto faq-grid">
          {faqs.map((faq, index) => (
            <div key={faq.q} className="faq-item">
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                aria-expanded={openIndex === index}
              >
                <span>{faq.q}</span><b>{openIndex === index ? "−" : "+"}</b>
              </button>
              <p hidden={openIndex !== index}>{faq.a}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
