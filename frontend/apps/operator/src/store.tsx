import { dispatch } from "./Screen";
import { renderModal } from "./Screen";
// Lucide icons, ISC license in assets/Lucide-LICENSE.txt
export const SYMBOLS: Record<string, React.ReactNode> = {
  house: (
    <>
      <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"></path>
      <path
        d={
          "M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"
        }
      ></path>
    </>
  ),
  "panels-top-left": (
    <>
      <rect width={18} height={18} x="3" y="3" rx="2"></rect>
      <path d="M3 9h18"></path>
      <path d="M9 21V9"></path>
    </>
  ),
  inbox: (
    <>
      <polyline points="22 12 16 12 14 15 10 15 8 12 2 12"></polyline>
      <path
        d={
          "M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"
        }
      ></path>
    </>
  ),
  "messages-square": (
    <>
      <path d="M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z"></path>
      <path d="M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1"></path>
    </>
  ),
  "badge-check": (
    <>
      <path
        d={
          "M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"
        }
      ></path>
      <path d="m9 12 2 2 4-4"></path>
    </>
  ),
  megaphone: (
    <>
      <path d="m3 11 18-5v12L3 14v-3z"></path>
      <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"></path>
    </>
  ),
  "book-open": (
    <>
      <path d="M12 7v14"></path>
      <path
        d={
          "M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"
        }
      ></path>
    </>
  ),
  images: (
    <>
      <path d="M18 22H4a2 2 0 0 1-2-2V6"></path>
      <path d="m22 13-1.296-1.296a2.41 2.41 0 0 0-3.408 0L11 18"></path>
      <circle cx="12" cy="8" r="2"></circle>
      <rect width={16} height={16} x="6" y="2" rx="2"></rect>
    </>
  ),
  users: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
      <circle cx="9" cy="7" r="4"></circle>
      <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
      <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
    </>
  ),
  "scan-line": (
    <>
      <path d="M3 7V5a2 2 0 0 1 2-2h2"></path>
      <path d="M17 3h2a2 2 0 0 1 2 2v2"></path>
      <path d="M21 17v2a2 2 0 0 1-2 2h-2"></path>
      <path d="M7 21H5a2 2 0 0 1-2-2v-2"></path>
      <path d="M7 12h10"></path>
    </>
  ),
  "chart-no-axes-combined": (
    <>
      <path d="M12 16v5"></path>
      <path d="M16 14v7"></path>
      <path d="M20 10v11"></path>
      <path
        d={
          "m22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15"
        }
      ></path>
      <path d="M4 18v3"></path>
      <path d="M8 14v7"></path>
    </>
  ),
  "notebook-text": (
    <>
      <path d="M2 6h4"></path>
      <path d="M2 10h4"></path>
      <path d="M2 14h4"></path>
      <path d="M2 18h4"></path>
      <rect width={16} height={20} x="4" y="2" rx="2"></rect>
      <path d="M9.5 8h5"></path>
      <path d="M9.5 12H16"></path>
      <path d="M9.5 16H14"></path>
    </>
  ),
  settings: (
    <>
      <path
        d={
          "M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"
        }
      ></path>
      <circle cx="12" cy="12" r="3"></circle>
    </>
  ),
  "sliders-horizontal": (
    <>
      <line x1="21" x2="14" y1="4" y2="4"></line>
      <line x1="10" x2="3" y1="4" y2="4"></line>
      <line x1="21" x2="12" y1="12" y2="12"></line>
      <line x1="8" x2="3" y1="12" y2="12"></line>
      <line x1="21" x2="16" y1="20" y2="20"></line>
      <line x1="12" x2="3" y1="20" y2="20"></line>
      <line x1="14" x2="14" y1="2" y2="6"></line>
      <line x1="8" x2="8" y1="10" y2="14"></line>
      <line x1="16" x2="16" y1="18" y2="22"></line>
    </>
  ),
  activity: (
    <path
      d={
        "M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"
      }
    ></path>
  ),
  "building-2": (
    <>
      <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"></path>
      <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"></path>
      <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"></path>
      <path d="M10 6h4"></path>
      <path d="M10 10h4"></path>
      <path d="M10 14h4"></path>
      <path d="M10 18h4"></path>
    </>
  ),
  sparkles: (
    <>
      <path
        d={
          "M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"
        }
      ></path>
      <path d="M20 3v4"></path>
      <path d="M22 5h-4"></path>
      <path d="M4 17v2"></path>
      <path d="M5 18H3"></path>
    </>
  ),
  bell: (
    <>
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"></path>
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"></path>
    </>
  ),
  "chevron-down": <path d="m6 9 6 6 6-6"></path>,
  "chevron-right": <path d="m9 18 6-6-6-6"></path>,
  "chevron-left": <path d="m15 18-6-6 6-6"></path>,
  "chevrons-up-down": (
    <>
      <path d="m7 15 5 5 5-5"></path>
      <path d="m7 9 5-5 5 5"></path>
    </>
  ),
  "arrow-up-right": (
    <>
      <path d="M7 7h10v10"></path>
      <path d="M7 17 17 7"></path>
    </>
  ),
  "arrow-right": (
    <>
      <path d="M5 12h14"></path>
      <path d="m12 5 7 7-7 7"></path>
    </>
  ),
  "arrow-left": (
    <>
      <path d="m12 19-7-7 7-7"></path>
      <path d="M19 12H5"></path>
    </>
  ),
  "arrow-up": (
    <>
      <path d="m5 12 7-7 7 7"></path>
      <path d="M12 19V5"></path>
    </>
  ),
  "arrow-down": (
    <>
      <path d="M12 5v14"></path>
      <path d="m19 12-7 7-7-7"></path>
    </>
  ),
  plus: (
    <>
      <path d="M5 12h14"></path>
      <path d="M12 5v14"></path>
    </>
  ),
  menu: (
    <>
      <line x1="4" x2="20" y1="12" y2="12"></line>
      <line x1="4" x2="20" y1="6" y2="6"></line>
      <line x1="4" x2="20" y1="18" y2="18"></line>
    </>
  ),
  x: (
    <>
      <path d="M18 6 6 18"></path>
      <path d="m6 6 12 12"></path>
    </>
  ),
  check: <path d="M20 6 9 17l-5-5"></path>,
  "circle-check": (
    <>
      <circle cx="12" cy="12" r="10"></circle>
      <path d="m9 12 2 2 4-4"></path>
    </>
  ),
  "circle-alert": (
    <>
      <circle cx="12" cy="12" r="10"></circle>
      <line x1="12" x2="12" y1="8" y2="12"></line>
      <line x1="12" x2="12.01" y1="16" y2="16"></line>
    </>
  ),
  "clock-3": (
    <>
      <circle cx="12" cy="12" r="10"></circle>
      <polyline points="12 6 12 12 16.5 12"></polyline>
    </>
  ),
  "calendar-days": (
    <>
      <path d="M8 2v4"></path>
      <path d="M16 2v4"></path>
      <rect width={18} height={18} x="3" y="4" rx="2"></rect>
      <path d="M3 10h18"></path>
      <path d="M8 14h.01"></path>
      <path d="M12 14h.01"></path>
      <path d="M16 14h.01"></path>
      <path d="M8 18h.01"></path>
      <path d="M12 18h.01"></path>
      <path d="M16 18h.01"></path>
    </>
  ),
  instagram: (
    <>
      <rect width={20} height={20} x="2" y="2" rx="5" ry="5"></rect>
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"></line>
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4"></circle>
      <path d="M12 2v2"></path>
      <path d="M12 20v2"></path>
      <path d="m4.93 4.93 1.41 1.41"></path>
      <path d="m17.66 17.66 1.41 1.41"></path>
      <path d="M2 12h2"></path>
      <path d="M20 12h2"></path>
      <path d="m6.34 17.66-1.41 1.41"></path>
      <path d="m19.07 4.93-1.41 1.41"></path>
    </>
  ),
  moon: <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path>,
  "circle-help": (
    <>
      <circle cx="12" cy="12" r="10"></circle>
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
      <path d="M12 17h.01"></path>
    </>
  ),
  layers: (
    <>
      <path
        d={
          "m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"
        }
      ></path>
      <path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"></path>
      <path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"></path>
    </>
  ),
  leaf: (
    <>
      <path
        d={
          "M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"
        }
      ></path>
      <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"></path>
    </>
  ),
  "panel-left-close": (
    <>
      <rect width={18} height={18} x="3" y="3" rx="2"></rect>
      <path d="M9 3v18"></path>
      <path d="m16 15-3-3 3-3"></path>
    </>
  ),
  "list-checks": (
    <>
      <path d="m3 17 2 2 4-4"></path>
      <path d="m3 7 2 2 4-4"></path>
      <path d="M13 6h8"></path>
      <path d="M13 12h8"></path>
      <path d="M13 18h8"></path>
    </>
  ),
  "life-buoy": (
    <>
      <circle cx="12" cy="12" r="10"></circle>
      <path d="m4.93 4.93 4.24 4.24"></path>
      <path d="m14.83 9.17 4.24-4.24"></path>
      <path d="m14.83 14.83 4.24 4.24"></path>
      <path d="m9.17 14.83-4.24 4.24"></path>
      <circle cx="12" cy="12" r="4"></circle>
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="10"></circle>
      <circle cx="12" cy="12" r="6"></circle>
      <circle cx="12" cy="12" r="2"></circle>
    </>
  ),
  send: (
    <>
      <path
        d={
          "M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"
        }
      ></path>
      <path d="m21.854 2.147-10.94 10.939"></path>
    </>
  ),
  "external-link": (
    <>
      <path d="M15 3h6v6"></path>
      <path d="M10 14 21 3"></path>
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
    </>
  ),
  "link-2": (
    <>
      <path d="M9 17H7A5 5 0 0 1 7 7h2"></path>
      <path d="M15 7h2a5 5 0 1 1 0 10h-2"></path>
      <line x1="8" x2="16" y1="12" y2="12"></line>
    </>
  ),
  paperclip: (
    <path
      d={
        "m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"
      }
    ></path>
  ),
  "rotate-ccw": (
    <>
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
      <path d="M3 3v5h5"></path>
    </>
  ),
  "shield-check": (
    <>
      <path
        d={
          "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"
        }
      ></path>
      <path d="m9 12 2 2 4-4"></path>
    </>
  ),
  "circle-x": (
    <>
      <circle cx="12" cy="12" r="10"></circle>
      <path d="m15 9-6 6"></path>
      <path d="m9 9 6 6"></path>
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="8"></circle>
      <path d="m21 21-4.3-4.3"></path>
    </>
  ),
  "file-text": (
    <>
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"></path>
      <path d="M14 2v4a2 2 0 0 0 2 2h4"></path>
      <path d="M10 9H8"></path>
      <path d="M16 13H8"></path>
      <path d="M16 17H8"></path>
    </>
  ),
  pencil: (
    <>
      <path
        d={
          "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"
        }
      ></path>
      <path d="m15 5 4 4"></path>
    </>
  ),
  "check-check": (
    <>
      <path d="M18 6 7 17l-5-5"></path>
      <path d="m22 10-7.5 7.5L13 16"></path>
    </>
  ),
  "message-circle": <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"></path>,
  "list-filter": (
    <>
      <path d="M3 6h18"></path>
      <path d="M7 12h10"></path>
      <path d="M10 18h4"></path>
    </>
  ),
  list: (
    <>
      <path d="M3 12h.01"></path>
      <path d="M3 18h.01"></path>
      <path d="M3 6h.01"></path>
      <path d="M8 12h13"></path>
      <path d="M8 18h13"></path>
      <path d="M8 6h13"></path>
    </>
  ),
  "shield-alert": (
    <>
      <path
        d={
          "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"
        }
      ></path>
      <path d="M12 8v4"></path>
      <path d="M12 16h.01"></path>
    </>
  ),
  history: (
    <>
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
      <path d="M3 3v5h5"></path>
      <path d="M12 7v5l4 2"></path>
    </>
  ),
  "circle-user-round": (
    <>
      <path d="M18 20a6 6 0 0 0-12 0"></path>
      <circle cx="12" cy="10" r="4"></circle>
      <circle cx="12" cy="12" r="10"></circle>
    </>
  ),
  "log-out": (
    <>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
      <polyline points="16 17 21 12 16 7"></polyline>
      <line x1="21" x2="9" y1="12" y2="12"></line>
    </>
  ),
  "refresh-cw": (
    <>
      <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"></path>
      <path d="M21 3v5h-5"></path>
      <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"></path>
      <path d="M8 16H3v5"></path>
    </>
  ),
  cloud: <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"></path>,
  upload: (
    <>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
      <polyline points="17 8 12 3 7 8"></polyline>
      <line x1="12" x2="12" y1="3" y2="15"></line>
    </>
  ),
  download: (
    <>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
      <polyline points="7 10 12 15 17 10"></polyline>
      <line x1="12" x2="12" y1="15" y2="3"></line>
    </>
  ),
  "badge-info": (
    <>
      <path
        d={
          "M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"
        }
      ></path>
      <line x1="12" x2="12" y1="16" y2="12"></line>
      <line x1="12" x2="12.01" y1="8" y2="8"></line>
    </>
  ),
  "grip-horizontal": (
    <>
      <circle cx="12" cy="9" r="1"></circle>
      <circle cx="19" cy="9" r="1"></circle>
      <circle cx="5" cy="9" r="1"></circle>
      <circle cx="12" cy="15" r="1"></circle>
      <circle cx="19" cy="15" r="1"></circle>
      <circle cx="5" cy="15" r="1"></circle>
    </>
  ),
  ellipsis: (
    <>
      <circle cx="12" cy="12" r="1"></circle>
      <circle cx="19" cy="12" r="1"></circle>
      <circle cx="5" cy="12" r="1"></circle>
    </>
  ),
  "chart-column": (
    <>
      <path d="M3 3v16a2 2 0 0 0 2 2h16"></path>
      <path d="M18 17V9"></path>
      <path d="M13 17V5"></path>
      <path d="M8 17v-3"></path>
    </>
  ),
  "trending-up": (
    <>
      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"></polyline>
      <polyline points="16 7 22 7 22 13"></polyline>
    </>
  ),
  palette: (
    <>
      <circle cx="13.5" cy="6.5" r=".5" fill="currentColor"></circle>
      <circle cx="17.5" cy="10.5" r=".5" fill="currentColor"></circle>
      <circle cx="8.5" cy="7.5" r=".5" fill="currentColor"></circle>
      <circle cx="6.5" cy="12.5" r=".5" fill="currentColor"></circle>
      <path
        d={
          "M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"
        }
      ></path>
    </>
  ),
  eye: (
    <>
      <path
        d={
          "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"
        }
      ></path>
      <circle cx="12" cy="12" r="3"></circle>
    </>
  ),
  lock: (
    <>
      <rect width={18} height={11} x="3" y="11" rx="2" ry="2"></rect>
      <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
    </>
  ),
  copy: (
    <>
      <rect width={14} height={14} x="8" y="8" rx="2" ry="2"></rect>
      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path>
    </>
  ),
  hash: (
    <>
      <line x1="4" x2="20" y1="9" y2="9"></line>
      <line x1="4" x2="20" y1="15" y2="15"></line>
      <line x1="10" x2="8" y1="3" y2="21"></line>
      <line x1="16" x2="14" y1="3" y2="21"></line>
    </>
  ),
  network: (
    <>
      <rect x="16" y="16" width={6} height={6} rx="1"></rect>
      <rect x="2" y="16" width={6} height={6} rx="1"></rect>
      <rect x="9" y="2" width={6} height={6} rx="1"></rect>
      <path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"></path>
      <path d="M12 12V8"></path>
    </>
  ),
  "toggle-right": (
    <>
      <rect width={20} height={12} x="2" y="6" rx="6" ry="6"></rect>
      <circle cx="16" cy="12" r="2"></circle>
    </>
  ),
  "circle-dot": (
    <>
      <circle cx="12" cy="12" r="10"></circle>
      <circle cx="12" cy="12" r="1"></circle>
    </>
  ),
  "circle-minus": (
    <>
      <circle cx="12" cy="12" r="10"></circle>
      <path d="M8 12h8"></path>
    </>
  ),
  "monitor-smartphone": (
    <>
      <path d="M18 8V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h8"></path>
      <path d="M10 19v-3.96 3.15"></path>
      <path d="M7 19h5"></path>
      <rect width={6} height={10} x="16" y="12" rx="2"></rect>
    </>
  ),
  mail: (
    <>
      <rect width={20} height={16} x="2" y="4" rx="2"></rect>
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path>
    </>
  ),
  tag: (
    <>
      <path
        d={
          "M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"
        }
      ></path>
      <circle cx="7.5" cy="7.5" r=".5" fill="currentColor"></circle>
    </>
  ),
  image: (
    <>
      <rect width={18} height={18} x="3" y="3" rx="2" ry="2"></rect>
      <circle cx="9" cy="9" r="2"></circle>
      <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"></path>
    </>
  ),
  "scan-eye": (
    <>
      <path d="M3 7V5a2 2 0 0 1 2-2h2"></path>
      <path d="M17 3h2a2 2 0 0 1 2 2v2"></path>
      <path d="M21 17v2a2 2 0 0 1-2 2h-2"></path>
      <path d="M7 21H5a2 2 0 0 1-2-2v-2"></path>
      <circle cx="12" cy="12" r="1"></circle>
      <path
        d={
          "M18.944 12.33a1 1 0 0 0 0-.66 7.5 7.5 0 0 0-13.888 0 1 1 0 0 0 0 .66 7.5 7.5 0 0 0 13.888 0"
        }
      ></path>
    </>
  ),
  "panel-right-open": (
    <>
      <rect width={18} height={18} x="3" y="3" rx="2"></rect>
      <path d="M15 3v18"></path>
      <path d="m10 15-3-3 3-3"></path>
    </>
  ),
  quote: (
    <>
      <path
        d={
          "M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z"
        }
      ></path>
      <path
        d={
          "M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z"
        }
      ></path>
    </>
  ),
  "flask-conical": (
    <>
      <path
        d={
          "M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2"
        }
      ></path>
      <path d="M8.5 2h7"></path>
      <path d="M7 16h10"></path>
    </>
  ),
  "clipboard-check": (
    <>
      <rect width={8} height={4} x="8" y="2" rx="1" ry="1"></rect>
      <path
        d={
          "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"
        }
      ></path>
      <path d="m9 14 2 2 4-4"></path>
    </>
  ),
  "circle-stop": (
    <>
      <circle cx="12" cy="12" r="10"></circle>
      <rect x="9" y="9" width={6} height={6} rx="1"></rect>
    </>
  ),
  "list-tree": (
    <>
      <path d="M21 12h-8"></path>
      <path d="M21 6H8"></path>
      <path d="M21 18h-8"></path>
      <path d="M3 6v4c0 1.1.9 2 2 2h3"></path>
      <path d="M3 10v6c0 1.1.9 2 2 2h3"></path>
    </>
  ),
  "sun-medium": (
    <>
      <circle cx="12" cy="12" r="4"></circle>
      <path d="M12 3v1"></path>
      <path d="M12 20v1"></path>
      <path d="M3 12h1"></path>
      <path d="M20 12h1"></path>
      <path d="m18.364 5.636-.707.707"></path>
      <path d="m6.343 17.657-.707.707"></path>
      <path d="m5.636 5.636.707.707"></path>
      <path d="m17.657 17.657.707.707"></path>
    </>
  ),
  "panel-top": (
    <>
      <rect width={18} height={18} x="3" y="3" rx="2"></rect>
      <path d="M3 9h18"></path>
    </>
  ),
  "layers-3": (
    <>
      <path
        d={
          "m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"
        }
      ></path>
      <path
        d={
          "m6.08 9.5-3.5 1.6a1 1 0 0 0 0 1.81l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9a1 1 0 0 0 0-1.83l-3.5-1.59"
        }
      ></path>
      <path
        d={
          "m6.08 14.5-3.5 1.6a1 1 0 0 0 0 1.81l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9a1 1 0 0 0 0-1.83l-3.5-1.59"
        }
      ></path>
    </>
  ),
  fingerprint: (
    <>
      <path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4"></path>
      <path d="M14 13.12c0 2.38 0 6.38-1 8.88"></path>
      <path d="M17.29 21.02c.12-.6.43-2.3.5-3.02"></path>
      <path d="M2 12a10 10 0 0 1 18-6"></path>
      <path d="M2 16h.01"></path>
      <path d="M21.8 16c.2-2 .131-5.354 0-6"></path>
      <path d="M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2"></path>
      <path d="M8.65 22c.21-.66.45-1.32.57-2"></path>
      <path d="M9 6.8a6 6 0 0 1 9 5.2v2"></path>
    </>
  ),
  "briefcase-business": (
    <>
      <path d="M12 12h.01"></path>
      <path d="M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"></path>
      <path d="M22 13a18.15 18.15 0 0 1-20 0"></path>
      <rect width={20} height={14} x="2" y="6" rx="2"></rect>
    </>
  ),
  "columns-2": (
    <>
      <rect width={18} height={18} x="3" y="3" rx="2"></rect>
      <path d="M12 3v18"></path>
    </>
  ),
  "folder-open": (
    <path
      d={
        "m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"
      }
    ></path>
  ),
  "book-marked": (
    <>
      <path d="M10 2v8l3-3 3 3V2"></path>
      <path
        d={
          "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"
        }
      ></path>
    </>
  ),
  cherry: (
    <>
      <path d="M2 17a5 5 0 0 0 10 0c0-2.76-2.5-5-5-3-2.5-2-5 .24-5 3Z"></path>
      <path d="M12 17a5 5 0 0 0 10 0c0-2.76-2.5-5-5-3-2.5-2-5 .24-5 3Z"></path>
      <path d="M7 14c3.22-2.91 4.29-8.75 5-12 1.66 2.38 4.94 9 5 12"></path>
      <path d="M22 9c-4.29 0-7.14-2.33-10-7 5.71 0 10 4.67 10 7Z"></path>
    </>
  ),
  command: (
    <path
      d={
        "M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3"
      }
    ></path>
  ),
  "file-check": (
    <>
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"></path>
      <path d="M14 2v4a2 2 0 0 0 2 2h4"></path>
      <path d="m9 15 2 2 4-4"></path>
    </>
  ),
  "clipboard-list": (
    <>
      <rect width={8} height={4} x="8" y="2" rx="1" ry="1"></rect>
      <path
        d={
          "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"
        }
      ></path>
      <path d="M12 11h4"></path>
      <path d="M12 16h4"></path>
      <path d="M8 11h.01"></path>
      <path d="M8 16h.01"></path>
    </>
  ),
  "triangle-alert": (
    <>
      <path
        d={
          "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"
        }
      ></path>
      <path d="M12 9v4"></path>
      <path d="M12 17h.01"></path>
    </>
  ),
};
("use strict");
export const clockLabel = "6. 3. 09:00 KST";
export const demoStart = Date.now();
export function demoNow() {
  return new Date(
    new Date(2026, 5, 3, 9, 0).getTime() + (Date.now() - demoStart),
  );
}
export const productPhoto = "assets/yeorum-sunmilk.webp";
export const serumPhoto = "assets/yeorum-serum.webp";
export const isNewWorkspace =
  new URLSearchParams(location.search).has("first") ||
  (() => {
    try {
      return localStorage.getItem("moa.demo.first") === "1";
    } catch {
      return false;
    }
  })();
