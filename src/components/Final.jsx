import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { ArrowLeft, Heart } from 'lucide-react'
import { BatIcon, FlowerIcon } from './Icons'
import { springs } from '../lib/motion-tokens'

// Editable data — cambia aquí tus nombres/textos
const HERO = {
  pre: 'Una historia escrita en luz',
  names: ['Alejandro', 'Naydu'],
  quote: 'Desde el primer instante, el universo conspiró para que nuestros caminos se encontraran bajo el mismo cielo.',
}
const DECLARATION = `No fue un rayo, fue una constelación entera encendida de golpe. Como si cada estrella que alguna vez existió decidiera brillar al mismo tiempo solo para recordarnos que lo más extraordinario de la vida no se busca, se reconoce.`

const TIMELINE = [
  { date: '26 de agosto de 2024', title: 'Donde empezó todo', text: 'Ese día nuestras voces se cruzaron por primera vez, aunque nuestra historia ya había empezado a escribirse en silencio dos días antes, en la feria de ciencias. Todavía guardo con muchísimo cariño el recuerdo de cuando te acercaste a preguntarme por mi proyecto de la mesa plegable, curiosa por saber si se caería al voltearla. Ese instante bastó para que le preguntara a Luna quién eras y ella me hablara de ti. No sé si fue casualidad o destino, pero en esos últimos meses del año ya empezaba a notarte cada vez más, como aquella vez en la cafetería cuando fuiste a comprar una empanada y me quedé mirándote, sin imaginar todo lo que íbamos a construir. Después de ese 26 de agosto te escribí por Instagram y todo fluyó con una naturalidad única. Hoy miro hacia atrás y entiendo que ese momento lo cambió todo, porque te convertiste en el amor de mi vida… o más bien, en mi vida entera.' },
  { date: 'Septiembre – Diciembre de 2024', title: 'Cartas, flores eternas y la magia de conocernos', text: 'Fueron meses en los que cada día encontraba una nueva razón para quererte más. Aunque no guarde la fecha exacta de cada instante, nunca voy a olvidar la ilusión con la que te escribía cartas, te hacía dibujos y armaba flores eternas con mis propias manos, solo para verte sonreír y dejar un pedacito de mí contigo. También recuerdo con muchísima ternura los juegos interespecialidades; tenerte ahí viéndome jugar lo era todo para mí, incluso en esos momentos en los que me enojaba porque perdíamos algún partido. Ese cierre de año fue simplemente mágico: vivimos algo único, limpio y lleno de luz. Aunque existieran pequeños instantes difíciles, nada opacó lo hermoso que estábamos construyendo. Poder vernos aunque fuera un ratito en el Día de Velitas terminó de hacer inolvidable esa etapa que siempre voy a guardar en el corazón.' },
  { date: 'Diciembre de 2024 – Abril de 2025', title: 'Elegirnos en cada paso y cada distancia', text: 'Esta temporada guardó momentos que terminaron de darle forma a lo que somos. Tenerte a mi lado en mi cumpleaños me hizo inmensamente feliz, incluso en medio de días difíciles en los que mi mente buscaba respuestas y me llevó en un viaje impulsivo a Bogotá; saber que me esperaste con el corazón abierto cuando volví es algo que nunca voy a dejar de agradecerte. También atravesamos esa mezcla dulce y difícil de pensar en tu programa de intercambio: aunque la idea de estar lejos me doliera, siempre tuve claro que amarte significaba apoyar cada uno de tus sueños. Sentimos esa nostalgia de cerca cuando viajaste a Bucaramanga para una boda; después de habernos acostumbrado a vernos todos los días, a salir y compartir cada tarde, esos días separados nos pesaron más de lo que imaginábamos, pero solo sirvieron para confirmar cuánto nos amábamos. A tu regreso llegaron nuevos comienzos: verte empezar a trabajar y volver a coincidir en un salón, esta vez estudiando inglés juntos. Así, entre reencuentros, aprendizaje y rutinas compartidas, nuestra historia como novios terminó de florecer en una de las etapas más hermosas de mi vida.' },
  { date: 'Junio – Diciembre de 2025', title: 'La prueba de la distancia y el amor que no se rinde', text: 'Fueron meses intensos que pusieron a prueba la fuerza de lo nuestro, empezando por aquel mes y algunos días en los que viajaste a Estados Unidos. Fue el tiempo más largo que estuvimos lejos; aunque nuestras llamadas y mensajes intentaban acortar los kilómetros, la ausencia pesaba en cada rincón y mis días transcurrían entre el trabajo y el deseo constante de tenerte de vuelta. Cuando por fin regresaste, verte otra vez provocó en mí un estallido silencioso de emociones y nervios; quizá por fuera no supe expresar toda esa tormenta de alegría, pero por dentro mi corazón llevaba días esperándote. Al retomar nuestras salidas y nuestras charlas, también llegaron las dudas, las complicaciones y momentos difíciles que estuvieron a punto de quebrarlo todo. Sin embargo, si algo confirmé en esa etapa es que cuando amas de verdad, nunca te rindes. Elegí quedarme, sostener tu mano y estar presente tanto en las luces como en las sombras. Aunque el cierre de aquel año no haya sido sencillo ni perfecto, cada paso valió la pena con tal de hacerte sentir especial, cuidada y feliz.' },
  { date: 'Enero 2026 – Actualidad', title: 'Elegirte cada día, mi Canelita', text: 'Empezamos este año con una nueva ilusión y un paso que me llenó de orgullo: verte entrar a la universidad en Tunja y mudarte allá para construir tu futuro. No te voy a negar que me costó tenerte lejos, pero sabía que debía ser fuerte por ti y por tus sueños. Por eso, cada vez que tenía la oportunidad, viajaba para verte, buscando que ningún kilómetro se sintiera más grande que lo nuestro. Fue un camino muy bonito porque, por encima de todo, siempre pude estar ahí para acompañarte. Aunque en algún momento volvieron los tropiezos y los días difíciles, hoy miro todo lo que hemos recorrido y puedo decirte con el alma en la mano que llego hasta aquí amándote cada día más, eligiéndote una y otra vez, y siendo completamente tuyo, mi Canelita. Y así será siempre: sin importar la distancia, el rumbo que tome la vida o incluso si algún día dejaras de amarme —algo que jamás quisiera que pasara—, mi corazón nunca va a dejar de amarte.' },
]

