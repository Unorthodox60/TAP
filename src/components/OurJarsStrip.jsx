import React from 'react';
import { motion } from 'framer-motion';
import { HERO_JAR_IMAGE } from '../data/products';

const jarHighlights = [
  {
    id: 'small-batch',
    captionHi: 'छोटे बैच',
    captionEn: 'Small-batch packed',
    positionClass: 'object-center',
  },
  {
    id: 'cold-pressed',
    captionHi: 'सरसों का तेल',
    captionEn: 'Pure mustard oil',
    positionClass: 'object-left',
  },
  {
    id: 'sun-cured',
    captionHi: 'धूप में पका',
    captionEn: 'Naturally sun-cured',
    positionClass: 'object-right',
  },
  {
    id: 'sealed-fresh',
    captionHi: 'ताज़ा पैकिंग',
    captionEn: 'Freshly sealed jars',
    positionClass: 'object-center scale-105',
  },
];

const OurJarsStrip = () => {
  return (
    <section
      id="our-jars"
      aria-labelledby="our-jars-heading"
      className="py-16 bg-primary/5 border-b border-primary/10"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <div>
            <span className="text-accent font-bold tracking-widest uppercase text-xs mb-2 block">
              Straight from Prayagraj
            </span>
            <h2
              id="our-jars-heading"
              className="text-3xl md:text-4xl font-heading font-bold text-primary"
            >
              Our Jars
            </h2>
          </div>
          <p className="text-on-surface/75 text-sm md:text-base max-w-md">
            Every jar is filled by hand in clean glass containers with whole spices
            and zero synthetic preservatives.
          </p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {jarHighlights.map((jar, idx) => (
            <motion.figure
              key={jar.id}
              className="group relative rounded-2xl overflow-hidden bg-white border border-primary/10 shadow-sm"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.45, delay: idx * 0.06, ease: 'easeOut' }}
            >
              <div className="aspect-[4/5] w-full overflow-hidden bg-stone-100">
                <img
                  src={HERO_JAR_IMAGE}
                  alt={`Triveni Achar jar — ${jar.captionEn}`}
                  loading="lazy"
                  decoding="async"
                  className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${jar.positionClass}`}
                />
              </div>
              <figcaption className="p-3 bg-white flex flex-col">
                <span className="font-heading font-bold text-primary text-sm leading-snug">
                  {jar.captionHi}
                </span>
                <span className="text-stone-500 text-xs">{jar.captionEn}</span>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
};

export default OurJarsStrip;

