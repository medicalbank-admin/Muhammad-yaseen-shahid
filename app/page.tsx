import { ArrowUpRight, ArrowRight, Menu, Instagram, Mail } from "lucide-react";

export default function Home() {
  return <main className="editorial-home">
    <div className="ed-topline"><span>THE PERSONAL WEBSITE OF</span><span>POETRY · IDEAS · THE WRITTEN WORD</span><span>PAKISTAN&nbsp; / &nbsp;WORLDWIDE</span></div>
    <header className="ed-nav">
      <a href="/" className="ed-brand"><span className="ed-monogram">YS</span><span>MUHAMMAD YASEEN SHAHID<small>AUTHOR · POET · RESEARCHER</small></span></a>
      <nav><a href="#story">THE AUTHOR</a><a href="/library">WRITING</a><a href="/books">BOOKS</a><a href="/journal">JOURNAL</a></nav>
      <a className="ed-contact-link" href="#contact">LET'S CONNECT <ArrowUpRight size={14}/></a>
      <a className="ed-mobile-menu" href="#explore" aria-label="Explore"><Menu/></a>
    </header>

    <section className="ed-hero" id="explore">
      <div className="ed-hero-copy">
        <div className="ed-overline"><span>01</span><i/> A LIFE OBSERVED THROUGH WORDS</div>
        <h1>Muhammad<br/>Yaseen <em>Shahid.</em></h1>
        <div className="ed-hero-bottom">
          <p>Writing about the things we feel, the questions we carry, and the world we are still learning to understand.</p>
          <a href="/library" className="ed-round-link">EXPLORE<br/>THE WRITING <ArrowUpRight size={19}/></a>
        </div>
        <div className="ed-hero-index"><span>POET</span><span>WRITER</span><span>RESEARCHER</span></div>
      </div>
      <div className="ed-hero-image">
        <div className="ed-image-overlay"/>
        <div className="ed-image-caption"><span>THE ART OF PAYING ATTENTION</span><span>01 / 04</span></div>
        <div className="ed-image-note">WORDS<br/>THAT<br/><i>REMAIN.</i></div>
      </div>
      <div className="ed-hero-side">AN INDEPENDENT LITERARY SPACE&nbsp; — &nbsp;EST. IN WORDS</div>
    </section>

    <section className="ed-manifesto" id="story">
      <div className="ed-section-tag"><span>02</span> A NOTE ON THE WORK</div>
      <div className="ed-manifesto-content"><h2>Some things are too important to be <em>left unsaid.</em></h2><div><p>I am Muhammad Yaseen Shahid. This is a space for my poetry, prose, reflections and ongoing inquiries — a place where language meets lived experience, and where a thought is given the time it deserves.</p><a href="/journal" className="ed-text-link">A LITTLE MORE ABOUT THE AUTHOR <ArrowUpRight size={14}/></a></div></div>
    </section>

    <section className="ed-writing">
      <div className="ed-section-heading"><div><div className="ed-section-tag"><span>03</span> THE LITERARY WORLD</div><h2>Different forms.<br/><em>One inner voice.</em></h2></div><a href="/library" className="ed-text-link">ENTER THE LIBRARY <ArrowUpRight size={14}/></a></div>
      <div className="ed-writing-grid">
        <a href="/library#urdu" className="ed-writing-card ed-urdu"><span className="ed-card-no">01 / اردو</span><div className="ed-urdu-word" lang="ur" dir="rtl">شاعری</div><div className="ed-card-foot"><span>URDU POETRY</span><ArrowUpRight/></div></a>
        <a href="/library" className="ed-writing-card ed-english"><span className="ed-card-no">02 / VERSE</span><h3>Poetry<br/><em>in English.</em></h3><div className="ed-card-foot"><span>ENGLISH POETRY</span><ArrowUpRight/></div></a>
        <a href="/library" className="ed-writing-card ed-prose"><span className="ed-card-no">03 / THOUGHT</span><h3>Essays &<br/><em>reflections.</em></h3><div className="ed-card-foot"><span>PROSE · IDEAS · NOTES</span><ArrowUpRight/></div></a>
      </div>
    </section>

    <section className="ed-quote">
      <div className="ed-quote-mark">“</div><div className="ed-quote-body"><div className="ed-section-tag"><span>04</span> A LINE TO REMEMBER</div><blockquote>When the fish speaks of the crocodile, you must listen and believe.</blockquote><div className="ed-quote-author"><span/> MUHAMMAD YASEEN SHAHID</div></div><div className="ed-quote-number">04</div>
    </section>

    <section className="ed-bookstore">
      <div className="ed-book-copy"><div className="ed-section-tag"><span>05</span> THE BOOKSTORE</div><h2>Words, gathered<br/>between <em>covers.</em></h2><p>Books and editions will find their place here as they are ready to meet their readers.</p><a href="/books" className="ed-dark-button">VISIT THE BOOKSTORE <ArrowRight size={15}/></a></div>
      <div className="ed-book-display"><div className="ed-book-shape"><span>YS.</span><i>THE FIRST EDITIONS<br/>WILL APPEAR HERE</i></div><div className="ed-book-shadow"/></div>
    </section>

    <section className="ed-journal">
      <div><div className="ed-section-tag"><span>06</span> THE JOURNAL</div><h2>An open notebook<br/>for <em>unfinished thoughts.</em></h2></div>
      <div className="ed-journal-right"><p>Observations, questions, essays and notes from the margins of everyday life. A journal for ideas that deserve more than a passing thought.</p><a href="/journal" className="ed-text-link">READ THE JOURNAL <ArrowUpRight size={14}/></a></div>
    </section>

    <footer className="ed-footer" id="contact"><div className="ed-footer-top"><div><div className="ed-section-tag"><span>07</span> CORRESPONDENCE</div><h2>Let's begin<br/><em>a conversation.</em></h2></div><div className="ed-footer-contact"><p>For publishing, literary collaborations, speaking and thoughtful correspondence.</p><a href="mailto:hello@muhammadyaseenshahid.com" className="ed-light-button">WRITE TO ME <Mail size={15}/></a></div></div><div className="ed-footer-bottom"><a href="/" className="ed-footer-brand">YS<span>.</span></a><span>© {new Date().getFullYear()} MUHAMMAD YASEEN SHAHID</span><span>WORDS THAT REMAIN.</span><a href="#">BACK TO TOP ↑</a></div></footer>
  </main>;
}