const GALLERY = [
  { src: '/recuerdos/recuerdo_001.jpg', alt: 'Momento juntos' },
  { src: '/recuerdos/recuerdo_008.jpg', alt: 'Mirada' },
  { src: '/recuerdos/recuerdo_015.jpg', alt: 'Atardecer' },
  { src: '/recuerdos/recuerdo_022.jpg', alt: 'Abrazo' },
  { src: '/recuerdos/recuerdo_030.jpg', alt: 'Camino' },
  { src: '/recuerdos/recuerdo_038.jpg', alt: 'Sonrisa' },
  { src: '/recuerdos/recuerdo_045.jpg', alt: 'Noche juntos' },
  { src: '/recuerdos/recuerdo_052.jpg', alt: 'Recuerdo' },
  { src: '/recuerdos/recuerdo_060.jpg', alt: 'Juntos' },
]

export default function Final({ onPrev, onReset }) {
  const [lightbox, setLightbox] = useState(null)

  return (
    <motion.div
      className="main-wrapper relative flex flex-col items-center bg-transparent"
      style={{ minHeight: '100dvh', overflow: 'visible' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {onPrev && (
        <button onClick={onPrev} aria-label="Volver" className="fixed top-4 left-4 sm:top-6 sm:left-6 z-30 w-10 h-10 rounded-full glass flex items-center justify-center border border-white/10 hover:border-crimson/30 hover:text-crimson text-white/60 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
      )}

      <style>{`
        /* perf: Marcellus ya se precarga en index.html, sin @import bloqueante */
        .final-page { position: relative; z-index: 1; width: 100%; }
        .final-hero { min-height: 100dvh; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 40px 24px; position: relative; }
        .final-pre { font-family: 'Sora', sans-serif; font-weight: 200; font-size: clamp(0.65rem, 1.2vw, 0.8rem); letter-spacing: 0.5em; text-transform: uppercase; color: rgba(255,234,167,0.32); margin-bottom: 32px; }
        .final-names { display: flex; align-items: center; gap: clamp(16px, 3vw, 40px); margin-bottom: 40px; flex-wrap: wrap; justify-content: center; }
        .final-name { font-family: 'Cormorant Garamond', serif; font-weight: 300; font-style: italic; font-size: clamp(2.8rem, 8vw, 6rem); letter-spacing: 0.04em; line-height: 1.1; background: linear-gradient(135deg, #dc143c 0%, #8b0000 55%, #4a0e0e 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; filter: drop-shadow(0 0 24px rgba(220,20,60,0.35)) drop-shadow(0 0 60px rgba(139,0,0,0.18)); }
        .final-amp { font-family: 'Marcellus', serif; font-size: clamp(1.4rem, 3vw, 2.2rem); color: #d4af37; letter-spacing: 0.1em; opacity: 0.55; flex-shrink: 0; text-shadow: 0 0 12px rgba(212,175,55,0.25); }
        .final-line { width: 72px; height: 1px; background: linear-gradient(90deg, transparent, #dc143c 35%, #d4af37 65%, transparent); margin-bottom: 32px; }
        .final-quote { font-family: 'Cormorant Garamond', serif; font-weight: 300; font-style: italic; font-size: clamp(1rem, 2vw, 1.3rem); color: rgba(232,220,200,0.72); max-width: 520px; line-height: 1.8; letter-spacing: 0.02em; text-shadow: 0 1px 12px rgba(0,0,0,0.6); }
        .final-scroll { position: absolute; bottom: 40px; left: 50%; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 8px; animation: finalFloat 3s ease-in-out infinite; }
        .final-scroll span { font-size: 0.6rem; letter-spacing: 0.3em; text-transform: uppercase; color: rgba(255,234,167,0.28); }
        .final-scroll-line { width: 1px; height: 30px; background: linear-gradient(to bottom, #8b0000, transparent); }
        @keyframes finalFloat { 0%,100%{transform:translateX(-50%) translateY(0)} 50%{transform:translateX(-50%) translateY(8px)} }
        .final-section { padding: 100px 24px; max-width: 800px; margin: 0 auto; width: 100%; }
        .final-label { font-family: 'Sora', sans-serif; font-weight: 200; font-size: 0.65rem; letter-spacing: 0.4em; text-transform: uppercase; color: rgba(220,20,60,0.45); text-align: center; margin-bottom: 48px; }
        .final-divider { width: 1px; height: 80px; background: linear-gradient(to bottom, transparent, #8b0000 20%, #dc143c 50%, #b8941f 80%, transparent); margin: 0 auto; }
        .final-declaration { text-align: center; }
        .final-declaration blockquote { font-family: 'Cormorant Garamond', serif; font-weight: 300; font-style: italic; font-size: clamp(1.15rem, 2.5vw, 1.6rem); line-height: 2; color: rgba(232,220,200,0.78); max-width: 620px; margin: 0 auto; position: relative; text-shadow: 0 1px 10px rgba(0,0,0,0.5); }
        .final-declaration blockquote::before { content: ''; display: block; width: 40px; height: 1px; background: linear-gradient(90deg, transparent, #8b0000, #d4af37, transparent); margin: 0 auto 40px; }
        .final-declaration blockquote::after { content: ''; display: block; width: 40px; height: 1px; background: linear-gradient(90deg, transparent, #d4af37, #8b0000, transparent); margin: 40px auto 0; }
        .final-timeline { position: relative; padding-left: 40px; }
        .final-timeline::before { content: ''; position: absolute; left: 7px; top: 0; bottom: 0; width: 1px; background: linear-gradient(to bottom, transparent, #8b0000 8%, #dc143c 45%, #b8941f 88%, transparent); }
        .final-tl-item { position: relative; margin-bottom: 60px; }
        .final-tl-item:last-child { margin-bottom: 0; }
        .final-tl-dot { position: absolute; left: -40px; top: 6px; width: 15px; height: 15px; border: 1px solid rgba(220,20,60,0.45); border-radius: 50%; background: #050505; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 10px rgba(220,20,60,0.18), inset 0 1px 0 rgba(255,255,255,0.04); }
        .final-tl-dot::after { content: ''; width: 5px; height: 5px; background: #d4af37; border-radius: 50%; box-shadow: 0 0 6px rgba(212,175,55,0.45); }
        .final-tl-date { font-family: 'Marcellus', serif; font-size: 0.85rem; color: #dc143c; letter-spacing: 0.15em; margin-bottom: 8px; }
        .final-tl-title { font-family: 'Cormorant Garamond', serif; font-weight: 600; font-size: clamp(1.2rem, 2.5vw, 1.6rem); color: #f9e076; margin-bottom: 10px; letter-spacing: 0.02em; text-shadow: 0 1px 8px rgba(0,0,0,0.5); }
        .final-tl-text { font-weight: 200; font-size: 0.9rem; color: rgba(232,220,200,0.68); line-height: 1.8; max-width: 550px; }
        .final-gallery { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; max-width: 700px; margin: 0 auto; }
        .final-gallery-item { aspect-ratio: 1; overflow: hidden; border-radius: 2px; position: relative; cursor: pointer; border: 1px solid rgba(212,175,55,0.06); }
        /* 3x3 cuadrado perfecto: todos los items aspect-ratio 1, sin spans */
        .final-gallery-item img { width: 100%; height: 100%; object-fit: cover; filter: sepia(0.12) brightness(0.88) contrast(1.04) saturate(0.9); transition: filter 0.6s, transform 0.8s cubic-bezier(0.22,1,0.36,1); }
        .final-gallery-item:hover img { filter: sepia(0) brightness(0.98) contrast(1.08); transform: scale(1.04); }
        .final-gallery-item::after { content: ''; position: absolute; inset: 0; border: 1px solid rgba(220,20,60,0.08); border-radius: 2px; pointer-events: none; transition: border-color 0.4s, box-shadow 0.4s; }
        .final-gallery-item:hover::after { border-color: rgba(220,20,60,0.22); box-shadow: inset 0 0 12px rgba(220,20,60,0.06); }
        .final-vow { text-align: center; padding: 120px 24px; max-width: 800px; margin: 0 auto; width: 100%; }
        .final-vow-text { font-family: 'Cormorant Garamond', serif; font-weight: 400; font-size: clamp(1.3rem, 3vw, 2rem); line-height: 2; color: #e8dcc8; max-width: 600px; margin: 0 auto; letter-spacing: 0.01em; text-shadow: 0 0 24px rgba(220,20,60,0.18), 0 1px 10px rgba(0,0,0,0.6); }
        .final-vow-sig { margin-top: 60px; font-family: 'Cormorant Garamond', serif; font-weight: 300; font-style: italic; font-size: 1.1rem; color: #dc143c; letter-spacing: 0.08em; text-shadow: 0 0 12px rgba(220,20,60,0.25); }
        .final-infinity { display: flex; align-items: center; justify-content: center; margin: 0 auto; color: #8b0000; font-family: 'Cormorant Garamond', serif; font-size: 2.5rem; opacity: 0.35; letter-spacing: 0.3em; user-select: none; text-shadow: 0 0 16px rgba(220,20,60,0.25); }
        .final-footer { text-align: center; padding: 60px 24px 80px; position: relative; max-width: 800px; margin: 0 auto; width: 100%; }
        .final-footer::before { content: ''; display: block; width: 40px; height: 1px; background: linear-gradient(90deg, transparent, #8b0000, #d4af37, transparent); margin: 0 auto 40px; }
        .final-footer-text { font-family: 'Cormorant Garamond', serif; font-weight: 300; font-style: italic; font-size: 0.95rem; color: rgba(232,220,200,0.32); letter-spacing: 0.05em; }
        @media (max-width: 600px) {
          .final-gallery { grid-template-columns: repeat(3, 1fr); }
          .final-timeline { padding-left: 32px; }
          .final-tl-dot { left: -32px; }
          .final-section { padding: 70px 20px; }
          .final-vow { padding: 80px 20px; }
        }
      `}</style>

      <div className="final-page">
        <header className="final-hero">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={springs.gentle} className="final-pre">{HERO.pre}</motion.div>
          <div className="final-names">
            <motion.span initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ ...springs.gentle, delay: 0.15 }} className="final-name">{HERO.names[0]}</motion.span>
            <motion.span initial={{ opacity: 0, scale: 0.8 }} whileInView={{ opacity: 0.6, scale: 1 }} viewport={{ once: true }} transition={{ ...springs.gentle, delay: 0.3 }} className="final-amp">&</motion.span>
            <motion.span initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ ...springs.gentle, delay: 0.45 }} className="final-name">{HERO.names[1]}</motion.span>
          </div>
          <motion.div initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.6 }} className="final-line" />
          <motion.p initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ ...springs.gentle, delay: 0.75 }} className="final-quote">{HERO.quote}</motion.p>
          <div className="final-scroll">
            <span>Descubre</span>
            <div className="final-scroll-line" />
          </div>
        </header>

        <div className="final-divider" />

        <section className="final-section final-declaration">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={springs.gentle} className="final-label">Nuestro amor</motion.div>
          <motion.blockquote initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ ...springs.gentle, delay: 0.15 }}>{DECLARATION}</motion.blockquote>
        </section>

        <div className="final-divider" />

        <section className="final-section">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={springs.gentle} className="final-label">Momentos que nos definieron</motion.div>
          <div className="final-timeline">
            {TIMELINE.map((item, i) => (
              <motion.div key={i} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ ...springs.gentle, delay: i * 0.12 }} className="final-tl-item">
                <div className="final-tl-dot" />
                <div className="final-tl-date">{item.date}</div>
                <div className="final-tl-title">{item.title}</div>
                <p className="final-tl-text">{item.text}</p>
              </motion.div>
            ))}
          </div>
        </section>

        <div className="final-divider" />

        <section className="final-section">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={springs.gentle} className="final-label">Fragmentos de nosotros</motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ ...springs.gentle, delay: 0.15 }} className="final-gallery">
            {GALLERY.map((g, i) => (
              <div key={i} className="final-gallery-item" onClick={() => setLightbox(g.src)}>
                <img src={g.src} alt={g.alt} loading="lazy" decoding="async" />
              </div>
            ))}
          </motion.div>
        </section>

        <div className="final-divider" />

        <section className="final-vow">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 0.25, scale: 1 }} viewport={{ once: true }} transition={springs.gentle} className="final-infinity">∞</motion.div>
          <motion.p initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ ...springs.gentle, delay: 0.15 }} className="final-vow-text">
            No te prometo días perfectos.<br />
            Te prometo que cada día imperfecto<br />
            lo elegiré de nuevo contigo.<br />
            No como quien acepta un destino,<br />
            sino como quien reconoce su hogar.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ ...springs.gentle, delay: 0.3 }} className="final-vow-sig">Eternamente, los dos</motion.div>
        </section>

        <footer className="final-footer">
          <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 1 }} className="final-footer-text">Mientras exista luz, existirá esto.</motion.p>
          <div className="flex items-center justify-center gap-3 mt-8">
            <FlowerIcon className="w-4 h-4 text-sunflower/40" />
            <Heart className="w-5 h-5 text-crimson" fill="currentColor" />
            <BatIcon className="w-4 h-4 text-crimson/40" />
          </div>
          {onReset && (
            <motion.button initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.5 }} onClick={onReset} className="mt-10 glass px-6 py-3 rounded-full text-white/60 text-xs tracking-[0.2em] uppercase hover:text-white hover:border-crimson/30 border border-white/10 transition-colors" style={{ fontFamily: 'Cormorant Garamond,serif' }}>
              Volver al inicio <Heart className="w-4 h-4 inline-block ml-1" />
            </motion.button>
          )}
        </footer>
      </div>

      <AnimatePresence>
        {lightbox && (
          <motion.div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#050505]/90" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setLightbox(null)} role="dialog" aria-label="Imagen ampliada">
            <span className="absolute top-7 right-9 text-white/40 text-xs tracking-[0.2em] uppercase cursor-pointer hover:text-crimson transition-colors" onClick={() => setLightbox(null)}>Cerrar</span>
            <motion.img src={lightbox} alt="Imagen ampliada" className="max-w-[85vw] max-h-[85vh] object-contain rounded-sm" initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} transition={springs.gentle} onClick={e => e.stopPropagation()} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