export const key = "moa.operator.mock.v1" + (isNewWorkspace ? ".new" : "");
export const roles = ["마케팅 책임자", "마케터", "고객사 관리자", "MOA 운영자"];
export const opinions = [
  "구매 전에 상담할 수 있나요?",
  "향이 없는 옵션도 궁금해요.",
  "상담 후 구매 방법을 알려주세요.",
];
export const initial = {
  theme: "dark",
  themeV: 2,
  role: roles[0],
  brand: "여름빛",
  user: "한서윤",
  lvSeen: !isNewWorkspace,
  campaigns: [
    {
      id: "sun",
      name: "여름 선케어 상담",
      goal: "구매 전 피부 상담 접수 늘리기",
      from: "2026-06-01",
      to: "2026-06-14",
      budget: 3000000,
      target: 80,
      means: "SNS 홍보",
      kind: "photo",
      photo: productPhoto,
    },
    {
      id: "routine",
      name: "저녁 루틴 에디션",
      goal: "저녁 스킨케어 루틴 소개",
      from: "2026-06-04",
      to: "2026-06-21",
      budget: 1800000,
      target: 40,
      means: "인플루언서 협업",
      kind: "serum",
      photo: serumPhoto,
    },
    {
      id: "voice",
      name: "여름빛 고객 인터뷰",
      goal: "고객의 사용 경험 수집",
      from: "2026-06-01",
      to: "2026-06-18",
      budget: 650000,
      target: 20,
      means: "SNS 홍보",
      kind: "type",
      photo: "",
    },
  ],
  assets: [
    {
      id: "feed-a",
      camp: "sun",
      name: "선케어 상담 · 피드 A",
      copy: "상담 키트 20% 할인",
      original: "여름 선케어 상담 키트",
      fmt: "인스타그램 피드",
      photo: productPhoto,
      evidence: false,
      pass: false,
      v: 2,
      status: "검수 중",
    },
    {
      id: "feed-b",
      camp: "sun",
      name: "선케어 상담 · 피드 B",
      copy: "구매 전, 내 피부에 맞는 상담부터 시작하세요.",
      original: "여름 선케어 상담을 시작합니다.",
      fmt: "인스타그램 피드",
      photo: productPhoto,
      evidence: true,
      pass: true,
      v: 3,
      status: "승인 대기",
    },
    {
      id: "ritual",
      camp: "routine",
      name: "저녁 루틴 · 제품 소개",
      copy: "하루 끝, 여름빛과 함께하는 저녁 루틴.",
      original: "하루 끝의 루틴",
      fmt: "인스타그램 스토리",
      photo: serumPhoto,
      evidence: true,
      pass: false,
      v: 1,
      status: "초안",
    },
  ],
  inbox: [
    {
      id: "dm-1",
      kind: "DM",
      who: "고객 024",
      time: "08:18",
      left: 42,
      topic: "상담 문의",
      text: opinions[0],
      status: "답장 필요",
      camp: "sun",
      act: "답글",
      draft:
        "물론이에요. 프로필의 상담 링크에서 피부 고민을 선택해 주세요. 구매 전에도 상담을 받으실 수 있어요.",
    },
    {
      id: "comment-2",
      kind: "댓글",
      who: "고객 071",
      time: "08:47",
      topic: "제품 문의",
      text: opinions[1],
      status: "사람 확인",
      camp: "routine",
      act: "답글",
      unsure: "intent",
      draft:
        "문의해 주셔서 감사합니다. 사용을 원하시는 제품을 알려 주시면 향에 관한 정보를 확인해 드릴게요.",
    },
    {
      id: "dm-3",
      kind: "DM",
      who: "고객 112",
      time: "전날",
      left: 0,
      topic: "구매 문의",
      text: opinions[2],
      status: "기한 만료",
      camp: "sun",
      act: "답글",
      draft: "",
    },
  ],
  requests: [
    {
      id: "ap-104",
      due: "14:00",
      type: "발행",
      item: "feed-b",
      title: "선케어 상담 · 피드 B",
      body: "구매 전, 내 피부에 맞는 상담부터 시작하세요.",
      v: 3,
      status: "승인 대기",
      delivery: "",
      time: "08:52",
      reason: "",
    },
  ],
  reports: [
    {
      id: "june",
      period: "6월 첫째 주",
      source: "자사 댓글·DM, 상품 리뷰 CSV",
      approved: false,
      forwarded: false,
      rejected: false,
    },
  ],
  meetings: [],
  plan: null,
  actual: 74,
  recovered: false,
  incidentRequest: "",
  settings: {
    mode: "제안 전용",
    channel: "연결됨",
    policy: "효능·가격 주장은 실증 자료와 함께 사용한다.",
    approvals: {},
    models: "기본 모델 A",
    verified: false,
  },
  messages: [],
  notices: [],
  ack: false,
  changes: [],
  detail: {
    channel: {
      콘텐츠: {
        text: "‘최고’, ‘유일’ 같은 최상급·단정 표현은 쓰지 않는다.",
        v: 1,
        act: "차단",
      },
      "댓글·DM": {
        text: "답글은 상담 가이드의 문장을 근거로 쓰고 고객에게 개인정보를 묻지 않는다.",
        v: 1,
        act: "권고",
      },
      광고: {
        text: "광고 문안의 가격·할인율은 랜딩 페이지와 같아야 한다.",
        v: 1,
        act: "경고",
      },
      협업: {
        text: "협찬 소재는 첫 줄에 ‘광고’를 표시한다.",
        v: 1,
        act: "차단",
      },
    },
    account: {},
  },
  jobs: [
    {
      id: "job-feed-a",
      kind: "검수",
      target: "선케어 상담 · 피드 A",
      step: "검수 2/4 · 플랫폼 정책 확인 중",
      at: "08:58",
      status: "진행 중",
      path: "/content/feed-a/review",
    },
  ],
};
type Seed = typeof initial;
type RequestEntry = Omit<Seed["requests"][number], "due" | "body" | "v"> & {
  due?: string;
  body: React.ReactNode;
  v: React.ReactNode;
};
type OperatorState = Omit<Seed, "jobs" | "notices" | "requests"> & {
  jobs: (Seed["jobs"][number] & { why?: string; done?: number })[];
  notices: { title: string; path: string; at: string }[];
  requests: RequestEntry[];
  ambient?: import("./theme").Theme;
  opsGuide?: Record<string, boolean>;
  opsT?: Tenant[];
  ox?: Operations;
  fmConfig?: import("./features/operations/model_settings/Models").ModelState;
  chRules?: Record<
    string,
    import("./features/governance/rules/ChannelRules").Rule[]
  >;
  crVer?: { v: number; at: string; ch: string; what: string }[];
};
export function loadState(): OperatorState {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "null");
    if (data && data.assets && data.settings && data.jobs && data.detail) {
      if (data.themeV !== 2) {
        data.theme = "dark";
        data.themeV = 2;
      }
      return data;
    }
  } catch {}
  return structuredClone(initial);
}
export let db = loadState();
export const ui = {
  filter: {} as Record<string, string>,
  compare: false,
  focusIssue: false,
  selection: "",
  rolePanel: false,
  meetingConfig: null,
  thread: null,
  sourceList: [],
};
export const actions: Record<string, (v: string, el: HTMLElement) => void> &
  Record<"account" | "about" | "legal" | "ambient" | "more", () => void> =
  Object.create(null);
