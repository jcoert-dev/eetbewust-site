import React, { useState, useEffect, useRef } from "react";
import { supabase, supabaseReady } from "./supabase";

/* ============================================================
   EETBEWUST — one-page landing
   Palette:  cream #F5F0E8 · blue #5E7E96 · sage #7E9472
             terracotta #C0714F · ink #3A3A38 · soft #8A857E
   Fonts: 'Fraunces' (display) + 'Inter' (body) via index.html
   ============================================================ */

const C = {
  cream: "#F5F0E8",
  creamDeep: "#EFEAE0",
  blue: "#5E7E96",
  blueDeep: "#4A6577",
  sage: "#7E9472",
  terra: "#C0714F",
  terraDeep: "#A85E3E",
  ink: "#3A3A38",
  soft: "#8A857E",
  line: "#E0D8C8",
};

/* ---------- tiny scroll-reveal hook ---------- */
function useReveal() {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) { setShown(true); return; }
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, shown];
}

function Reveal({ children, delay = 0, style = {} }) {
  const [ref, shown] = useReveal();
  return (
    <div
      ref={ref}
      style={{
        opacity: shown ? 1 : 0,
        transform: shown ? "translateY(0)" : "translateY(18px)",
        transition: `opacity .7s ease ${delay}s, transform .7s ease ${delay}s`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/* ---------- signature element: the hunger scale ---------- */
function HungerScale() {
  const [val, setVal] = useState(5);
  const labels = {
    1: "Uitgehongerd", 2: "Erg hongerig", 3: "Honger, tijd om te eten",
    4: "Lichte honger", 5: "Neutraal", 6: "Prettig voldaan",
    7: "Vol, goed punt om te stoppen", 8: "Te vol", 9: "Ongemakkelijk", 10: "Overvol",
  };
  const inZone = val >= 3 && val <= 7;
  return (
    <div style={{
      background: "#fff", borderRadius: 18, padding: "28px 26px 32px",
      boxShadow: "0 18px 50px -28px rgba(74,101,119,.45)", border: `1px solid ${C.line}`,
    }}>
      <div style={{ fontSize: 13, letterSpacing: ".14em", textTransform: "uppercase", color: C.sage, fontWeight: 600, marginBottom: 6 }}>
        Uit het boek
      </div>
      <div style={{ fontFamily: "Fraunces, serif", fontSize: 22, color: C.ink, marginBottom: 18 }}>
        De hongerschaal
      </div>
      <div style={{
        fontSize: 40, fontFamily: "Fraunces, serif", fontWeight: 600,
        color: inZone ? C.sage : C.terra, lineHeight: 1, marginBottom: 4, transition: "color .3s",
      }}>
        {val}
      </div>
      <div style={{ minHeight: 22, color: C.ink, fontSize: 15, marginBottom: 18 }}>{labels[val]}</div>
      <input
        type="range" min="1" max="10" value={val}
        onChange={(e) => setVal(Number(e.target.value))}
        aria-label="Hongerschaal van 1 tot 10"
        style={{ width: "100%", accentColor: inZone ? C.sage : C.terra }}
      />
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: C.soft, marginTop: 8 }}>
        <span>1 · leeg</span><span>10 · overvol</span>
      </div>
      <div style={{
        marginTop: 18, padding: "12px 14px", borderRadius: 10,
        background: inZone ? "rgba(126,148,114,.12)" : "rgba(192,113,79,.12)",
        color: inZone ? C.sage : C.terraDeep, fontSize: 14, transition: "all .3s",
      }}>
        {inZone
          ? "Dit is de zone waarin je wilt eten: beginnen rond 3, stoppen rond 7."
          : "Buiten de zone. Bewust eten helpt je tussen 3 en 7 te blijven."}
      </div>
    </div>
  );
}

/* ---------- reusable form ---------- */
function SignupForm({ id, cta, done, type, placeholder = "Je e-mailadres", accent = C.terra }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState("idle"); // idle | busy | ok | err | dup
  const submit = async () => {
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!ok) { setState("err"); return; }
    if (!supabaseReady || !supabase) { setState("noconn"); return; }
    setState("busy");
    const { error } = await supabase
      .from("signups")
      .insert({ email: email.trim().toLowerCase(), type, source: "landing" });
    if (error) {
      // 23505 = unique violation → al ingeschreven op deze lijst
      if (error.code === "23505") { setState("dup"); return; }
      setState("err");
      return;
    }
    setState("ok");
  };
  if (state === "ok" || state === "dup") {
    return (
      <div role="status" style={{
        background: "rgba(126,148,114,.14)", border: `1px solid ${C.sage}`,
        borderRadius: 12, padding: "16px 18px", color: C.ink, fontSize: 15,
      }}>
        {state === "dup" ? "Je bent al ingeschreven met dit e-mailadres. Tot snel!" : done}
      </div>
    );
  }
  return (
    <div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <input
          id={id} type="email" value={email} placeholder={placeholder}
          onChange={(e) => { setEmail(e.target.value); if (state === "err") setState("idle"); }}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          aria-label={placeholder}
          style={{
            flex: "1 1 220px", minWidth: 0, padding: "14px 16px", fontSize: 15,
            border: `1px solid ${state === "err" ? C.terra : C.line}`, borderRadius: 11,
            background: "#fff", color: C.ink, outline: "none", fontFamily: "Inter, sans-serif",
          }}
        />
        <button
          onClick={submit}
          disabled={state === "busy"}
          style={{
            padding: "14px 22px", fontSize: 15, fontWeight: 600, border: "none",
            borderRadius: 11, background: accent, color: "#fff",
            cursor: state === "busy" ? "wait" : "pointer",
            opacity: state === "busy" ? 0.75 : 1,
            fontFamily: "Inter, sans-serif", transition: "transform .15s, background .2s",
            whiteSpace: "nowrap",
          }}
          onMouseDown={(e) => (e.currentTarget.style.transform = "scale(.97)")}
          onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
          onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
        >
          {state === "busy" ? "Bezig..." : cta}
        </button>
      </div>
      {state === "err" && (
        <div style={{ color: C.terraDeep, fontSize: 13, marginTop: 8 }}>
          Vul een geldig e-mailadres in om verder te gaan.
        </div>
      )}
      {state === "noconn" && (
        <div style={{ color: C.terraDeep, fontSize: 13, marginTop: 8 }}>
          Inschrijven lukt nu even niet. Probeer het later opnieuw.
        </div>
      )}
    </div>
  );
}

/* ---------- section wrapper ---------- */
function Section({ id, children, bg = "transparent", pad = "96px 0" }) {
  return (
    <section id={id} style={{ background: bg, padding: pad }}>
      <div style={{ maxWidth: 1080, margin: "0 auto", padding: "0 24px" }}>{children}</div>
    </section>
  );
}

const Eyebrow = ({ children, color = C.sage }) => (
  <div style={{ fontSize: 13, letterSpacing: ".16em", textTransform: "uppercase", color, fontWeight: 600, marginBottom: 14 }}>
    {children}
  </div>
);

const H2 = ({ children, style = {} }) => (
  <h2 style={{ fontFamily: "Fraunces, serif", fontWeight: 600, fontSize: "clamp(28px,4vw,42px)", color: C.ink, lineHeight: 1.12, margin: "0 0 18px", ...style }}>
    {children}
  </h2>
);

const Lead = ({ children, style = {} }) => (
  <p style={{ fontSize: 18, lineHeight: 1.65, color: C.ink, margin: "0 0 16px", ...style }}>{children}</p>
);

/* ============================================================ */
export default function App() {
  const [navSolid, setNavSolid] = useState(false);
  useEffect(() => {
    const onScroll = () => setNavSolid(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  const principles = [
    ["Honger vs. trek", "Leer het verschil voelen tussen wat je lichaam vraagt en wat je hoofd wil."],
    ["Eten zonder afleiding", "De 80%-regel: stop bij prettig vol, niet bij leeg bord."],
    ["Emotie-eten herkennen", "Niet bestraffen, maar zien. In de herkenning zit de keuze."],
    ["Verzadiging boven tellen", "Eiwit en vezels houden je vol, zonder één calorie te tellen."],
    ["Bewust, niet perfect", "Kies bewust, blijf mild, ga door. Dat is de hele methode."],
  ];

  const sporen = [
    ["A", "Rust", "Voor wie weinig sport en vooral grip, rust en minder ongemerkt snacken wil.", C.blue],
    ["B", "Beweging", "Voor wie regelmatig actief is en het eten wil laten meebewegen: energie en herstel.", C.sage],
    ["C", "Verfijning", "Voor wie serieus traint en de puntjes op de i wil, zonder dat het doorslaat.", C.terra],
  ];

  const faq = [
    ["Is dit weer een dieet?", "Nee. Geen verbodslijsten, geen calorieën, geen streng schema. Je leert bewust kiezen en dat vol te houden omdat het bij je past."],
    ["Moet ik calorieën tellen?", "Nooit. We werken met de handmethode: porties inschatten met je eigen hand. Houvast zonder gedoe."],
    ["Voor wie is het bedoeld?", "Voor iedereen die klaar is met jojo-diëten. Er zijn drie sporen, van rustig tot fanatiek sportief, dus het past zich aan jouw leven aan."],
    ["Wat is het verschil tussen het boek en het programma?", "Het boek leert je de methode en jouw spoor. Het programma (binnenkort) kijkt dag voor dag met je mee, op basis van wat jij eet en voelt."],
    ["Is dit medisch advies?", "Nee, het is algemene voorlichting over bewust eten. Bij een aandoening, twijfel of een verstoorde relatie met eten: overleg met je huisarts of een diëtist."],
  ];

  return (
    <div style={{ background: C.cream, color: C.ink, fontFamily: "Inter, sans-serif", overflowX: "hidden" }}>
      {/* NAV */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 50,
        background: navSolid ? "rgba(245,240,232,.92)" : "transparent",
        backdropFilter: navSolid ? "blur(8px)" : "none",
        borderBottom: navSolid ? `1px solid ${C.line}` : "1px solid transparent",
        transition: "all .3s",
      }}>
        <div style={{ maxWidth: 1080, margin: "0 auto", padding: "14px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <button onClick={() => scrollTo("top")} style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "Fraunces, serif", fontSize: 20, fontWeight: 600, letterSpacing: ".04em", color: C.blue }}>
            eetbewust
          </button>
          <div style={{ display: "flex", gap: 26, alignItems: "center" }}>
            {[["methode", "Methode"], ["sporen", "Sporen"], ["boek", "Het boek"], ["faq", "FAQ"]].map(([id, l]) => (
              <button key={id} onClick={() => scrollTo(id)} className="navlink"
                style={{ background: "none", border: "none", cursor: "pointer", color: C.ink, fontSize: 15, fontFamily: "Inter, sans-serif" }}>
                {l}
              </button>
            ))}
            <button onClick={() => scrollTo("gratis")}
              style={{ background: C.terra, color: "#fff", border: "none", borderRadius: 9, padding: "9px 16px", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
              Gratis ebook
            </button>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <div id="top" style={{ paddingTop: 120 }}>
        <Section pad="40px 0 90px">
          <div style={{ display: "grid", gridTemplateColumns: "1.15fr .85fr", gap: 56, alignItems: "center" }} className="hero-grid">
            <div>
              <Eyebrow>Bewust eten, geen dieet</Eyebrow>
              <h1 style={{ fontFamily: "Fraunces, serif", fontWeight: 600, fontSize: "clamp(36px,5.4vw,62px)", lineHeight: 1.05, margin: "0 0 22px", color: C.ink }}>
                Stop met de jojo.<br />
                <span style={{ color: C.blue }}>Begin met </span>
                <span style={{ color: C.terra, fontStyle: "italic" }}>bewust eten.</span>
              </h1>
              <p style={{ fontSize: 20, lineHeight: 1.6, color: C.ink, maxWidth: 480, margin: "0 0 30px" }}>
                Geen regels, geen calorieën, geen schuldgevoel. Een rustige manier van eten die je niet hoeft vol te houden, omdat hij gewoon bij je gaat horen.
              </p>
              <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 18 }}>
                <button onClick={() => scrollTo("gratis")}
                  style={{ background: C.terra, color: "#fff", border: "none", borderRadius: 12, padding: "15px 26px", fontSize: 16, fontWeight: 600, cursor: "pointer", boxShadow: "0 14px 30px -14px rgba(192,113,79,.7)" }}>
                  Download het gratis ebook
                </button>
                <button onClick={() => scrollTo("boek")}
                  style={{ background: "transparent", color: C.blue, border: `1.5px solid ${C.blue}`, borderRadius: 12, padding: "15px 26px", fontSize: 16, fontWeight: 600, cursor: "pointer" }}>
                  Bekijk het volledige boek
                </button>
              </div>
              <div style={{ fontSize: 14, color: C.soft }}>Al 5 principes in 15 minuten gelezen · direct in je inbox</div>
            </div>
            <Reveal delay={0.15}><HungerScale /></Reveal>
          </div>
        </Section>
      </div>

      {/* PROBLEEM / JOJO */}
      <Section id="probleem" bg={C.creamDeep}>
        <div style={{ maxWidth: 760 }}>
          <Reveal>
            <Eyebrow color={C.terra}>Herkenbaar?</Eyebrow>
            <H2>Diëten werken. Tot ze stoppen met werken.</H2>
            <Lead>
              Je bent gedisciplineerd genoeg om elk dieet te halen. En toch komen de kilo's er telkens weer bij. Niet omdat je te weinig wilskracht hebt, maar omdat een regel die van buiten komt constant energie kost om vol te houden.
            </Lead>
            <Lead style={{ marginBottom: 0 }}>
              Het probleem zat nooit in je discipline. Het zat in het enige waar je níét bewust mee bezig was: je dagelijkse eten, op de automatische piloot. En laat dat nou net de brandstof zijn die alles bepaalt, hoe je je voelt, je energie, je gewicht.
            </Lead>
          </Reveal>
        </div>
      </Section>

      {/* METHODE / 5 principes */}
      <Section id="methode">
        <Reveal>
          <div style={{ textAlign: "center", maxWidth: 640, margin: "0 auto 50px" }}>
            <Eyebrow>De methode</Eyebrow>
            <H2>Vijf principes. Eén manier van kijken.</H2>
            <Lead style={{ color: C.soft }}>
              Geen schema om te volgen, maar vaardigheden die je vandaag al gebruikt en die blijven hangen.
            </Lead>
          </div>
        </Reveal>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 20 }}>
          {principles.map(([t, d], i) => (
            <Reveal key={t} delay={i * 0.06}>
              <div style={{ background: "#fff", border: `1px solid ${C.line}`, borderRadius: 16, padding: "26px 24px", height: "100%" }}>
                <div style={{ fontFamily: "Fraunces, serif", fontSize: 30, color: C.creamDeep, fontWeight: 600, marginBottom: 6, WebkitTextStroke: `1px ${C.sage}` }}>
                  0{i + 1}
                </div>
                <div style={{ fontFamily: "Fraunces, serif", fontSize: 20, color: C.ink, marginBottom: 8 }}>{t}</div>
                <p style={{ fontSize: 15, lineHeight: 1.6, color: C.soft, margin: 0 }}>{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* SPOREN */}
      <Section id="sporen" bg={C.creamDeep}>
        <Reveal>
          <div style={{ textAlign: "center", maxWidth: 640, margin: "0 auto 50px" }}>
            <Eyebrow color={C.terra}>Kies jouw spoor</Eyebrow>
            <H2>Eén methode die zich aan jóuw leven aanpast</H2>
            <Lead style={{ color: C.soft }}>
              Bewust eten ziet er anders uit als je rustig aan doet dan als je vier keer per week traint. Daarom drie sporen.
            </Lead>
          </div>
        </Reveal>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 20 }}>
          {sporen.map(([letter, title, desc, col], i) => (
            <Reveal key={letter} delay={i * 0.08}>
              <div style={{ background: "#fff", borderRadius: 16, padding: "30px 26px", border: `1px solid ${C.line}`, borderTop: `4px solid ${col}`, height: "100%" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
                  <div style={{ width: 46, height: 46, borderRadius: "50%", background: col, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Fraunces, serif", fontSize: 22, fontWeight: 600 }}>
                    {letter}
                  </div>
                  <div style={{ fontFamily: "Fraunces, serif", fontSize: 22, color: C.ink }}>{title}</div>
                </div>
                <p style={{ fontSize: 15.5, lineHeight: 1.6, color: C.ink, margin: 0 }}>{desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* OVER JOU */}
      <Section id="over">
        <div style={{ display: "grid", gridTemplateColumns: ".9fr 1.1fr", gap: 50, alignItems: "center" }} className="hero-grid">
          <Reveal>
            <div style={{
              background: `linear-gradient(150deg, ${C.blue}, ${C.blueDeep})`,
              borderRadius: 20, padding: "48px 40px", color: "#fff",
              minHeight: 260, display: "flex", flexDirection: "column", justifyContent: "center",
            }}>
              <div style={{ fontFamily: "Fraunces, serif", fontSize: 26, lineHeight: 1.35, fontStyle: "italic" }}>
                "Ik heb jarenlang als een jojo geleefd. Tot ik stopte met regels en begon met aandacht."
              </div>
              <div style={{ marginTop: 22, fontSize: 15, opacity: .85 }}>— de oprichter van eetbewust</div>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <Eyebrow>Waarom eetbewust bestaat</Eyebrow>
            <H2>Geschreven door iemand die de jojo zelf kent</H2>
            <Lead>
              Streng diëten lukte altijd. Volhouden niet. Bewegen was nooit het probleem, het eten wel, want dat ging jarenlang op de automatische piloot.
            </Lead>
            <Lead style={{ marginBottom: 0 }}>
              Eetbewust is de manier van kijken die daar een einde aan maakte. Geen nieuw dieet, maar een rustigere relatie met eten, opgeschreven zodat jij niet dezelfde jaren hoeft te verliezen.
            </Lead>
          </Reveal>
        </div>
      </Section>

      {/* GRATIS EBOOK OPTIN */}
      <Section id="gratis" bg={C.creamDeep}>
        <Reveal>
          <div style={{ background: "#fff", borderRadius: 22, padding: "clamp(32px,5vw,56px)", border: `1px solid ${C.line}`, boxShadow: "0 30px 70px -40px rgba(74,101,119,.4)", maxWidth: 780, margin: "0 auto" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 40, alignItems: "center" }} className="hero-grid">
              <div>
                <Eyebrow color={C.terra}>Gratis</Eyebrow>
                <H2 style={{ fontSize: "clamp(24px,3vw,32px)" }}>De Eetbewust-methode in 5 principes</H2>
                <p style={{ fontSize: 16, lineHeight: 1.6, color: C.soft, margin: 0 }}>
                  Een helder boekje van 15 minuten, plus de zelftest die je jouw eet-type laat ontdekken. Direct in je inbox.
                </p>
              </div>
              <div>
                <SignupForm
                  id="free-email"
                  type="gratis-ebook"
                  cta="Stuur mij het ebook"
                  placeholder="Je e-mailadres"
                  done="Gelukt! Je staat ingeschreven. Je ontvangt het ebook per e-mail."
                />
                <div style={{ fontSize: 13, color: C.soft, marginTop: 12 }}>
                  Geen spam. Uitschrijven kan altijd.
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </Section>

      {/* BETAALD BOEK */}
      <Section id="boek">
        <div style={{ display: "grid", gridTemplateColumns: "1.1fr .9fr", gap: 50, alignItems: "center" }} className="hero-grid">
          <Reveal>
            <Eyebrow>Het volledige boek</Eyebrow>
            <H2>Bewust eten op jouw manier</H2>
            <Lead>
              De complete methode, uitgewerkt met een eigen spoor voor Type A, B en C. Inclusief de handmethode voor porties, voorbeelddagen, boodschappenlijsten en een rustige opbouw in vier weken.
            </Lead>
            <ul style={{ listStyle: "none", padding: 0, margin: "0 0 28px" }}>
              {["De kern: honger lezen, bouwstenen, gewoontes die blijven",
                "Jouw spoor met voorbeelddagen en boodschappenlijst",
                "Porties inschatten zonder ooit te tellen",
                "Een 4-wekenplan om het je eigen te maken"].map((t) => (
                <li key={t} style={{ display: "flex", gap: 12, alignItems: "flex-start", marginBottom: 12, fontSize: 16, color: C.ink }}>
                  <span style={{ color: C.sage, fontWeight: 700, marginTop: 1 }}>✓</span>{t}
                </li>
              ))}
            </ul>
            <button onClick={() => scrollTo("gratis")}
              style={{ background: C.terra, color: "#fff", border: "none", borderRadius: 12, padding: "15px 28px", fontSize: 16, fontWeight: 600, cursor: "pointer", boxShadow: "0 14px 30px -14px rgba(192,113,79,.7)" }}>
              Ik wil het volledige boek
            </button>
            <div style={{ fontSize: 14, color: C.soft, marginTop: 12 }}>
              Begin gratis met de 5 principes, upgrade wanneer je klaar bent.
            </div>
          </Reveal>
          <Reveal delay={0.12}>
            {/* book mockup */}
            <div style={{ display: "flex", justifyContent: "center" }}>
              <div style={{
                width: 250, height: 340, borderRadius: "6px 12px 12px 6px",
                background: `linear-gradient(150deg, ${C.cream}, #fff)`,
                border: `1px solid ${C.line}`, borderLeft: `8px solid ${C.blue}`,
                boxShadow: "0 40px 80px -30px rgba(74,101,119,.5)",
                padding: "40px 28px", display: "flex", flexDirection: "column",
                transform: "rotate(-2deg)",
              }}>
                <div style={{ fontSize: 12, letterSpacing: ".2em", color: C.blue, fontWeight: 700, marginBottom: 18 }}>EETBEWUST</div>
                <div style={{ width: 40, height: 3, background: C.terra, marginBottom: 20 }} />
                <div style={{ fontFamily: "Fraunces, serif", fontSize: 24, fontStyle: "italic", color: C.ink, lineHeight: 1.25 }}>
                  Bewust eten op jouw manier
                </div>
                <div style={{ marginTop: "auto", fontSize: 12, color: C.soft }}>Rust · Beweging · Verfijning</div>
              </div>
            </div>
          </Reveal>
        </div>
      </Section>

      {/* PROGRAMMA WACHTLIJST */}
      <Section id="programma" bg={C.blue} pad="90px 0">
        <Reveal>
          <div style={{ maxWidth: 720, margin: "0 auto", textAlign: "center", color: "#fff" }}>
            <div style={{ fontSize: 13, letterSpacing: ".16em", textTransform: "uppercase", color: "rgba(255,255,255,.75)", fontWeight: 600, marginBottom: 14 }}>
              Binnenkort
            </div>
            <h2 style={{ fontFamily: "Fraunces, serif", fontWeight: 600, fontSize: "clamp(28px,4vw,40px)", lineHeight: 1.15, margin: "0 0 18px" }}>
              Het Eetbewust-programma
            </h2>
            <p style={{ fontSize: 18, lineHeight: 1.6, color: "rgba(255,255,255,.9)", margin: "0 0 30px" }}>
              De methode uit het boek, maar dan als jouw persoonlijke coach die dag voor dag meekijkt, op basis van wat jíj eet en voelt. Meld je aan voor de wachtlijst en hoor het als eerste, met introductie-aanbod.
            </p>
            <div style={{ maxWidth: 460, margin: "0 auto" }}>
              <SignupForm
                id="wait-email"
                type="wachtlijst"
                cta="Zet mij op de wachtlijst"
                placeholder="Je e-mailadres"
                accent={C.terra}
                done="Je staat op de wachtlijst! Je hoort als eerste wanneer het programma live gaat."
              />
            </div>
          </div>
        </Reveal>
      </Section>

      {/* FAQ */}
      <Section id="faq">
        <Reveal>
          <div style={{ textAlign: "center", maxWidth: 600, margin: "0 auto 44px" }}>
            <Eyebrow>Vragen</Eyebrow>
            <H2>Goed om te weten</H2>
          </div>
        </Reveal>
        <div style={{ maxWidth: 760, margin: "0 auto" }}>
          {faq.map(([q, a], i) => <FaqItem key={i} q={q} a={a} />)}
        </div>
      </Section>

      {/* FOOTER */}
      <footer style={{ background: C.ink, color: "rgba(255,255,255,.72)", padding: "56px 0 40px" }}>
        <div style={{ maxWidth: 1080, margin: "0 auto", padding: "0 24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 24, marginBottom: 36 }}>
            <div style={{ maxWidth: 340 }}>
              <div style={{ fontFamily: "Fraunces, serif", fontSize: 22, color: "#fff", marginBottom: 10 }}>eetbewust</div>
              <p style={{ fontSize: 14, lineHeight: 1.6, margin: 0 }}>
                Bewust eten zonder dieet. Een rustigere relatie met eten, in jouw tempo.
              </p>
            </div>
            <div style={{ display: "flex", gap: 46, flexWrap: "wrap" }}>
              <div>
                <div style={{ fontSize: 13, textTransform: "uppercase", letterSpacing: ".12em", color: "rgba(255,255,255,.5)", marginBottom: 12 }}>Ontdek</div>
                {[["methode", "Methode"], ["sporen", "Sporen"], ["boek", "Het boek"], ["programma", "Programma"]].map(([id, l]) => (
                  <button key={id} onClick={() => scrollTo(id)} style={{ display: "block", background: "none", border: "none", color: "rgba(255,255,255,.72)", cursor: "pointer", fontSize: 14, padding: "5px 0", fontFamily: "Inter, sans-serif" }}>{l}</button>
                ))}
              </div>
            </div>
          </div>
          <div style={{ borderTop: "1px solid rgba(255,255,255,.15)", paddingTop: 22, fontSize: 12.5, lineHeight: 1.7, color: "rgba(255,255,255,.55)" }}>
            <p style={{ margin: "0 0 8px" }}>
              <strong style={{ color: "rgba(255,255,255,.75)" }}>Belangrijke noot:</strong> eetbewust biedt algemene voorlichting over bewust eten en een gezonde leefstijl. Dit is geen medisch, diëtistisch of therapeutisch advies. Bij een aandoening, twijfel, zwangerschap of een verstoorde relatie met eten: overleg met je huisarts of een erkende diëtist.
            </p>
            <p style={{ margin: 0 }}>© {new Date().getFullYear()} eetbewust.nl · Alle rechten voorbehouden</p>
          </div>
        </div>
      </footer>

      {/* global responsive + a11y */}
      <style>{`
        * { box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        body { margin: 0; }
        .navlink:hover { color: ${C.terra} !important; }
        button:focus-visible, input:focus-visible, a:focus-visible {
          outline: 2px solid ${C.terra}; outline-offset: 2px;
        }
        @media (max-width: 820px) {
          .hero-grid { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 640px) {
          nav .navlink { display: none; }
        }
        @media (prefers-reduced-motion: reduce) {
          html { scroll-behavior: auto; }
        }
      `}</style>
    </div>
  );
}

function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ borderBottom: `1px solid ${C.line}` }}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        style={{
          width: "100%", textAlign: "left", background: "none", border: "none",
          cursor: "pointer", padding: "22px 0", display: "flex", justifyContent: "space-between",
          alignItems: "center", gap: 20, fontFamily: "Inter, sans-serif",
        }}
      >
        <span style={{ fontSize: 18, fontWeight: 600, color: C.ink }}>{q}</span>
        <span style={{ fontSize: 24, color: C.terra, transform: open ? "rotate(45deg)" : "none", transition: "transform .25s", lineHeight: 1 }}>+</span>
      </button>
      <div style={{ maxHeight: open ? 220 : 0, overflow: "hidden", transition: "max-height .3s ease" }}>
        <p style={{ fontSize: 16, lineHeight: 1.65, color: C.soft, margin: "0 0 22px" }}>{a}</p>
      </div>
    </div>
  );
}
