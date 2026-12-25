export const PHONE = '5491151531530';
export const PHONE_LABEL = '+54 9 11 5153 1530';
export const EMAIL = 'info@pantallasledrtm.com';
export const ADDRESS = 'Tte. General Perón 2915, Florencio Varela, Buenos Aires';
export const SOCIAL = [
  { label: 'Instagram', icon: 'instagram-logo', href: 'https://www.instagram.com/pantallasledrtm/' },
  { label: 'LinkedIn', icon: 'linkedin-logo', href: 'https://www.linkedin.com/in/rtmpantallasled/' },
];

// Texto prellenado corto y contextual. conversion-tracking.js agrega la marca de origen al final al tocar.
export const wa = (text: string) => `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;