export const forms: Record<
  string,
  (data: Record<string, string>, form: HTMLFormElement, value: string) => void
> = Object.create(null);
export const screens: {
  pattern: string;
  title: string;
  group: string;
  render: (id?: string) => string;
  access: () => boolean;
}[] = [];
export const esc = (value: unknown) => String(value ?? "");
export function persist() {
  try {
    localStorage.setItem(key, JSON.stringify(db));
  } catch {
    notify("이 브라우저에서는 변경을 새로고침 후 유지할 수 없습니다.");
  }
}
export function uid(prefix: string) {
  return (
    prefix +
    "-" +
    Date.now().toString(36) +
    "-" +
    Math.random().toString(36).slice(2, 5)
  );
}
export const won = (n: number) => Number(n).toLocaleString("ko-KR") + "원";
export const isManager = () => db.role === "고객사 관리자";
export const canApprove = () => isManager() || db.role === "마케팅 책임자";
export const isOps = () => db.role === "MOA 운영자";
export const campaign = (id: string) => db.campaigns.find((x) => x.id === id);
export const asset = (id: string) => db.assets.find((x) => x.id === id);
export const request = (id: string) => db.requests.find((x) => x.id === id);
export function icon(name: string, size = 18) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {SYMBOLS[name] || SYMBOLS["circle-dot"]}
    </svg>
  );
}
export function link(
  path: string,
  label: string,
  style = "textlink",
  glyph = "",
) {
  return (
    <a className={style} href={`#${esc(path)}`}>
      {esc(label)}
      {glyph ? icon(glyph, 16) : ""}
    </a>
  );
}
export function btn(
  action: string,
  label: string,
  value = "",
  style = "secondary",
  glyph = "",
  disabled = false,
) {
  return (
    <button
      type="button"
      className={style}
      data-action={esc(action)}
      data-v={esc(value)}
      disabled={Boolean(disabled ? "disabled" : "")}
      onClick={(e) => {
        e.preventDefault();
        actions[esc(action)]?.(esc(value), e.currentTarget);
      }}
    >
      {glyph ? icon(glyph, 16) : ""}
      {esc(label)}
    </button>
  );
}
export function tool(action: string, label: string, glyph: string, value = "") {
  return (
    <button
      className="iconbtn"
      type="button"
      data-action={esc(action)}
      data-v={esc(value)}
      aria-label={esc(label)}
      title={esc(label)}
      onClick={(e) => {
        e.preventDefault();
        actions[esc(action)]?.(esc(value), e.currentTarget);
      }}
    >
      {icon(glyph)}
    </button>
  );
}
export function badge(label: string, variant?: string, shape?: string) {
  const cl =
    variant ||
    (/실패|차단|반려|만료/.test(label)
      ? "danger"
      : /대기|필요|검토|임박/.test(label)
        ? "warn"
        : /완료|승인됨|통과|정상|복구됨|연결됨|확정/.test(label)
          ? "ok"
          : /진행|검수 중|요청|수집/.test(label)
            ? "info"
            : "muted");
  const symbol =
    shape ||
    (
      {
        danger: "circle-x",
        warn: "clock-3",
        ok: "check",
        info: "circle-dot",
        ai: "sparkles",
        rule: "list-checks",
        human: "circle-user-round",
        check: "circle-help",
      } as Record<string, string>
    )[cl];
  return (
    <span className={`badge ${cl}`}>
      {symbol ? icon(symbol, 13) : ""}
      {esc(label)}
    </span>
  );
}
export function pageTitle(
  title: string,
  subtitle = "",
  action: React.ReactNode = "",
) {
  return (
    <div className="page-heading">
      <div>
        <h1>{esc(title)}</h1>
        {subtitle ? <p>{esc(subtitle)}</p> : ""}
      </div>
      {action}
    </div>
  );
}
export function heading(title: string, action: React.ReactNode = "") {
  return (
    <div className="section-heading">
      <h2>{esc(title)}</h2>
      {action}
    </div>
  );
}
export function blank(
  title: string,
  help: string,
  action: React.ReactNode = "",
) {
  return (
    <div className="empty">
      {icon("folder-open", 26)}
      <h3>{esc(title)}</h3>
      <p>{esc(help)}</p>
      {action}
    </div>
  );
}
export function info(label: string, value: string) {
  return (
    <div className="fact">
      <span>{esc(label)}</span>
      <strong>{esc(value)}</strong>
    </div>
  );
}
export function sourceTag(text = "합성 데이터 · " + clockLabel) {
  return (
    <span className="source">
      {icon("clock-3", 13)}
      {esc(text)}
    </span>
  );
}
export function input(
  label: string,
  name: string,
  value: string | number = "",
  opts: { type?: string; required?: boolean; min?: number; max?: number } = {},
) {
  const { type = "text", required = true, min, max } = opts;
  return (
    <label className="field">
      {esc(label)}
      <input
        type={type}
        name={name}
        defaultValue={value}
        required={required}
        min={min}
        max={max}
      />
    </label>
  );
}
export function area(label: string, name: string, value: string) {
  return (
    <label className="field">
      {esc(label)}
      <textarea
        name={esc(name)}
        rows={3}
        required
        defaultValue={esc(value)}
      ></textarea>
    </label>
  );
}
export function select(
  label: string,
  name: string,
  values: string[][],
  selected: string,
) {
  return (
    <label className="field">
      {esc(label)}
      <select defaultValue={selected} name={esc(name)}>
        {values.map(([v, t], index) => (
          <option key={index} value={esc(v)}>
            {esc(t)}
          </option>
        ))}
      </select>
    </label>
  );
}
export function submit(label: string) {
  return (
    <button type="submit" className="primary">
      {esc(label)}
      {icon("arrow-right", 16)}
    </button>
  );
}
export function form(name: string, parts: React.ReactNode, v = "") {
  return (
    <form
      data-form={esc(name)}
      data-v={esc(v)}
      onSubmit={(e) => {
        e.preventDefault();
        const f = e.currentTarget;
        if (f.reportValidity())
          forms[name]?.(
            Object.fromEntries(
              Array.from(new FormData(f), ([k, v]) => [k, String(v)]),
            ),
            f,
            v,
          );
      }}
    >
      {parts}
      <p className="form-error" aria-live="polite"></p>
    </form>
  );
}
export function err(f: HTMLFormElement, msg: string) {
  f.querySelector(".form-error")!.textContent = msg;
}
export function notFound() {
  return blank(
    "대상을 찾을 수 없습니다",
    "목록에서 다른 항목을 선택해 주세요.",
    link("/home", "브리핑으로", "secondary"),
  );
}
export function denied() {
  return blank(
    "접근 권한이 없습니다",
    "현재 역할로 열 수 있는 화면을 선택해 주세요.",
    link(isOps() ? "/ops/status" : "/home", "시작 화면으로", "secondary"),
  );
}
export function params() {
  return new URLSearchParams(location.hash.split("?")[1] || "");
}
export function path() {
  return location.hash.slice(1).split("?")[0] || "/home";
}
export function go(dest: string) {
  closeDialog();
  if (location.hash === "#" + dest) paint();
  else location.hash = dest;
}
let toastTimer: number | undefined;
export function notify(text: string) {
  const el = document.querySelector("#feedback")!;
  el.textContent = text;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
}
export const modal = () =>
  document.querySelector<HTMLDialogElement>("#dialog")!;
