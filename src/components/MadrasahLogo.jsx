import React from 'react';

export default function MadrasahLogo({ className = 'w-10 h-10', idSuffix = 'main' }) {
  return (
    <svg viewBox="0 0 200 200" className={className} xmlns="http://www.w3.org/2000/svg">
      <circle cx="100" cy="100" r="95" fill="#FFFFFF" stroke="#007A33" strokeWidth="5" />
      <circle cx="100" cy="100" r="87" fill="none" stroke="#007A33" strokeWidth="2.5" />
      <circle cx="100" cy="100" r="62" fill="none" stroke="#007A33" strokeWidth="2.5" />
      <defs>
        <path id={`topArc-${idSuffix}`} d="M 24,100 A 76,76 0 1,1 176,100" />
        <path id={`botArc-${idSuffix}`} d="M 20,103 A 80,80 0 0,0 180,103" />
      </defs>
      <text
        fill="#007A33"
        fontSize="14.2"
        fontWeight="800"
        fontFamily="Plus Jakarta Sans, sans-serif"
        letterSpacing="0.8"
      >
        <textPath href={`#topArc-${idSuffix}`} startOffset="50%" textAnchor="middle">
          YAYASAN DARUL IRFAN
        </textPath>
      </text>
      <text
        fill="#007A33"
        fontSize="13.2"
        fontWeight="800"
        fontFamily="Plus Jakarta Sans, sans-serif"
        letterSpacing="0.6"
      >
        <textPath href={`#botArc-${idSuffix}`} startOffset="50%" textAnchor="middle">
          MADRASAH TSANAWIYAH
        </textPath>
      </text>
      <polygon
        points="18,95 20,101 26,101 21,105 23,111 18,107 13,111 15,105 10,101 16,101"
        fill="#007A33"
      />
      <polygon
        points="182,95 184,101 190,101 185,105 187,111 182,107 177,111 179,105 174,101 180,101"
        fill="#007A33"
      />
      <path d="M 73,72 Q 100,52 127,72" fill="none" stroke="#007A33" strokeWidth="3.5" />
      <line x1="100" y1="62" x2="100" y2="51" stroke="#007A33" strokeWidth="3" />
      <path d="M 97,44 A 6,6 0 1,1 97,53 A 4.5,4.5 0 1,0 97,44 Z" fill="#007A33" />
      <rect x="54" y="72" width="92" height="30" fill="none" stroke="#007A33" strokeWidth="3.5" />
      <path d="M 65,102 L 65,87 A 6,6 0 0,1 77,87 L 77,102" fill="none" stroke="#007A33" strokeWidth="3" />
      <path d="M 123,102 L 123,87 A 6,6 0 0,1 135,87 L 135,102" fill="none" stroke="#007A33" strokeWidth="3" />
      <path
        d="M 91,82 Q 95.5,79 100,82 Q 104.5,79 109,82 L 109,95 Q 104.5,92 100,95 Q 95.5,92 91,95 Z"
        fill="none"
        stroke="#007A33"
        strokeWidth="2.5"
      />
      <line x1="100" y1="82" x2="100" y2="95" stroke="#007A33" strokeWidth="2" />
      <line x1="103" y1="86" x2="117" y2="80" stroke="#007A33" strokeWidth="2.8" strokeLinecap="round" />
      <text
        x="100"
        y="132"
        fill="#007A33"
        fontSize="16"
        fontWeight="700"
        fontFamily="Amiri, serif"
        textAnchor="middle"
      >
        مؤسسة دار العرفان
      </text>
    </svg>
  );
}
