export default function Footer() {
  return (
    <footer style={{ background: '#0e0e0e', borderTop: '1px solid rgba(255,255,255,0.04)' }}
      className="w-full py-16 px-12 flex flex-col items-center gap-8">
      <div className="text-xl font-black uppercase tracking-widest"
        style={{ fontFamily: 'Epilogue, sans-serif', color: '#ffb599' }}>
        Scarface
      </div>
      <div className="flex flex-wrap justify-center gap-8 md:gap-14">
        {['Terms of Service', 'Privacy Policy', 'Contact', 'Press Kit'].map(link => (
          <a key={link} href="#"
            className="text-[10px] uppercase tracking-widest transition-colors"
            style={{ fontFamily: 'Space Grotesk, monospace', color: '#4a4a4a' }}
            onMouseOver={e => e.target.style.color = '#ffb599'}
            onMouseOut={e => e.target.style.color = '#4a4a4a'}>
            {link}
          </a>
        ))}
      </div>
      <p className="text-[10px] uppercase tracking-[0.3em] text-center"
        style={{ fontFamily: 'Space Grotesk, monospace', color: '#4a4a4a' }}>
        © 2024 Scarface Digital Auteur. All Rights Reserved.
      </p>
    </footer>
  );
}