export function dialog(title: string, body: React.ReactNode, kind = "") {
  const d = modal();
  d.className = kind;
  renderModal(
    d,
    <>
      <div className="dialog-head">
        <h2 id="dialog-title">{esc(title)}</h2>
        {tool("close", "닫기", "x")}
      </div>
      <div className="dialog-body">{body}</div>
    </>,
  );
  if (!d.open) d.showModal();
}
export function closeDialog() {
  if (modal().open) modal().close();
}
export function changed(msg: string) {
  persist();
  closeDialog();
  paint();
  if (msg) notify(msg);
}
export function rowLink(
  dest: string,
  ico: string,
  title: string,
  sub: string,
  end = "",
  tone = "",
) {
  return (
    <a href={`#${esc(dest)}`} className="listrow">
      <span className={`tile ${tone}`}>{icon(ico, 20)}</span>
      <span className="rowtext">
        <strong>{esc(title)}</strong>
        <small>{esc(sub)}</small>
      </span>
      {end}
      {icon("chevron-right", 16)}
    </a>
  );
}
export function tabs(links: string[][]) {
  return (
    <nav className="tabs" aria-label="관련 화면">
      {links.map(([p, l], index) => (
        <a
          key={index}
          href={`#${esc(p)}`}
          aria-current={path() === p ? "page" : undefined}
        >
          {esc(l)}
        </a>
      ))}
    </nav>
  );
}
export function options(
  items: string[],
  active: string,
  action: string,
  value = "",
) {
  return (
    <div className="pills">
      {items.map((t, index) => (
        <button
          key={index}
          data-action={esc(action)}
          data-v={esc(value ? value + "|" + t : t)}
          aria-pressed={t === active}
          className={`filter ${t === active ? "selected" : ""}`}
          onClick={(e) => {
            e.preventDefault();
            actions[esc(action)]?.(
              esc(value ? value + "|" + t : t),
              e.currentTarget,
            );
          }}
        >
          {esc(t)}
        </button>
      ))}
    </div>
  );
}
export const NOTE_KIND = (p: string) =>
  /^\/approvals/.test(p)
    ? ["승인", "badge-check", "gold"]
    : /^\/monitoring/.test(p)
      ? ["관제", "activity", "sky"]
      : /^\/(content|meetings|campaigns|salesroom|influencers|expo)/.test(p)
        ? ["제작", "images", "lilac"]
        : /^\/admin/.test(p)
          ? ["설정", "shield-check", "leaf"]
          : ["분석", "chart-no-axes-combined", "leaf"];
export function notice(title: string, path: string) {
  const d = demoNow();
  db.notices.unshift({
    title,
    path,
    at:
      String(d.getHours()).padStart(2, "0") +
      ":" +
      String(d.getMinutes()).padStart(2, "0"),
  });
}
export function noticeList() {
  return [
    ...db.notices.map((n) => ({ ...n, at: n.at || "오늘" })),
    ...[
      {
        title: "6월 첫째 주 거울 리포트가 만들어졌습니다.",
        path: "/mirror/june",
        at: "09:00",
      },
      {
        title: "상담 접수 복구 여부를 확인해 주세요.",
        path: "/monitoring/incidents/lead",
        at: "08:54",
      },
      {
        title: "선케어 피드 B 발행 승인 요청",
        path: "/approvals/ap-104",
        at: "08:52",
      },
      {
        title: "상담 접수 지연이 감지됐습니다.",
        path: "/monitoring/incidents/lead",
        at: "08:42",
      },
      {
        title: "위험 높은 언급 1건 · 네이버 블로그",
        path: "/inbox/mentions",
        at: "08:31",
      },
      {
        title: "미스터리 쇼퍼가 상담 접수 실패를 찾았습니다.",
        path: "/shopper",
        at: "08:21",
      },
    ],
  ];
}
export function queue(
  type: string,
  item: string,
  title: string,
  body: React.ReactNode,
  v: React.ReactNode,
) {
  const old = db.requests.find(
    (r: { type: string; item: string; v: React.ReactNode; status: string }) =>
      r.type === type &&
      r.item === item &&
      r.v === v &&
      r.status === "승인 대기",
  );
  if (old) return old;
  const r = {
    id: uid("ap"),
    type,
    item,
    title,
    body,
    v,
    status: "승인 대기",
    delivery: "",
    time: "방금",
    at: demoNow().toISOString(),
    reason: "",
  };
  db.requests.unshift(r);
  notice(title + " · 승인 요청", "/approvals/" + r.id);
  persist();
  return r;
}
export function sourcePath(r: { type: string; item: string }) {
  if (r.type === "발행") return "/content/" + r.item + "/review";
  if (r.type === "전략 채택안") return "/meetings/" + r.item;
  if (r.type === "광고 재개") return "/monitoring/incidents/lead";
  return "/inbox/" + r.item;
}
export function pending() {
  return db.requests.filter((x) => x.status === "승인 대기");
}
actions.close = closeDialog;
actions.filter = (v) => {
  const [group, val] = v.split("|");
  ui.filter[group] = val;
  paint();
};

export const SRC = { rule: "규칙", ai: "AI", human: "사람" };
export function src(kind: string, label: string) {
  return badge(label || (SRC as Record<string, string>)[kind], kind);
}
export function aiBlock(html: React.ReactNode, label = "AI 해설") {
  return (
    <div className="aiblock">
      {badge(label, "ai")}
      <div>{html}</div>
    </div>
  );
}
export function ruleNum(
  value: string,
  label: string,
  formula: string,
  at = clockLabel,
) {
  return (
    <details className="rulenum">
      <summary>
        <span className="num">{esc(value)}</span>
        <span className="numlabel">{esc(label)}</span>
        <span className="rn-i" title="규칙으로 계산한 값 · 누르면 계산식">
          {icon("badge-info", 14)}
          <span className="sr-only">규칙 계산 · 계산식 보기</span>
        </span>
      </summary>
      <p>
        {esc(formula)} · 기준 {esc(at)}
      </p>
    </details>
  );
}
export function liveJobs() {
  db.jobs = db.jobs.filter((j) => !j.done || Date.now() - j.done < 600000);
  return db.jobs;
}
export function runningJobs() {
  return db.jobs.filter((j) => j.status === "진행 중");
}
export function finishJob(path: string, ok = true, why = "") {
  const j = db.jobs.find((x) => x.path === path && x.status === "진행 중");
  if (j) {
    j.status = ok ? "완료" : "실패";
    j.why = why;
    j.done = Date.now();
  }
}

db.role = "MOA 운영자";
export function paint() {
  window.dispatchEvent(new Event("ops:render"));
}
export const CT_CH = ["네이버 스마트스토어", "쿠팡", "인스타그램 피드"];
export function ctRuleSeed() {
  const r = (
    kind: string,
    size: string,
    ratio: string,
    cap: string,
    ban: string,
    need: number,
  ) => ({
    id: uid("cr"),
    kind,
    size,
    ratio,
    cap,
    ban,
    need,
    asOf: "",
    url: "",
    state: "확인 필요",
  });
  return {
    "네이버 스마트스토어": [
      r("대표 이미지", "1000 × 1000", "1:1", "", "글자 · 테두리 · 워터마크", 1),
      r("추가 이미지", "1000 × 1000", "1:1", "", "", 2),
      r("상세 소개 이미지", "폭 860", "세로 자유", "", "", 1),
    ],
    쿠팡: [
      r(
        "대표 이미지",
        "1000 × 1000",
        "1:1",
        "",
        "글자 · 테두리 · 흰 배경 외 배경",
        1,
      ),
      r("추가 이미지", "1000 × 1000", "1:1", "", "", 2),
      r("상세 소개 이미지", "폭 780", "세로 자유", "", "", 1),
    ],
    "인스타그램 피드": [r("피드 이미지", "1080 × 1350", "4:5", "", "", 1)],
  };
}
export function ctPersonaSeed() {
  return [
    {
      id: "p1",
      name: "민감성 피부 30대 직장인",
      age: "30대",
      interest: "저자극 · 출근 전 빠른 루틴",
      motive: "자극 없다는 근거",
      refuse: "과장된 효능 문구",
      source: "자사 리뷰 128건 · 거울 리포트 6월",
      state: "확정",
      likes: "B",
    },
    {
      id: "p2",
      name: "성분 따지는 20대",
      age: "20대",
      interest: "성분표 · 비교 후기",
      motive: "핵심 성분과 함량",
      refuse: "근거 없는 1위 표현",
      source: "댓글 · DM 342건",
      state: "확정",
      likes: "C",
    },
    {
      id: "p3",
      name: "선물 고르는 40대",
      age: "40대",
      interest: "패키지 · 구성",
      motive: "받는 사람이 좋아할 구성",
      refuse: "복잡한 설명",
      source: "GA4 방문자 그룹 · 선물 포장 선택",
      state: "확정",
      likes: "A",
    },
    {
      id: "p4",
      name: "운동 후 진정 찾는 20대",
      age: "20대",
      interest: "야외 운동 · 진정",
      motive: "땀에 강한 사용감",
      refuse: "끈적임",
      source: "자사 리뷰 41건",
      state: "초안",
      likes: "B",
    },
  ];
}
export function ensureCT() {
  db.chRules ??= ctRuleSeed();
}
export const MOA_WORD = (
  <svg className="brand-logo" viewBox="0 0 1961 585" aria-hidden="true">
    <g transform="translate(-73.0 569.0) scale(1 -1)">
      <path
        d={
          "M73 0V548H200V312H191Q191 396 212.0 452.0Q233 508 275.0 536.5Q317 565 378 565H385Q447 565 488.5 536.5Q530 508 551.5 452.0Q573 396 573 312H534Q534 396 555.5 452.0Q577 508 619.0 536.5Q661 565 722 565H729Q791 565 833.5 536.5Q876 508 898.0 452.0Q920 396 920 312V0H760V321Q760 366 736.5 394.0Q713 422 670 422Q627 422 602.0 393.5Q577 365 577 318V0H416V321Q416 366 392.5 394.0Q369 422 327 422Q283 422 258.0 393.5Q233 365 233 318V0Z"
        }
        fill="currentColor"
      />
      <g transform="translate(1503.0 0)">
        <path
          d={
            "M404 0V162H377V338Q377 380 357.0 401.0Q337 422 293 422Q271 422 235.0 421.0Q199 420 161.0 418.0Q123 416 92 414V549Q115 551 146.0 553.0Q177 555 210.0 556.0Q243 557 272 557Q356 557 413.5 533.0Q471 509 501.0 460.5Q531 412 531 336V0ZM229 -14Q170 -14 125.5 7.0Q81 28 56.0 67.5Q31 107 31 162Q31 222 62.0 260.5Q93 299 149.0 317.5Q205 336 278 336H395V247H277Q235 247 212.5 226.5Q190 206 190 171Q190 138 212.5 117.5Q235 97 277 97Q304 97 325.5 106.5Q347 116 361.0 139.0Q375 162 377 203L415 163Q410 106 387.5 67.0Q365 28 325.5 7.0Q286 -14 229 -14Z"
          }
          fill="currentColor"
        />
      </g>
      <circle cx="1117.8" cy="376.2" r="169.8" fill="#8B5CF6" opacity=".92" />
      <circle cx="1336.2" cy="376.2" r="169.8" fill="#EC4899" opacity=".8" />
      <circle cx="1117.8" cy="157.8" r="169.8" fill="#38BDF8" opacity=".8" />
      <circle cx="1336.2" cy="157.8" r="169.8" fill="#A78BFA" opacity=".85" />
      <circle cx="1227.0" cy="267.0" r="54.6" fill="#FFFFFF" />
    </g>
  </svg>
);
SYMBOLS["panel-left"] = (
  <>
    <rect width={18} height={18} x="3" y="3" rx="2"></rect>
    <path d="M9 3v18"></path>
  </>
);
export const sideKey = "moa.sidebar.collapsed";
export const sideMq = matchMedia("(max-width:1279px)");
export function sideCollapsed() {
  let v = null;
  try {
    v = localStorage.getItem(sideKey);
  } catch (e) {}
  return v === null ? sideMq.matches : v === "1";
}
sideMq.addEventListener("change", () => {
  applySide();
  document
    .querySelector(".side-toggle")
    ?.setAttribute("aria-expanded", String(!sideCollapsed()));
});
export function applySide() {
  document.documentElement.dataset.side = sideCollapsed()
    ? "collapsed"
    : "expanded";
}
actions.toggleSide = (v, el) => {
  try {
    localStorage.setItem(sideKey, sideCollapsed() ? "0" : "1");
  } catch (e) {}
  applySide();
  el?.setAttribute("aria-expanded", String(!sideCollapsed()));
};
actions.resetDialog = () =>
  dialog(
    "시연을 처음부터 시작할까요?",
    <>
      <p>
        이 프로토타입에서 만든 캠페인·문구·승인 기록을 초기 예시로 되돌립니다.
      </p>
      <div className="inline">
        {btn("close", "취소")}
        {btn("reset", "시연 초기화", "", "primary")}
      </div>
    </>,
  );
actions.about = () =>
  dialog(
    "프로토타입 시연 정보",
    <>
      <p>
        2026년 6월 3일 오전을 기준으로 한 합성 데이터입니다. 작업 내용은 이
        브라우저에 저장됩니다. 승인·채널 발송·AI 생성은 로컬 시뮬레이션입니다.
      </p>
      <p>운영자 전용 로컬 시연 화면입니다.</p>
      {btn("account", "내 계정", "", "secondary")}
    </>,
  );
actions.legal = () =>
  dialog(
    "이용 안내",
    <>
      <p>
        이 시안은 가상 브랜드의 교육·검토용 업무 공간입니다. 실제 고객과 인증
        정보를 입력하지 마세요.
      </p>
      <p>AI 해석과 검수 결과는 참고 정보이며 법률 자문이 아닙니다.</p>
    </>,
  );
actions.reset = () => {
  localStorage.removeItem(key);
  location.reload();
};
actions.account = () =>
  dialog(
    "내 계정 · 환경설정",
    <>
      {info("현재 역할", db.role)}
      {btn("ambient", "화면 색 바꾸기", "", "primary")}
      {btn("resetDialog", "시연 데이터 초기화", "", "quiet")}
    </>,
  );
export const nf0 = (n: number) =>
  n == null ? "—" : Math.round(n).toLocaleString("ko-KR");
export function kpi(
  dot: string,
  t: string,
  v: React.ReactNode,
  s: React.ReactNode,
) {
  return (
    <div className="ib-card av-kpi">
      <span>
        <i className={`dot ${dot}`}></i>
        {esc(t)}
      </span>
      <strong>{v}</strong>
      <small>{s}</small>
    </div>
  );
}
export function kpis(list: React.ReactNode[]) {
  return (
    <div className={`ib-cards ${list.length === 3 ? "three" : "four"}`}>
      {list}
    </div>
  );
}
export const oxGroups: [string, [string, string, string][]][] = [
  [
    "모니터링",
    [
      ["status", "서비스 상태", "activity"],
      ["metrics", "운영 지표", "chart-column"],
      ["evaluation", "AI 평가", "chart-column"],
      ["traces", "AI 실행 타임라인", "activity"],
    ],
  ],
  [
    "고객사",
    [
      ["tenants", "고객사 · AI 비용", "building-2"],
      ["announcements", "공지", "bell"],
    ],
  ],
  [
    "설정",
    [
      ["models", "AI 모델", "sparkles"],
      ["prompts", "프롬프트 버전", "file-text"],
      ["legal", "법적 규제 정책", "book-open"],
      ["channel-rules", "채널 콘텐츠 규정표", "list-checks"],
      ["rules", "공통 규칙", "list-checks"],
    ],
  ],
  ["시연 전용", [["scenarios", "시연 환경 관리", "refresh-cw"]]],
];

export const opsSections: [string, [string, string, [string, string][]][]][] = [
  [
    "모니터링",
    [
      ["서비스 상태", "activity", [["status", "서비스 상태"]]],
      [
        "지표 · 평가",
        "chart-column",
        [
          ["metrics", "운영 지표"],
          ["evaluation", "AI 평가"],
        ],
      ],
      ["AI 실행 타임라인", "activity", [["traces", "AI 실행 타임라인"]]],
    ],
  ],
  [
    "고객사",
    [
      ["고객사 · AI 비용", "building-2", [["tenants", "고객사 · AI 비용"]]],
      ["공지", "bell", [["announcements", "공지"]]],
    ],
  ],
  [
    "설정",
    [
      [
        "AI 에이전트",
        "sparkles",
        [
          ["models", "AI 모델"],
          ["prompts", "프롬프트 버전"],
        ],
      ],
      [
        "공통 정책",
        "list-checks",
        [
          ["legal", "법적 규제 정책"],
          ["channel-rules", "채널 콘텐츠 규정표"],
          ["rules", "공통 규칙"],
        ],
      ],
    ],
  ],
  [
    "시연 전용",
    [["시연 환경 관리", "refresh-cw", [["scenarios", "시연 환경 관리"]]]],
  ],
];
export const oxNav = () =>
  opsSections.map(([name, items]) => [
    name,
    items.map(([title, glyph, tabs]) => ["/ops/" + tabs[0][0], title, glyph]),
  ]);
export function opsCurrent() {
  if (!isOps()) return null;
  for (const [group, items] of opsSections)
    for (const [title, glyph, tabs] of items) {
      const tab = tabs.find(([key]) => path() === "/ops/" + key);
      if (tab) return { group, title, tabs, tab, root: "/ops/" + tabs[0][0] };
    }
  return null;
}
/* 시각은 데모 시계 기준(2026. 6. 3. 09:00 KST에서 흐른다) */
export const oxNow = () => demoNow().toLocaleString("ko-KR");
export const oxDay = () => {
  const d = demoNow();
  return (
    d.getFullYear() +
    "-" +
    String(d.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(d.getDate()).padStart(2, "0")
  );
};
export const OX_FAULTS = [
  "접수 실패",
  "접수 지연",
  "신청 버튼 비활성",
  "DM 링크 깨짐",
];
export type Tenant = {
  id: string;
  n: string;
  since: string;
  st: string;
  inv: string;
  mem: number;
  ch: number;
  day: number;
  calls: number[];
  f: [number, number | null][];
};
export type Policy = {
  id: string;
  name: string;
  word: string;
  type: string;
  source: string;
  asof?: string;
  mode: string;
  on: boolean;
};
export type Post = {
  title: string;
  body: string;
  start: string;
  end: string;
  target: string;
  stop?: boolean;
};
export type PromptVersion = {
  fixed?: string;
  text: string;
  why: string;
  at: string;
};
type Operations = {
  posts: Post[];
  policies: Policy[];
  log: string[][];
  versions: Record<string, PromptVersion[]>;
  runs: {
    id: string;
    k: string;
    at: string;
    model: string;
    provider: string;
    v: number;
    bad: boolean;
    why: string;
    tokens: number;
  }[];
  fault: string;
  until: number;
  events: [string, string][];
  cases: { at: string; kind: string; fault: string; values: number[] }[];
  limits: Record<string, number>;
};
export const ox = (): Operations =>
  (db.ox ??= {
    posts: [
      {
        title: "MOA 정기 점검",
        body: "6월 5일 02:00부터 1시간 동안 정기 점검을 해요. 점검 중에는 예약 발행이 잠시 멈춰요.",
        start: "2026-06-01",
        end: "2026-06-05",
        target: "all",
      },
    ],
    versions: {},
    runs: [],
    fault: "정상",
    until: 0,
    events: [],
    cases: [],
    limits: {},
    policies: [
      {
        id: "reg1",
        name: "효능 표현 검토",
        word: "완치",
        type: "legal",
        source: "가상 규제 기준 01",
        asof: "2026-05-01",
        mode: "차단",
        on: true,
      },
      {
        id: "rule1",
        name: "과장 표현 검토",
        word: "무조건",
        type: "rules",
        source: "공통 광고 기준 02",
        mode: "수정 권고",
        on: true,
      },
    ],
    log: [],
  });
export const oxB = (t: string, fn: string, cl = "secondary") => (
  <button
    type="button"
    className={cl}
    onClick={(e) => dispatch(esc(fn), e.currentTarget)}
  >
    {esc(t)}
  </button>
);
export const oxA = (p: string, t: string) =>
  link("/ops/" + p, t, "textlink", "arrow-right");
export const oxCard = (
  t: string,
  body: React.ReactNode,
  side: React.ReactNode = "",
) => (
  <section className="paper stack">
    <div className="oxLine">
      <h3>{esc(t)}</h3>
      {side}
    </div>
    {body}
  </section>
);
export const oxTable = (heads: string[], rows: React.ReactNode[][]) => (
  <div className="tablewrap">
    <table className="data-table">
      <thead>
        <tr>
          {heads.map((t, index) => (
            <th key={index}>{t}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row: React.ReactNode[], index) => (
          <tr key={index}>
            {row.map((v, index) => (
              <td key={index}>{v}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
    {rows.length ? "" : <p className="oxEmpty">아직 기록이 없습니다.</p>}
  </div>
);
export const oxGrid = (a: React.ReactNode, b: React.ReactNode) => (
  <div className="oxGrid">
    {a}
    {b}
  </div>
);
export const oxStats = (ls: React.ReactNode[][]) => (
  <div className="oxStats">
    {ls.map(([n, v], index) => (
      <section key={index} className="paper">
        <small>{n}</small>
        <strong>{esc(v)}</strong>
      </section>
    ))}
  </div>
);
export const oxOpt = (ls: string[]) => ls.map((x) => [x, x]);
export function oxSave(msg: string) {
  if (!isOps()) return;
  changed(msg);
}
export function oxStatus(x: Post) {
  return x.stop
    ? "종료"
    : x.start > oxDay()
      ? "예약"
      : x.end < oxDay()
        ? "종료"
        : "게시 중";
}
export const LOCK = [
  [
    "제안 전용 모드 기본값",
    "badge-check",
    "모든 고객사 · 제안 전용",
    "새 고객사는 제안 전용으로 시작해요. 해제는 고객사 책임자 요청 + 관리자 승인 + 정확도 확인 기록이 있어야 해요(SCR-044). 운영자가 고객사 대신 해제하지 않아요",
    "잠김 · SCR-044",
  ],
  [
    "AI 표시 규칙",
    "sparkles",
    "모든 고객사 · 항상 켜짐",
    "AI가 만든 문장 · 판정에는 AI 표시를 붙여요. 고객사별로 끌 수 없어요",
    "잠김 · 끌 수 없음",
  ],
  [
    "자동 실행 전환",
    "circle-stop",
    "고객사별 · 지금 3곳 모두 꺼짐",
    "되돌릴 수 있는 조치만 자동 실행 후보가 돼요. 이 화면이 아니라 SCR-044 조건을 채운 고객사에서만 열려요",
    "잠김 · SCR-044",
  ],
];

export const FEAT = [
  "검수",
  "답글 초안",
  "전략 회의",
  "거울 리포트",
  "어시스턴트",
  "이미지 생성",
];
export const spread = (tot: number, w: number[]) => {
  const s = w.reduce((a, b) => a + b, 0);
  let r = w.map((v) => Math.round((tot * v) / s));
  r[r.length - 1] += tot - r.reduce((a, b) => a + b, 0);
  return r;
};
export function opsT(): Tenant[] {
  if (!db.opsT) {
    db.opsT = [
      {
        id: "t-1",
        n: "여름빛",
        since: "2026. 3. 4.",
        st: "활성",
        inv: "수락함",
        mem: 6,
        ch: 3,
        day: 46,
        calls: [28, 36, 31, 44, 40, 52, 53],
        f: [
          [96, 4610],
          [88, 3170],
          [22, 6820],
          [6, 2140],
          [68, 2000],
          [4, null],
        ],
      },
      {
        id: "t-2",
        n: "오후 스튜디오",
        since: "2026. 4. 18.",
        st: "활성",
        inv: "수락함",
        mem: 3,
        ch: 2,
        day: 82,
        calls: [14, 12, 19, 15, 18, 20, 19],
        f: [
          [41, 1980],
          [38, 1370],
          [8, 2480],
          [3, 1070],
          [27, 1710],
          [0, null],
        ],
      },
      {
        id: "t-3",
        n: "새벽 커피",
        since: "2026. 6. 2.",
        st: "활성",
        inv: "발송됨",
        mem: 0,
        ch: 0,
        day: 0,
        calls: [0, 0, 0, 0, 0, 0, 0],
        f: FEAT.map(() => [0, null]),
      },
    ];
    persist();
  }
  return db.opsT;
}
export const oxTenant = () => opsT().map((t) => [t.id, t.n]);

export const commands: Record<
  string,
  (el: HTMLButtonElement | HTMLSelectElement, args: string[]) => void
> = {};

actions.opsGuide = (p) => {
  db.opsGuide = db.opsGuide || {};
  db.opsGuide[p] = !db.opsGuide[p];
  persist();
  paint();
};
